"""Import the SDR Plants client catalog (return gift hampers and plant listings) from products.csv."""

import csv
import shutil
from decimal import Decimal, InvalidOperation
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify

from apps.announcements.models import Announcement
from apps.catalog.models import Category, Product, ProductImage, ProductVariant
from apps.content.models import Article
from apps.serviceability.models import ServiceablePostalCode


REPO_ROOT = Path(__file__).resolve().parents[5]
DEFAULT_CSV = REPO_ROOT / 'client-assets' / 'products.csv'
DEFAULT_IMAGES = REPO_ROOT / 'client-assets' / 'images'

REQUIRED_COLUMNS = ('name', 'category', 'variant', 'price', 'mrp', 'stock', 'description', 'image')

CATEGORY_NAMES = {
    'gifting': 'Return Gifts',
    'indoor-plants': 'Indoor Plants',
    'outdoor-plants': 'Outdoor Plants',
    'coir-products': 'Coir Products',
    'seeds': 'Seeds, Fertilizers & Soil Mix',
}
CATEGORY_ORDER = {
    'gifting': 0,
    'indoor-plants': 1,
    'outdoor-plants': 2,
    'coir-products': 3,
    'seeds': 4,
}
SUPPLY_CATEGORIES = {'seeds', 'coir-products'}

ANNOUNCEMENTS = (
    'Return gifts for every celebration',
    'Cash on Delivery available',
    'Fresh plants, carefully packed',
)

ARTICLES = (
    (
        'return-gift-plant-care', Article.Kind.CARE, 'Caring for Your Return Gift Plant',
        'Simple care tips to keep a gift plant thriving after the celebration.',
        'Keep the plant in bright, indirect light and check the potting mix before watering.\n\n'
        'Water thoroughly when the top layer feels dry and let excess water drain away. '
        'Remove any gift wrapping from the foliage so the leaves can breathe.',
        'products/paper-bag-hamper.webp', 'Return gift hamper',
    ),
    (
        'watering-indoor-plants', Article.Kind.CARE, 'Watering Indoor Plants',
        'How to tell when your indoor plants need a drink.',
        'Check the top few centimetres of potting mix with your finger before watering.\n\n'
        'Water evenly until excess drains, then empty the saucer. Check more often in warm '
        'weather rather than watering on a fixed calendar.',
        'products/succulent-hamper.webp', 'Succulent Hamper',
    ),
    (
        'choosing-return-gifts', Article.Kind.JOURNAL, 'Choosing Plant Return Gifts',
        'Match the hamper to your event and the people receiving it.',
        'Start with the number of guests and the budget per hamper, then choose a style that '
        'travels well. Seed kits and succulent hampers are compact for larger gatherings.\n\n'
        'Personalise the wish card and pot finish where options are listed on each hamper.',
        'products/jute-bag-hamper.webp', 'Jute Bag Hamper',
    ),
    (
        'delivery-and-packing', Article.Kind.POLICY, 'Delivery and Packing',
        'How SDR Plants packs live plants and return gift hampers.',
        'Plants and hampers are packed to protect the foliage and container in transit.\n\n'
        'Delivery is available to approved serviceable PIN codes. Confirm your address and '
        'PIN code at checkout, and unpack your plants soon after delivery.',
        'products/eco-bottle-gift-hamper.webp', 'Eco Bottle Gift Hamper',
    ),
)


def parse_decimal(raw):
    text = (raw or '').strip().replace(',', '')
    if not text:
        return None
    try:
        value = Decimal(text)
    except InvalidOperation:
        return None
    return value if value.is_finite() and value >= 0 else None


def variant_label(raw):
    """Use the CSV variant cell only when it is a short option label.

    Hamper rows carry the full option list (wish card, pot, plant options) in the
    variant column; those rows get the default variant name instead.
    """
    label = ' '.join((raw or '').split()).strip()
    if not label or any(marker in label for marker in ('Wish card', 'Pot:', 'Plant:')) or len(label) > 40:
        return 'Standard'
    limit = ProductVariant._meta.get_field('name').max_length
    if len(label) > limit:
        prefix = label[:limit - 3].rsplit(' ', 1)[0].rstrip(' ,;:.')
        label = (prefix or label[:limit - 3]) + '...'
    return label[:limit]


def product_slug(name, category):
    prefix = 'client-supply-' if category in SUPPLY_CATEGORIES else 'client-'
    base = slugify(name) or 'item'
    return f'{prefix}{base}'[:Product._meta.get_field('slug').max_length]


def copy_media(source, relative_path):
    """Copy a client image into MEDIA_ROOT without duplicating files on re-runs."""
    target = Path(settings.MEDIA_ROOT) / relative_path
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.is_file() or target.stat().st_size != source.stat().st_size:
        shutil.copyfile(source, target)
    return relative_path


