// Client details for SDR Plants and Return Gifts.
// Replace every TODO_* value with the confirmed business details before launch.
export const client = {
  name: 'SDR Plants and Return Gifts',
  shortName: 'SDR Plants',
  domain: 'TODO_DOMAIN',
  phone: 'TODO_PHONE',
  whatsapp: 'TODO_WHATSAPP',
  email: 'TODO_EMAIL',
  address: 'TODO_ADDRESS',
  mapsUrl: 'TODO_GOOGLE_MAPS_LINK',
  deliveryArea: 'TODO_DELIVERY_AREA',
  paymentMode: 'TODO_PAYMENT_MODE',
};

export const whatsappUrl = `https://wa.me/${client.whatsapp}?text=${encodeURIComponent(
  'Hello SDR Plants, I have a question about your plants and return gifts.'
)}`;
