import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { client } from '../config/client.js';
import { Link } from 'react-router';

const slides = [
  {
    image: '/images/botanical-hero.webp',
    eyebrow: `${client.name} · ${client.tagline}`,
    title: 'Green gifts that make\nevery occasion bloom.',
    copy: 'Thoughtfully curated plant and return-gift hampers for weddings, birthdays and celebrations. Pick your favourites and set the quantity you need.',
  },
  {
    image: '/images/gifting-hero.webp',
    eyebrow: 'Return Gifts',
    title: 'A little green goes a\nlong way in gifting.',
    copy: 'From cosy candle hampers to charming seed kits, find return gifts your guests will remember — in quantities that suit your function.',
  },
  {
    image: '/images/balcony-hero.webp',
    eyebrow: 'Curated Hampers',
    title: 'Thoughtful hampers for\nevery celebration.',
    copy: 'Beautiful packing, meaningful choices and effortless bulk enquiries through the store or WhatsApp.',
  },
  {
    image: '/images/planters-teal.webp',
    eyebrow: 'Plants & Return Gifts',
    title: 'Grow something lovely\nwith SDR Plants.',
    copy: 'Plants, planters and gift hampers brought together for your home and your special occasions.',
  },
];

const INTERVAL = 4500;

export default function HomeHero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reduceMotion) return undefined;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % slides.length), INTERVAL);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion, index]);

  const active = slides[index];

  return (
    <section className="sdr-hero" aria-label="SDR Plants and Return Gifts" aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}>
      {slides.map((slide, position) => (
        <div key={slide.image} className={`sdr-hero-layer${position === index ? ' is-active' : ''}`}
          style={{ backgroundImage: `linear-gradient(90deg, #26324af0 0%, #26324acc 48%, #26324a55 100%), url('${slide.image}')` }}
          aria-hidden="true" />
      ))}
      <div className="sdr-hero-inner">
        <p className="sdr-hero-eyebrow" key={`eyebrow-${index}`}>{active.eyebrow}</p>
        <h1 key={`title-${index}`}>{active.title.split('\n').map((line, i) => <span key={i}>{line}{i < active.title.split('\n').length - 1 && <br />}</span>)}</h1>
        <p className="sdr-hero-copy" key={`copy-${index}`}>{active.copy}</p>
        <div className="sdr-hero-actions">
          <Link className="button" to="/shop">Shop plants</Link>
          <Link className="button button-outline" to="/shop?category=gifting">Explore return gifts</Link>
        </div>
        <div className="sdr-hero-dots" role="tablist" aria-label="Hero slides">
          {slides.map((slide, position) => (
            <button key={slide.image} type="button" role="tab" aria-selected={position === index}
              aria-label={`Show slide ${position + 1}: ${slide.eyebrow}`}
              className={`sdr-hero-dot${position === index ? ' is-active' : ''}`}
              onClick={() => setIndex(position)} />
          ))}
        </div>
      </div>
    </section>
  );
}