def prepare_rows(rows, image_dir):
    prepared = []
    seen_slugs = {}
    seen_names = {}
    missing_images = []
    missing_prices = []
    missing_stock = []
    duplicates = []
    unknown_categories = []

    images_root = image_dir.resolve()

    for line, row in enumerate(rows, start=2):
        name = ' '.join((row.get('name') or '').split()).strip()
        category = (row.get('category') or '').strip()
        image_name = (row.get('image') or '').strip()
        slug = product_slug(name, category) if name and category else ''
        price = parse_decimal(row.get('price'))
        mrp = parse_decimal(row.get('mrp'))
        stock = parse_decimal(row.get('stock'))
        source_image = None
        if image_name:
            candidate = (image_dir / Path(image_name).name).resolve()
            if candidate.is_file() and candidate.is_relative_to(images_root):
                source_image = candidate
        if source_image is None:
            missing_images.append((line, name or '<unnamed>', image_name or '<blank>'))
        if price is None:
            missing_prices.append((line, name or '<unnamed>', (row.get('price') or '').strip() or '<blank>'))
        if stock is None:
            missing_stock.append((line, name or '<unnamed>'))
        if category not in CATEGORY_NAMES:
            unknown_categories.append((line, category or '<blank>'))
        if name and name.lower() in seen_names:
            duplicates.append(f'line {line}: duplicate name "{name}" (first at line {seen_names[name.lower()]})')
        elif name:
            seen_names[name.lower()] = line
        if slug and slug in seen_slugs:
            duplicates.append(f'line {line}: duplicate slug "{slug}" (first at line {seen_slugs[slug]})')
        elif slug:
            seen_slugs[slug] = line

        existing = Product.objects.filter(slug=slug).first() if slug else None
        if existing:
            duplicates.append(f'line {line}: slug "{slug}" already exists in the database')

        prepared.append({
            'line': line,
            'name': name,
            'category': category,
            'slug': slug,
            'variant': variant_label(row.get('variant')),
            'price': price,
            'mrp': mrp,
            'stock': int(stock) if stock is not None else 0,
            'description': (row.get('description') or '').strip(),
            'image_file': source_image,
        })

    issues = {
        'missing_images': missing_images,
        'missing_prices': missing_prices,
        'missing_stock': missing_stock,
        'duplicates': duplicates,
        'unknown_categories': unknown_categories,
    }
    return prepared, issues


def seed_storefront_content(media_files):
    for order, text in enumerate(ANNOUNCEMENTS):
        Announcement.objects.get_or_create(text=text, defaults={'display_order': order, 'is_active': True})
    for slug, kind, title, summary, body, cover, cover_alt in ARTICLES:
        if cover not in media_files:
            continue
        Article.objects.get_or_create(slug=slug, defaults={
            'kind': kind, 'title': title, 'summary': summary, 'body': body,
            'cover': cover, 'cover_alt': cover_alt, 'published_at': timezone.now(),
        })
    ServiceablePostalCode.objects.get_or_create(
        postal_code='562106',
        defaults={
            'area_name': 'Anekal',
            'district': 'Bengaluru Urban',
            'state': 'Karnataka',
            'delivery_fee': Decimal('99.00'),
            'estimated_delivery_days': 3,
            'is_active': True,
        },
    )


