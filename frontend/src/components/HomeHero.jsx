import { ArrowRight, Gift, Leaf } from 'lucide-react';
import { Link } from 'react-router';

export default function HomeHero() {
  return (
    <section className="sdr-hero" aria-label="SDR Plants and Return Gifts">
      <div className="sdr-hero-inner">
        <p className="sdr-hero-eyebrow">SDR Plants and Return Gifts</p>
        <h1>Plants for your space.<br />Return gifts for your function.</h1>
        <p className="sdr-hero-copy">Browse plants and return gifts, choose a quantity, and place your order or send a bulk enquiry.</p>
        <div className="sdr-entry-points">
          <Link className="sdr-entry sdr-entry-plants" to="/shop?collection=nursery">
            <Leaf size={26} aria-hidden="true" />
            <span><strong>Plants</strong><small>Browse indoor, outdoor and more</small></span>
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
