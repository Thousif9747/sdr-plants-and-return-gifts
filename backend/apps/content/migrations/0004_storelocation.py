from django.db import migrations, models

def seed_store(apps, schema_editor):
    apps.get_model('content', 'StoreLocation').objects.get_or_create(pk=1, defaults={'name': 'SDR Plants', 'address': 'Geratiganabele, Samandur Post, Hosur Main Road, Anekal-562106', 'maps_url': 'https://www.google.com/maps/search/?api=1&query=Geratiganabele%2C+Samandur+Post%2C+Hosur+Main+Road%2C+Anekal+562106', 'phone': '9019039530'})

class Migration(migrations.Migration):
    dependencies = [('content', '0003_alter_article_kind')]
    operations = [migrations.CreateModel(name='StoreLocation', fields=[('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')), ('name', models.CharField(default='SDR Plants', max_length=120)), ('address', models.TextField(blank=True)), ('maps_url', models.URLField(blank=True)), ('opening_hours', models.CharField(blank=True, max_length=200)), ('phone', models.CharField(blank=True, max_length=25))]), migrations.RunPython(seed_store, migrations.RunPython.noop)]
