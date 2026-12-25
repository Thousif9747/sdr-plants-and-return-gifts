import preview from '../catalogPreview.js';
import { Link } from 'react-router';
import { Minus, Plus, Sprout, Trash2 } from 'lucide-react';
import ProductSuggestions from '../components/ProductSuggestions.jsx';
import { BotanicalImage } from '../components/DesignKit.jsx';
import { useCart } from '../context/GuestCart.jsx';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export default function Cart() {
  const { items, changeQuantity, loading, saving, error, retry, awaitingCart } = useCart();
  const subtotal = items.reduce((sum, item) => sum + Math.round(Number(item.lineTotal ?? Number(item.price) * item.quantity) * 100), 0);
  const belowGiftMinimum = !preview && items.some(item => item.categorySlug === 'gifting' && item.quantity < 25);

  return (
    <>
    <section className="store-section cart-page">
      <h1>My Cart</h1>
      {error && <p role="alert">{error}</p>}
      {awaitingCart && error && <button className="button" type="button" onClick={retry}>Retry cart sync</button>}
      {loading ? <p role="status">Loading your cart…</p> : awaitingCart ? null : items.length ? (
        <>
          <ul className="cart-items">
            {items.map(item => (
              <li key={item.id} className={`cart-item${item.categorySlug === 'gifting' ? ' gift-photo-crop' : ''}`}>
                <BotanicalImage width={120} height={140} src={item.image} alt={item.name} />
                <div>
                  <Link to={`/products/${item.slug}`}><h3>{item.name}</h3></Link>
                  {item.variantName && <p>{item.variantName}</p>}
                  {item.categorySlug === 'gifting' && <p className="gift-minimum-label">Minimum order: 25 pieces</p>}
                  {item.giftCustomization && Object.keys(item.giftCustomization).length > 0 && <p className="gift-cart-options">Packaging: {item.giftCustomization.packaging?.replaceAll('_', ' ')} · Ribbon: {item.giftCustomization.ribbon}{item.giftCustomization.message && ` · Message: ${item.giftCustomization.message}`}</p>}
                  <strong>{money.format(item.lineTotal ?? Number(item.price) * item.quantity)}</strong>
                  <div className="cart-stepper">
                    <button type="button" aria-label={`Decrease quantity of ${item.name}`} disabled={saving || item.quantity <= (!preview && item.categorySlug === 'gifting' ? 25 : 1)} onClick={() => changeQuantity(item.id, item.quantity - 1)}><Minus size={17} /></button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button type="button" aria-label={`Increase quantity of ${item.name}`} disabled={saving || item.quantity >= item.stock} onClick={() => changeQuantity(item.id, item.quantity + 1)}><Plus size={17} /></button>
                    <button type="button" aria-label={`Remove ${item.name}`} disabled={saving} onClick={() => changeQuantity(item.id, 0)}><Trash2 size={17} /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p className="cart-subtotal">Item subtotal <strong>{money.format(subtotal / 100)}</strong></p>
          {belowGiftMinimum && <p role="alert">Return gifts require at least 25 pieces per product. Update the quantity or contact SDR Plants for a bulk order.</p>}
          {items.every(item => item.quantity <= item.stock) && !belowGiftMinimum ? <Link to="/checkout" className="button">{preview ? 'Preview Checkout' : 'Proceed to Checkout'}</Link> : <p>Adjust unavailable items before checkout, or <Link to="/contact?topic=gifting">ask about a bulk order</Link>.</p>}
        </>
      ) : <div className="empty-cart"><Sprout size={38} aria-hidden="true" /><p>Your cart is empty.</p><Link to="/plant-finder" className="button">Find a Plant</Link></div>}
      <Link to="/shop" className="button button-outline">Continue shopping</Link>
    </section>
    {items.length > 0 && <ProductSuggestions exclude={items.map(item => item.slug)} title="More for Your Garden" />}
    </>
  );
}