class Command(BaseCommand):
    help = 'Import the SDR Plants client catalog from products.csv and its WebP images.'

    def add_arguments(self, parser):
        parser.add_argument('--csv', type=Path, default=DEFAULT_CSV, help='Path to products.csv')
        parser.add_argument('--images', type=Path, default=DEFAULT_IMAGES, help='Directory containing WebP images')
        parser.add_argument('--dry-run', action='store_true', help='Report issues and counts without changing the database')

    @transaction.atomic
    def handle(self, *args, **options):
        csv_path = options['csv']
        image_dir = options['images']
        if not csv_path.is_file():
            raise CommandError(f'CSV not found: {csv_path}')
        if not image_dir.is_dir():
            raise CommandError(f'Images directory not found: {image_dir}')

        with csv_path.open(encoding='utf-8-sig', newline='') as stream:
            reader = csv.DictReader(stream)
            missing_columns = [column for column in REQUIRED_COLUMNS if column not in (reader.fieldnames or [])]
            if missing_columns:
                raise CommandError(f'CSV is missing columns: {", ".join(missing_columns)}')
            rows = list(reader)

        prepared, issues = prepare_rows(rows, image_dir)
        importable = [
            row for row in prepared
            if row['price'] is not None and row['image_file'] and row['name'] and row['category'] in CATEGORY_NAMES
        ]
        seen = set()
        unique_new = []
        for row in importable:
            if row['slug'] in seen:
                continue
            seen.add(row['slug'])
            unique_new.append(row)

        self.stdout.write(f'CSV rows: {len(rows)} | importable: {len(unique_new)}')
        self.stdout.write(
            f'Missing images: {len(issues["missing_images"])} | '
            f'missing prices: {len(issues["missing_prices"])} | '
            f'missing stock: {len(issues["missing_stock"])} | '
            f'duplicate/existing slugs or names: {len(issues["duplicates"])}'
        )
        for label, entries in (
            ('Missing image', issues['missing_images']),
            ('Missing/invalid price (skipped)', issues['missing_prices']),
            ('Missing stock (will set 0)', issues['missing_stock']),
            ('Duplicate', issues['duplicates']),
            ('Unknown category', issues['unknown_categories']),
        ):
            for entry in entries:
                self.stdout.write(f'  {label}: {entry}')

        if options['dry_run']:
            self.stdout.write(self.style.WARNING('Dry run: no database or media changes made.'))
            return

        # Create every category that appears in the CSV (even when its listings
        # are still missing), so later imports can fill them in. Categories
        # without products are hidden at the end.
        category_slugs = sorted(
            {row['category'] for row in prepared if row['category'] in CATEGORY_NAMES},
            key=lambda slug_value: CATEGORY_ORDER.get(slug_value, 20),
        )
        categories = {}
        for slug_value in category_slugs:
            category, created = Category.objects.get_or_create(
                slug=slug_value,
                defaults={
                    'name': CATEGORY_NAMES[slug_value],
                    'display_order': CATEGORY_ORDER.get(slug_value, 20),
                    'is_active': True,
                },
            )
            if not created:
                category.is_active = True
                category.save(update_fields=['is_active'])
            categories[slug_value] = category

        # Give each category the first available client image for that category.
        category_samples = {}
        for row in prepared:
            if row['image_file'] and row['category'] in categories and row['category'] not in category_samples:
                category_samples[row['category']] = row['image_file']
        for slug_value, sample_image in category_samples.items():
            if not categories[slug_value].image:
                relative = copy_media(sample_image, f'categories/client-{slug_value}{sample_image.suffix.lower()}')
                categories[slug_value].image = relative
                categories[slug_value].save(update_fields=['image'])

        media_files = set()
        created_products = 0
        created_variants = 0
        for row in unique_new:
            category = categories[row['category']]
            product, created = Product.objects.get_or_create(slug=row['slug'], defaults={
                'name': row['name'],
                'category': category,
                'description': row['description'],
                'base_price': row['price'],
                'mrp': row['mrp'],
                'stock': row['stock'],
            })
            if created:
                created_products += 1
            else:
                changes = {
                    'name': row['name'], 'category': category, 'description': row['description'],
                    'base_price': row['price'], 'mrp': row['mrp'], 'stock': row['stock'],
                }
                if any(getattr(product, field) != value for field, value in changes.items()):
                    for field, value in changes.items():
                        setattr(product, field, value)
                    product.save(update_fields=list(changes))

            base = row['slug'][len('client-'):] if row['slug'].startswith('client-') else row['slug']
            variant, variant_created = ProductVariant.objects.get_or_create(
                product=product, name=row['variant'],
                defaults={
                    'sku': f'CLIENT-{base}'[:100],
                    'price': row['price'], 'mrp': row['mrp'], 'stock': row['stock'],
                    'sort_order': 1, 'is_active': True,
                },
            )
            if variant_created:
                created_variants += 1
            else:
                variant.sku = f'CLIENT-{base}'[:100]
                if (variant.price, variant.mrp, variant.stock) != (row['price'], row['mrp'], row['stock']):
                    variant.price = row['price']
                    variant.mrp = row['mrp']
                    variant.stock = row['stock']
                variant.save(update_fields=['sku', 'price', 'mrp', 'stock'])

            relative = copy_media(row['image_file'], f'products/{row["image_file"].name}')
            media_files.add(relative)
            if product.image.name != relative:
                product.image = relative
                product.save(update_fields=['image'])
            ProductImage.objects.get_or_create(product=product, image=relative, defaults={'sort_order': 0})

        # Hide categories that ended up with no products.
        Category.objects.filter(products__isnull=True).update(is_active=False)

        for category in categories.values():
            category.refresh_from_db()
            if category.image:
                media_files.add(category.image.name)
        seed_storefront_content(media_files)

        self.stdout.write(self.style.SUCCESS(
            f'SDR Plants catalog checked: {Product.objects.count()} products, '
            f'{created_products} created, {created_variants} variants created, '
            f'{Category.objects.filter(is_active=True).count()} active categories.'
        ))
