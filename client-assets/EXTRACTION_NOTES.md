# Client assets — source and gaps

## Source files
- `Chennai Green Gifts .pdf` (38 image pages): return-gift hampers with printed starting prices (`STARTS @ ₹...`) and option lists.
- `CGG Crotons List.pdf`, `CGG Flower Plants List.pdf`, `CGG Medicinal Plants.pdf`: plant names and photos only; no prices.
- `WhatsApp Image 2026-12-24 at 1.32.43 PM.jpeg`: business details (name, proprietor, phone, address). Used for details only, not as the site logo.

## Extracted data
- `products.csv` — 47 rows (34 priced return-gift hampers in `gifting`, 13 unpriced plants in `indoor-plants` / `outdoor-plants`).
- `images/` — 47 WebP product photos cropped/extracted from the PDFs (quality 85).
- Only the 34 priced hampers are imported by `import_sdr_catalog`; unpriced plant rows are reported by `--dry-run` and skipped until prices are supplied.

## Client details confirmed from the WhatsApp image
- Business: SDR Plants & Return Gifts (proprietor S Thilak)
- Phone: 9019039530; WhatsApp: 919019039530
- Address: Geratiganabele, Samandur Post, Hosur Main Road, Anekal-562106
- Tagline: Green Gift For Every Occasion

Contact details printed in the Chennai Green Gifts PDFs (+91 6380007611, Paniyur Chennai address) were **not** reused.

## Still needed from the client
- Prices for the 13 plant rows (and any MRP).
- Stock quantities for all 47 products (currently default 0 = out of stock until confirmed).
- Domain, server host, email, exact delivery area, payment mode, and Google Maps business pin (currently a maps search URL built from the confirmed address).
- Client logo (currently a text wordmark).
