"""Compatibility entry point for seeding the SDR Plants local catalog."""

from django.core.management import call_command
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = 'Seed the local database with the SDR Plants client catalog (delegates to import_sdr_catalog).'

    def add_arguments(self, parser):
        parser.add_argument('--csv', help='Path to the client products CSV')
        parser.add_argument('--images', help='Directory containing the client WebP images')
        parser.add_argument('--dry-run', action='store_true', help='Report counts and issues without changing data')

    def handle(self, *args, **options):
        kwargs = {'dry_run': options['dry_run']}
        for key in ('csv', 'images'):
            if options.get(key):
                kwargs[key] = options[key]
        call_command('import_sdr_catalog', **kwargs)
