import HomeProductPages from './HomeProductPages.jsx';
import { useState } from 'react';
import { ArrowUpRight, Leaf, Pause, Play } from 'lucide-react';
import { Link } from 'react-router';
import preview from '../catalogPreview.js';
import { usePublicApi } from '../hooks/usePublicApi.js';

const entries = data => Array.isArray(data) ? data : data?.results ?? [];

const gardenCategories = [
  ['pots-planters', 'Pots & Planters'],
  ['cactus-and-succulent', 'Cactus & Succulents'],
  ['flowers', 'Flowers'],
  ['lucky-plants', 'Lucky Plants'],
  ['garden-balcony-stand', 'Garden & Balcony Stands'],
  ['gardening-tools', 'Gardening Tools'],
  ['seeds', 'Seeds'],
];

function GardenCategory({ slug, title }) {
  return <section className="home-garden-category">
    <div className="section-heading">
      <h3>{title}</h3>
      <Link to={`/shop?category=${slug}`}>Browse Category <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </div>
    <HomeProductPages query={`category=${slug}&display_order=home:category:${slug}`} label={title} />
  </section>;
}

export function HomeGardenCollections() {
  return <section className="store-section home-garden-collections">
    <h2>Shop by Category</h2>
    <p>Browse plants, pots and garden essentials.</p>
    {gardenCategories.map(([slug, title]) => <GardenCategory key={slug} slug={slug} title={title} />)}
  </section>;
}

export function AnnouncementTicker() {
  const { data } = usePublicApi('announcements/active/');
  const [paused, setPaused] = useState(false);
  const announcements = entries(data);
  if (!announcements.length) return <div className="store-top"><Leaf size={15} aria-hidden="true" />{preview ? 'Catalog demo · Browse and try the cart' : 'SDR Plants and Return Gifts'}</div>;

  return (
    <section className={`announcement-ticker ${paused ? 'ticker-paused' : ''}`} aria-label="Store announcements">
      <button type="button" aria-label={paused ? 'Resume announcements' : 'Pause announcements'} onClick={() => setPaused(value => !value)}>
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
      <div className="ticker-window">
        <div className="ticker-track">
          <ul>{announcements.map(note => <li key={note.id}><Leaf size={13} aria-hidden="true" />{/^https?:\/\//i.test(note.link_url) ? <a href={note.link_url}>{note.text}</a> : <span>{note.text}</span>}</li>)}</ul>
          <ul aria-hidden="true">{announcements.map(note => <li key={note.id}><Leaf size={13} />{note.text}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}

export function HomeClosingSections() {
  const ads = usePublicApi(preview ? '' : 'catalog/ad-banners/');
  const offers = usePublicApi(preview ? '' : 'catalog/offers/?is_homepage_banner=true');
  const banners = [
    ...entries(ads.data).map(banner => ({ ...banner, text: banner.title })),
    ...entries(offers.data).filter(offer =>
      (!offer.start_date || Date.parse(offer.start_date) <= Date.now()) &&
      (!offer.end_date || Date.parse(offer.end_date) >= Date.now())
    ).map(offer => ({ ...offer, text: offer.name })),
  ].filter(banner => banner.image_url);

  return (
    <>
      {banners.length > 0 && <section className="store-section">
        <div className="section-heading"><h2>Offers &amp; Announcements</h2></div>
        <div className="admin-management">{banners.map(banner => {
          const picture = <img src={banner.image_url} alt={banner.text || 'SDR Plants promotion'} loading="lazy"
            className="w-full rounded-lg aspect-video object-cover" style={{ objectPosition: banner.object_position }} />;
          return /^https?:\/\//i.test(banner.link_url)
            ? <a href={banner.link_url} key={banner.id}>{picture}</a>
            : <div key={banner.id}>{picture}</div>;
        })}</div>
      </section>}
      <section className="store-section">
        <div className="section-heading"><div><h2>Return Gifts</h2><p>Choose return gifts and set the quantity you need for your function.</p></div><Link to="/shop?category=gifting">Shop Return Gifts <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        <HomeProductPages query="category=gifting&in_stock=true&display_order=home:gifts" label="Return gifts" />
      </section>
    </>
  );
}
