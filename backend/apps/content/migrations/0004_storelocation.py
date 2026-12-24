from django.db import migrations, models

def seed_store(apps, schema_editor):
    apps.get_model('content', 'StoreLocation').objects.get_or_create(pk=1, defaults={'name': 'SDR Plants', 'address': 'TODO_ADDRESS', 'maps_url': 'TODO_GOOGLE_MAPS_LINK', 'phone': 'TODO_PHONE'})

class Migration(migrations.Migration):
    dependencies = [('content', '0003_alter_article_kind')]
    operations = [migrations.CreateModel(name='StoreLocation', fields=[('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')), ('name', models.CharField(default='SDR Plants', max_length=120)), ('address', models.TextField(blank=True)), ('maps_url', models.URLField(blank=True)), ('opening_hours', models.CharField(blank=True, max_length=200)), ('phone', models.CharField(blank=True, max_length=25))]), migrations.RunPython(seed_store, migrations.RunPython.noop)]
