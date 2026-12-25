from rest_framework import serializers


PACKAGING = {'standard', 'kraft_wrap', 'gift_box'}
RIBBONS = {'none', 'lavender', 'gold'}


def validate_gift_customization(value, product):
    if value in (None, ''):
        value = {}
    if not isinstance(value, dict):
        raise serializers.ValidationError({'gift_customization': 'Enter valid gift choices.'})
    if product.category.slug != 'gifting':
        if value:
            raise serializers.ValidationError({'gift_customization': 'Gift choices apply only to return gifts.'})
        return {}
    if set(value) - {'packaging', 'ribbon', 'message'}:
        raise serializers.ValidationError({'gift_customization': 'Unknown gift choice.'})
    packaging = value.get('packaging', 'standard')
    ribbon = value.get('ribbon', 'none')
    message = value.get('message', '')
    if packaging not in PACKAGING or ribbon not in RIBBONS or not isinstance(message, str) or len(message.strip()) > 120:
        raise serializers.ValidationError({'gift_customization': 'Check packaging, ribbon, and message (up to 120 characters).'})
    return {'packaging': packaging, 'ribbon': ribbon, 'message': message.strip()}
