import { client } from '../config/client.js';

export default function HomeHero() {
  return (
    <section className="sdr-hero" aria-label="SDR Plants and Return Gifts">
      <div className="sdr-hero-inner">
        <p className="sdr-hero-eyebrow">{client.name} · {client.tagline}</p>
        <h1>Green gifts that make<br />every occasion bloom.</h1>
        <p className="sdr-hero-copy">Thoughtfully curated plant and return-gift hampers for weddings, birthdays and celebrations. Pick your favourites and set the quantity you need.</p>
      </div>
    </section>
  );
}
