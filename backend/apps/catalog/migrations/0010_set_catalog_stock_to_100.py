from django.db import migrations


def set_catalog_stock(apps, schema_editor):
    Product = apps.get_model('catalog', 'Product')
    ProductVariant = apps.get_model('catalog', 'ProductVariant')
    Product.objects.using(schema_editor.connection.alias).update(stock=100)
    ProductVariant.objects.using(schema_editor.connection.alias).update(stock=100)


class Migration(migrations.Migration):
    dependencies = [('catalog', '0009_product_arrangement')]

    operations = [migrations.RunPython(set_catalog_stock, migrations.RunPython.noop)]
