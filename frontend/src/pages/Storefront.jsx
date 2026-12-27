import HomeProductPages from '../components/HomeProductPages.jsx';
import StoreLocation from '../components/StoreLocation.jsx';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import preview from '../catalogPreview.js';
import { usePublicApi } from '../hooks/usePublicApi.js';
import { ArrowRight, Gift, Grid2X2, Heart, House, Leaf, Menu, MessageCircle, Phone, Search, ShoppingBag, Sparkles, Sprout, Truck, UserRound } from 'lucide-react';
import { client, whatsappUrl } from '../config/client.js';
import { Link, NavLink, Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { accountRequest, useSession } from '../context/Session.jsx';
import { useCart } from '../context/GuestCart.jsx';
import { PlantCareCues, PlantSize } from '../components/PlantDetails.jsx';
import { VariantSwatches } from '../components/VariantSwatches.jsx';
import { AnnouncementTicker } from '../components/StoreEditorial.jsx';
import { FinderStem } from '../components/BotanicalMotion.jsx';
import PlantPairing from '../components/PlantPairing.jsx';
import PlantConfiguration from '../components/PlantConfiguration.jsx';
import BundleBuilder from '../components/BundleBuilder.jsx';
import StoreSearch from '../components/StoreSearch.jsx';
import HomeHero from '../components/HomeHero.jsx';
import ProductGallery from '../components/ProductGallery.jsx';
import ProductSuggestions, { CatalogProducts } from '../components/ProductSuggestions.jsx';
import { BotanicalImage } from '../components/DesignKit.jsx';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const list = data => Array.isArray(data) ? data : data?.results ?? [];
const shopLink = category => `/shop?category=${encodeURIComponent(category)}`;

export function StoreLayout() {
  const { pathname } = useLocation();
  const { count, loading } = useCart();
  const headerRef = useRef(null);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      document.documentElement.style.setProperty('--store-header-height', entry.target.offsetHeight + 'px');
    });
    if (headerRef.current) observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);
  const previousCount = useRef(null);
  const [sprout, setSprout] = useState(0);
  const [cartToast, setCartToast] = useState(false);
  useLayoutEffect(() => {
    if (pathname.startsWith('/products/')) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  useEffect(() => {
    if (loading) { previousCount.current = null; return; }
    if (previousCount.current === 0 && count > 0) setSprout(value => value + 1);
    if (previousCount.current !== null && count > previousCount.current) setCartToast(true);
    previousCount.current = count;
  }, [count, loading]);
  useEffect(() => {
    if (!cartToast) return undefined;
    const timer = window.setTimeout(() => setCartToast(false), 6000);
    return () => window.clearTimeout(timer);
  }, [cartToast, count]);
  return (
    <>
      <a className="skip-link" href="#store-main">Skip to content</a>
      <AnnouncementTicker />
      <header ref={headerRef} className={`store-header${pathname === '/' ? ' store-header-home' : ''}`}>
        <Link to="/categories" aria-label="Browse categories" className="mobile-menu"><Menu /></Link>
        <nav aria-label="Shop departments" className="department-nav">
          <Link to="/categories">Categories</Link>
          <Link to="/shop">Plants</Link>
          <Link to={shopLink('gifting')}>Return Gifts</Link>
          <Link to="/plant-care">Plant Care</Link>
          <Link to="/contact?topic=gifting">Bulk Enquiry</Link>
        </nav>
        <Link to="/" className="store-brand" aria-label="SDR Plants home">
          <img src="/images/sdr-logo.png" alt="SDR Plants and Return Gifts" className="brand-logo" />
        </Link>
        <div className="store-actions">
          <StoreSearch />


          <Link to="/cart" className="store-cart-link" aria-label={`Cart, ${count} items`}>
            <ShoppingBag size={22} aria-hidden="true" />{count > 0 && sprout > 0 && <Sprout key={sprout} size={18} className="cart-sprout" aria-hidden="true" />}
            {count > 0 && <span key={count} className="cart-badge-pop">{count}</span>}
          </Link>
        </div>
      </header>
      {cartToast && <div className="sdr-cart-toast" role="status">
        <ShoppingBag size={18} aria-hidden="true" />
        <span>Added to cart · {count} {count === 1 ? 'item' : 'items'}</span>
        <Link className="button" to="/checkout" onClick={() => setCartToast(false)}>Checkout</Link>
        <Link className="button button-outline" to="/cart" onClick={() => setCartToast(false)}>View Cart</Link>
        <button type="button" className="sdr-cart-toast-close" aria-label="Dismiss notification" onClick={() => setCartToast(false)}>×</button>
      </div>}
      <main id="store-main"><Outlet /></main>
      <StoreFooter />
      {pathname === '/' && (
        <a className="home-whatsapp" href={whatsappUrl} target="_blank" rel="noopener noreferrer"
          aria-label="Chat with SDR Plants on WhatsApp (opens in a new tab)">
          <MessageCircle size={30} aria-hidden="true" />
          <Phone className="home-whatsapp-phone" size={13} aria-hidden="true" />
        </a>
      )}
      <nav className="mobile-store-nav" aria-label="Mobile shop navigation">
        <NavLink to="/" end><House size={21} />Home</NavLink>
        <NavLink to="/categories"><Grid2X2 size={21} />Categories</NavLink>
        <NavLink to="/shop"><Search size={21} />Search</NavLink>
        <NavLink to="/cart" className="mobile-cart-link"><ShoppingBag size={21} />Cart{count > 0 && sprout > 0 && <Sprout key={sprout} size={17} className="cart-sprout" aria-hidden="true" />}{count > 0 && <span key={count} className="mobile-cart-count cart-badge-pop" aria-label={`${count} items`}>{count}</span>}</NavLink>
        <NavLink to="/account"><UserRound size={21} />Account</NavLink>
      </nav>
    </>
  );
}

function StoreFooter() {
  const policies = usePublicApi('content/articles/?kind=policy');
  const categories = usePublicApi('catalog/categories/?all=true');
  return (
    <footer className="store-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="store-footer-brand"><img src="/images/sdr-logo.png" alt="SDR Plants and Return Gifts" className="brand-logo" /></Link>
          <p>{client.tagline}</p>
          <p>Plants, pots and return gifts for your home and functions.</p><StoreLocation />
        </div>
        <nav aria-label="Shop footer links">
          <h2>Shop</h2>
          <Link to="/shop">All Products</Link>
          <Link to="/categories">Shop by Category</Link>
          {list(categories.data).filter(category => !category.parent).slice(0, 8).map(category => (
            <Link key={category.id} to={shopLink(category.slug)}>{category.name}</Link>
          ))}
        </nav>
        <nav aria-label="Learn footer links">
          <h2>Learn</h2>
          <Link to="/plant-care">Plant Care Guides</Link>
          <Link to="/plant-finder">Plant Finder</Link>
          <Link to="/journal">The Journal</Link>
        </nav>
        <nav aria-label="Account and delivery links">
          <h2>My SDR Plants</h2>

          <Link to="/admin">Admin Login</Link>
          <Link to="/orders">Track My Order</Link>

          <Link to="/cart">Shopping Cart</Link>
          <Link to="/shipping">Shipping &amp; Delivery</Link>
          <Link to="/returns">Returns &amp; Replacements</Link>
          <Link to="/contact">Contact Us</Link>
          {list(policies.data).length > 0 && <Link to="/policies">Store Policies</Link>}
          {list(policies.data).slice(0, 4).map(policy => (
            <Link key={policy.slug} to={`/articles/${policy.slug}`}>{policy.title}</Link>
          ))}
        </nav>
      </div>
      <div className="footer-base">
        <span>© {new Date().getFullYear()} SDR Plants and Return Gifts</span>
        <button type="button" onClick={() => window.scrollTo(0, 0)}>Back to top ↑</button>
      </div>
    </footer>
  );
}

function CategoryTiles({ categories, compact = false }) {
  return (
    <div className={`store-categories${compact ? ' store-categories-compact' : ''}`}>
      {compact && <Link to="/shop" className="store-category">
        <div className="botanical-image botanical-fallback" style={{ aspectRatio: 1 }}><Leaf size={40} strokeWidth={1} aria-hidden="true" /></div>
        <span>All</span>
      </Link>}
      {categories.map(category => (
        <Link key={category.id} to={shopLink(category.slug)} className="store-category">
          <BotanicalImage width={440} height={320} src={category.image_url} alt="" />
          <span>{category.name} <ArrowRight size={15} aria-hidden="true" /></span>
        </Link>
      ))}
    </div>
  );
}

const quickPickCategories = [
  ['gifting', 'Return gifts'],
  ['indoor-plants', 'Indoor plants'],
  ['outdoor-plants', 'Outdoor plants'],
];

function QuickPick() {
  const [category, setCategory] = useState('gifting');
  const [budget, setBudget] = useState('');
  const query = new URLSearchParams({ category, in_stock: 'true' });
  if (budget === 'under-500') query.set('max_price', '500');
  if (budget === '500-1000') { query.set('min_price', '500'); query.set('max_price', '1000'); }
  if (budget === 'over-1000') query.set('min_price', '1000');
  const matches = usePublicApi(`catalog/products/?${query}`);

  return (
    <section className="store-section home-quick-pick" aria-labelledby="quick-pick-title">
      <div className="home-quick-pick-copy">
        <span className="sdr-kicker"><Sparkles size={16} aria-hidden="true" /> A little help choosing</span>
        <h2 id="quick-pick-title">Find something they’ll love.</h2>
        <p>Pick what you’re shopping for and your budget. We’ll show you matching items from the store.</p>
      </div>
      <div className="home-quick-pick-controls">
        <span className="home-quick-pick-label">I’m looking for</span>
        <div className="home-quick-pick-options" role="group" aria-label="Product type">
          {quickPickCategories.map(([value, label]) => <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>{label}</button>)}
        </div>
        <label className="home-quick-pick-budget">My budget
          <select value={budget} onChange={event => setBudget(event.target.value)}>
            <option value="">Any price</option>
            <option value="under-500">Under ₹500</option>
            <option value="500-1000">₹500–₹1,000</option>
            <option value="over-1000">Above ₹1,000</option>
          </select>
        </label>
        <div className="home-quick-pick-result">
          <span role="status">{matches.data ? `${matches.data.count ?? list(matches.data).length} matching items` : matches.error ? 'Browse the full collection' : 'Finding matches…'}</span>
          <Link className="button" to={`/shop?${query}`}>See my picks <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}

export function Categories() {
  const state = usePublicApi('catalog/categories/?all=true');
  const categories = list(state.data);
  return (
    <section className="store-section shop-list">
      <div className="section-heading"><h1>Shop by Category</h1><Link to="/shop">View All Products <ArrowRight size={17} /></Link></div>
      <CatalogStatus state={state} empty="Categories will appear when the catalog is published." />
      <CategoryTiles categories={categories} />
    </section>
  );
}

function CatalogStatus({ state, empty }) {
  if (state.error) return <p role="alert">The catalog is temporarily unavailable. Please try again.</p>;
  if (!state.data) return <p role="status">Loading the catalog…</p>;
  if (!list(state.data).length) return <p>{empty}</p>;
  return null;
}

export function StoreHome() {
  const categories = usePublicApi('catalog/categories/?all=true');

  return (
    <div className="store-home">
      <HomeHero />
      <section className="store-section category-intro">
        <div className="section-heading"><div><span className="sdr-kicker">Explore our collections</span><h2>Shop by Category</h2></div><Link to="/categories">View All Categories <ArrowRight size={17} /></Link></div>
        <CatalogStatus state={categories} empty="Categories will appear when the catalog is published." />
      </section>
      <nav id="categories" aria-label="Shop categories">
        <CategoryTiles compact categories={list(categories.data).filter(category => !category.parent)} />
      </nav>
      <section className="store-section favourites sdr-showcase">
        <div className="section-heading">
          <div><span className="sdr-kicker">Curated for celebrations</span><h2>Return Gifts That Leave a Lasting Impression</h2><p>Thoughtfully packed hampers for weddings, birthdays, housewarmings and every function. Choose your favourites and set the quantity you need.</p></div>
          <Link to={shopLink('gifting')}>Shop All Return Gifts <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <HomeProductPages query="category=gifting" pageSize={18} label="Return gifts" empty="Return gifts will appear here soon." />
        <div className="control-row">
          <Link className="button" to={shopLink('gifting')}>Browse All Gifts</Link>
          <Link className="button button-outline" to="/contact?topic=gifting">Bulk Order Enquiry</Link>
          <a className="button button-outline" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a>
        </div>
      </section>
      <QuickPick />
      <section className="store-section home-help-paths" aria-label="Helpful ways to shop">
        <Link to="/plant-finder"><Sprout size={26} aria-hidden="true" /><span><strong>Find your kind of plant</strong><small>Match a plant to your space and light.</small></span><ArrowRight size={18} aria-hidden="true" /></Link>
        <Link to="/contact?topic=gifting"><Gift size={26} aria-hidden="true" /><span><strong>Planning return gifts?</strong><small>Tell us your occasion and quantity.</small></span><ArrowRight size={18} aria-hidden="true" /></Link>
        <Link to="/delivery-check"><Truck size={26} aria-hidden="true" /><span><strong>Check your delivery area</strong><small>See availability before you shop.</small></span><ArrowRight size={18} aria-hidden="true" /></Link>
      </section>
      <section className="store-section sdr-showcase sdr-showcase-alt">
        <div className="section-heading">
          <div><span className="sdr-kicker">Something for every budget</span><h2>Lovely Gifts, Thoughtfully Priced</h2><p>Simple, charming return gifts to delight every guest without stretching your budget.</p></div>
          <Link to="/shop?category=gifting&ordering=base_price">View Budget Picks <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <HomeProductPages query="category=gifting&ordering=base_price" pageSize={6} label="Budget-friendly return gifts" empty="Return gifts will appear here soon." />
      </section>
      <section className="store-section sdr-showcase">
        <div className="section-heading">
          <div><span className="sdr-kicker">Make it memorable</span><h2>Statement Hampers for Big Occasions</h2><p>Elevated gift boxes and curated hampers when you want to make your celebration truly special.</p></div>
          <Link to="/shop?category=gifting&ordering=-base_price">View Premium Gifts <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <HomeProductPages query="category=gifting&ordering=-base_price" pageSize={6} label="Premium return gifts" empty="Return gifts will appear here soon." />
      </section>
      <section className="store-section sdr-showcase sdr-showcase-alt">
        <div className="section-heading">
          <div><span className="sdr-kicker">Medicinal, jasmine &amp; flowering plants</span><h2>Plants &amp; Blooms for Every Corner</h2><p>From Tulsi and Aloe Vera to hibiscus, malli and ixora — fresh outdoor plants starting at ₹40.</p></div>
          <Link to={shopLink('outdoor-plants')}>Shop Outdoor Plants <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <HomeProductPages query="category=outdoor-plants" pageSize={6} label="Outdoor plants" empty="Outdoor plants will appear here soon." />
      </section>
      <section className="store-section sdr-showcase">
        <div className="section-heading">
          <div><span className="sdr-kicker">Pothos, crotons &amp; succulents</span><h2>Green Companions for Indoors</h2><p>Easy-care indoor plants and succulents to brighten your shelves, desks and living spaces.</p></div>
          <Link to={shopLink('indoor-plants')}>Shop Indoor Plants <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <HomeProductPages query="category=indoor-plants" pageSize={6} label="Indoor plants" empty="Indoor plants will appear here soon." />
      </section>
      <section className="store-section sdr-showcase sdr-showcase-alt">
        <div className="section-heading">
          <div><span className="sdr-kicker">Natural coir collection</span><h2>Coir Craft for Home &amp; Garden</h2><p>Handcrafted coir stands, trays, mats, pots, stools and gift sets made from natural coconut fibre.</p></div>
          <Link to={shopLink('coir-products')}>Shop Coir Products <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <HomeProductPages query="category=coir-products" pageSize={6} label="Coir products" empty="Coir products will appear here soon." />
      </section>
      <section className="store-section">
        <div className="sdr-enquiry-band">
          <div><h2>Planning a function or a bulk order?</h2><p>Send us your requirements, quantity and delivery details through the enquiry form or WhatsApp.</p></div>
          <div className="control-row">
            <Link className="button" to="/contact?topic=gifting">Send an Enquiry</Link>
            <a className="button button-outline" href={whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" /> WhatsApp</a>
          </div>
        </div>
      </section>
    </div>
  );
}

export function Shop() {
  const [params, setParams] = useSearchParams();
  const categories = usePublicApi('catalog/categories/?all=true');
  const query = new URLSearchParams();
  for (const key of ['category', 'search', 'ordering', 'min_price', 'max_price', 'min_rating', 'in_stock', 'plant_finder', 'plant_placement', 'plant_light', 'plant_watering', 'page']) {
    if (params.get(key)) query.set(key, params.get(key));
  }
  const state = usePublicApi(`catalog/products/?${query}`);
  const page = Number(params.get('page')) || 1;
  const finder = params.get('plant_finder') === 'true';
  const category = list(categories.data).find(item => item.slug === params.get('category'));

  function setFilter(name, value) {
    const updated = new URLSearchParams(params);
    updated.delete('page');
    if (value) updated.set(name, value);
    else updated.delete(name);
    setParams(updated);
  }

  function applyFilters(event) {
    event.preventDefault();
    const updated = new URLSearchParams(params);
    const values = new FormData(event.currentTarget);
    updated.delete('page');
    for (const key of ['min_price', 'max_price', 'min_rating', 'in_stock']) {
      const value = values.get(key);
      if (value) updated.set(key, value);
      else updated.delete(key);
    }
    setParams(updated);
  }

  function selectPage(nextPage) {
    const nextParams = new URLSearchParams(params);
    nextParams.set('page', nextPage);
    setParams(nextParams);
  }

  return (
    <section className="store-section shop-list">
      <h1>{params.get('search') ? `Results for “${params.get('search')}”` : finder ? room?.title || 'Plants That Match Your Space' : category?.name || 'Shop Plants & Garden'}</h1>
      {finder && room && <p>{room.copy}</p>}
      {finder && list(state.data).length > 0 && <FinderStem answers={3} complete />}
      <p className="finder-edit"><Link to={finder ? `/compare?${query}` : "/compare"}>Compare Plants</Link></p>
      {finder && <p className="finder-edit"><Link to={`/plant-finder?${query}`}>Change plant preferences</Link></p>}
      <div className="shop-controls">
        <label>Category <select value={params.get('category') || ''} onChange={event => setFilter('category', event.target.value)}>
          <option value="">All categories</option>
          {list(categories.data).map(category => <option value={category.slug} key={category.id}>{category.name}</option>)}
        </select></label>
        <label>Sort by <select value={params.get('ordering') || ''} onChange={event => setFilter('ordering', event.target.value)}>
          <option value="">Recommended</option><option value="-created_at">Newest</option><option value="base_price">Price low to high</option><option value="-base_price">Price high to low</option><option value="name">Name A–Z</option><option value="-average_rating">Top rated</option>
        </select></label>
        {state.data?.count != null && <p>{state.data.count} {state.data.count === 1 ? 'product' : 'products'}</p>}
      </div>
      <details className="catalog-filters" open={['min_price', 'max_price', 'min_rating', 'in_stock'].some(key => params.has(key)) || undefined}>
        <summary>Price, rating and stock filters</summary>
        <form key={query.toString()} className="shop-controls" onSubmit={applyFilters}>
          <label>Min price (₹)<input name="min_price" type="number" min="0" step="1" defaultValue={params.get('min_price') || ''} /></label>
          <label>Max price (₹)<input name="max_price" type="number" min="0" step="1" defaultValue={params.get('max_price') || ''} /></label>
          <label>Minimum rating<select name="min_rating" defaultValue={params.get('min_rating') || ''}>
            <option value="">Any rating</option><option value="3">3 stars and up</option><option value="4">4 stars and up</option><option value="5">5 stars</option>
          </select></label>
          <label className="catalog-stock"><input name="in_stock" type="checkbox" value="true" defaultChecked={params.get('in_stock') === 'true'} /> In stock only</label>
          <button type="submit" className="button">Apply Filters</button>
          <Link className="button button-outline" to="/shop">Clear Filters</Link>
        </form>
      </details>
      <CatalogStatus state={state} empty={finder ? "No in-stock plants match these preferences. Try changing one answer." : "No products match this selection."} />
      <CatalogProducts products={list(state.data)} preferences={finder ? params : undefined} />
      {(state.data?.previous || state.data?.next) && (
        <div className="control-row">
          {state.data.previous && <button className="button button-outline" onClick={() => selectPage(page - 1)}>Previous page</button>}
          {state.data.next && <button className="button" onClick={() => selectPage(page + 1)}>Next page</button>}
        </div>
      )}
    </section>
  );
}

export function ProductDetails() {
  const { slug } = useParams();
  const state = usePublicApi(`catalog/products/${encodeURIComponent(slug)}/`);
  const product = state.data;
  const { add, items, loading, saving: savingCart, awaitingCart, error: cartError } = useCart();
  const [variantParams, setVariantParams] = useSearchParams();
  const selection = variantParams.get('variant') || '';
  function setSelection(id) {
    const next = new URLSearchParams(variantParams);
    next.set('variant', id);
    setVariantParams(next, { replace: true, preventScrollReset: true });
  }
  const [quantity, setQuantity] = useState(1);
  const [giftPackaging, setGiftPackaging] = useState('standard');
  const [giftRibbon, setGiftRibbon] = useState('none');
  const [giftMessage, setGiftMessage] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [wishlistError, setWishlistError] = useState('');
  const [saving, setSaving] = useState(false);
  const { user } = useSession();
  const navigate = useNavigate();
  const location = useLocation();

  async function saveProduct() {
    if (!user) {
      navigate('/login', { state: { returnTo: location.pathname } });
      return;
    }
    setSaving(true);
    setWishlistError('');
    setConfirmation('');
    try {
      await accountRequest('/commerce/wishlist-items/', { method: 'POST', payload: { product: product.id } });
      setConfirmation('Saved to your wishlist.');
    } catch (error) {
      setWishlistError(error.message);
    } finally {
      setSaving(false);
    }
  }
  if (state.error) return <p className="store-section" role="alert">This product could not be loaded.</p>;
  if (!product) return <p className="store-section" role="status">Loading product…</p>;

  const variants = product.variants.filter(variant => variant.is_active);
  const configured = variants.filter(option => option.plant_size && option.planter_style);
  if (variants.some(option => option.bundle_plants?.length)) {
    return <BundleBuilder key={product.id} product={product} variants={variants.filter(option => option.bundle_plants?.length)} />;
  }
  const choices = configured.length ? configured : variants;
  const variant = choices.find(option => option.id === selection)
    ?? choices.find(option => option.stock > 0)
    ?? choices[0];
  const stock = variant?.stock ?? product.stock;
  const inCart = items.find(item => item.id === (variant?.id ?? product.id))?.quantity ?? 0;
  const price = variant?.price ?? product.base_price;
  const mrp = variant?.mrp ?? (Number(price) === Number(product.base_price) ? product.mrp : null);
  const available = product.is_available && stock > 0;
  const giftMinimum = product.category_slug === 'gifting' ? 30 : 1;
  const purchaseQuantity = giftMinimum > 1 ? Math.max(quantity, giftMinimum) : Math.min(Math.max(quantity, 1), Math.max(1, stock - inCart));
  const giftEnquiry = giftMinimum > 1 && purchaseQuantity > stock - inCart;
  const addDisabled = loading || savingCart || awaitingCart || !available || giftEnquiry;
  const addLabel = !available ? 'Out of stock' : stock - inCart < giftMinimum ? 'Enquire for 30+ pieces' : 'Add to Cart';
  const giftCustomization = product.category_slug === 'gifting' ? { packaging: giftPackaging, ribbon: giftRibbon, message: giftMessage.trim() } : undefined;
  const giftEnquiryLink = `/contact?${new URLSearchParams({ topic: 'gifting', product: product.name, quantity: String(purchaseQuantity), packaging: giftPackaging, ribbon: giftRibbon, message: giftMessage.trim() })}`;
  async function addToCart() {
    if (await add(product, variant, purchaseQuantity, giftCustomization)) setConfirmation('Added to your cart.');
  }

  async function buyNow() {
    if (await add(product, variant, purchaseQuantity, giftCustomization)) navigate('/checkout');
  }

  return (
    <>
    <section className="store-section store-detail">
      <ProductGallery key={variant?.id ?? product.id} product={product} variant={variant} />
      <div>
        <Link to={shopLink(product.category_slug)}>{product.category_name}</Link>
        <h1>{product.name}</h1>
        <p className={available ? 'detail-stock' : 'detail-stock unavailable'}>{available ? 'In stock' : 'Out of stock'}</p>
        {product.review_count > 0 && <p>★ {product.average_rating} · {product.review_count} {product.review_count === 1 ? 'review' : 'reviews'}</p>}
        <p>{product.description}</p>
        {configured.length > 0 ? (
          <PlantConfiguration variants={configured} selected={variant} onSelect={id => { setSelection(id); setConfirmation(''); }} />
        ) : variants.length > 0 && (variants.some(option => option.colour_name) ? (
          <VariantSwatches variants={variants} selected={variant} onSelect={id => { setSelection(id); setConfirmation(''); }} />
        ) : variants.length > 12 ? (
          <label className="variant-swatches">
            Product Options
            <select value={variant.id} onChange={event => { setSelection(event.target.value); setConfirmation(''); }}>
              {variants.map(option => (
                <option key={option.id} value={option.id}>{option.name} · {money.format(option.price)}{option.stock < 1 ? ' · Out of stock' : ''}</option>
              ))}
            </select>
          </label>
        ) : (
          <fieldset className="variant-swatches">
            <legend>{product.plant_placement ? 'Plant Size' : 'Product Options'}</legend>
            <div className="swatch-options">
              {variants.map(option => <button key={option.id} type="button" aria-pressed={option.id === variant.id}
                onClick={() => { setSelection(option.id); setConfirmation(''); }}>
                {option.name}{option.stock < 1 && <small>Out of stock</small>}
              </button>)}
            </div>
          </fieldset>
        ))}
        <div className="detail-price">
          <strong>{money.format(price)}</strong>
          {Number(mrp) > Number(price) && <del aria-label={`MRP ${money.format(mrp)}`}>{money.format(mrp)}</del>}
        </div>
        <p className="price-tax-note">Inclusive of all taxes</p>
        {product.category_slug === 'gifting' && <fieldset className="gift-customization">
          <legend>Make this return gift yours</legend>
          <p>Choose a presentation style for all pieces in this order. No extra charge is added here.</p>
          <label>Packaging
            <select value={giftPackaging} onChange={event => setGiftPackaging(event.target.value)}>
              <option value="standard">Standard presentation</option><option value="kraft_wrap">Kraft wrap request</option><option value="gift_box">Gift box request</option>
            </select>
          </label>
          <label>Ribbon
            <select value={giftRibbon} onChange={event => setGiftRibbon(event.target.value)}>
              <option value="none">No ribbon</option><option value="lavender">Lavender ribbon request</option><option value="gold">Gold ribbon request</option>
            </select>
          </label>
          <label>Gift message (optional)
            <textarea value={giftMessage} onChange={event => setGiftMessage(event.target.value)} maxLength={120} rows={2} placeholder="A short message for your guests" />
          </label>
        </fieldset>}
        <div className="product-quantity">
          <span>Quantity{giftMinimum > 1 ? ' · minimum 30' : ''}</span>
          <button type="button" aria-label="Decrease quantity" disabled={purchaseQuantity <= giftMinimum} onClick={() => setQuantity(purchaseQuantity - 1)}>−</button>
          <output aria-live="polite">{purchaseQuantity}</output>
          <button type="button" aria-label="Increase quantity" disabled={giftMinimum === 1 && (addDisabled || purchaseQuantity >= stock - inCart)} onClick={() => setQuantity(purchaseQuantity + 1)}>+</button>
        </div>
        {giftEnquiry && <p className="gift-stock-note" role="status">Your requested quantity is above the available online stock. Send SDR Plants an enquiry for {purchaseQuantity} pieces.</p>}
        <div className="control-row">
          {!giftEnquiry && <button type="button" className="button" disabled={addDisabled}
            onClick={addToCart}>
            <ShoppingBag size={18} aria-hidden="true" />
            {addLabel}
          </button>}
          {!giftEnquiry && <button type="button" className="button" disabled={addDisabled} onClick={buyNow}>Buy Now</button>}
          {user && !preview && <button type="button" className={`button button-outline wishlist-action ${confirmation === "Saved to your wishlist." ? "wishlist-saved" : ""}`} disabled={saving} onClick={saveProduct}><Heart size={18} aria-hidden="true" /> {confirmation === "Saved to your wishlist." ? "Saved to Wishlist" : "Save to Wishlist"}</button>}
          {giftEnquiry && <Link className="button" to={giftEnquiryLink}>Enquire for {purchaseQuantity} pieces</Link>}
        </div>
        <p role="status">{confirmation}</p>
        {wishlistError && <p role="alert">{wishlistError}</p>}
        {cartError && <p role="alert">{cartError} <Link to="/cart">Open cart</Link></p>}
        <div className="product-shopping-notes"><span><Truck size={18} /> Delivery details at checkout</span><span><ShoppingBag size={18} /> Payment options at checkout</span></div>
        {product.category_slug === 'gifting' && <p className="sdr-bulk-note"><Gift size={18} aria-hidden="true" /> Buying for a function? Set the quantity above or <Link to={giftEnquiryLink}>send a bulk enquiry</Link> / <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">chat on WhatsApp</a>.</p>}
        <details className="product-care-details"><summary>Plant care and size details</summary><PlantCareCues product={product} /><PlantSize height={variant?.height_cm} /></details>
      </div>
    </section>
    <div className="mobile-purchase-bar">
      <strong>{money.format(price)}</strong>
      {giftEnquiry ? <Link className="button" to={giftEnquiryLink}>Enquire for {purchaseQuantity} pieces</Link> : <><button type="button" className="button button-outline" disabled={addDisabled} onClick={addToCart}><ShoppingBag size={17} aria-hidden="true" />{confirmation === 'Added to your cart.' ? 'Added to Cart' : addLabel}</button>
      <button type="button" className="button" disabled={addDisabled} onClick={buyNow}>Buy Now</button></>}
    </div>
    {!configured.length && product.plant_placement && variant?.pot_diameter_cm > 0 && <PlantPairing key={variant.id} plant={product} plantVariant={variant} />}
    <ProductSuggestions category={product.category_slug} exclude={[product.slug]} title="You Might Also Like" />
    </>
  );
}
