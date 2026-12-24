import { ArrowRight, Gift, Leaf } from 'lucide-react';
import { Link } from 'react-router';
import { client } from '../config/client.js';

export default function HomeHero() {
  return (
    <section className="sdr-hero" aria-label="SDR Plants and Return Gifts">
      <div className="sdr-hero-inner">
        <p className="sdr-hero-eyebrow">{client.name} · {client.tagline}</p>
        <h1>Plants for your space.<br />Return gifts for your function.</h1>
        <p className="sdr-hero-copy">Browse plants and return gifts, choose a quantity, and place your order or send a bulk enquiry.</p>
        <div className="sdr-entry-points">
          <Link className="sdr-entry sdr-entry-plants" to="/shop">
            <Leaf size={26} aria-hidden="true" />
            <span><strong>Plants</strong><small>Indoor and outdoor plants</small></span>
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
          <Link className="sdr-entry sdr-entry-gifts" to="/shop?category=gifting">
            <Gift size={26} aria-hidden="true" />
            <span><strong>Return Gifts</strong><small>Choose gifts and quantities</small></span>
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
