# SDR Plants and Return Gifts

SDR Plants is a storefront for plants and return gifts on the web and Android. The website and Android app share one React application and one Django REST API. The Android app opens the installable storefront through a Trusted Web Activity.

Confirmed business details: phone `9019039530`, WhatsApp `919019039530`, address `Geratiganabele, Samandur Post, Hosur Main Road, Anekal-562106`. Still pending placeholders: `TODO_DOMAIN`, `TODO_SERVER_HOST`, `TODO_EMAIL`, `TODO_DELIVERY_AREA`, `TODO_PAYMENT_MODE`. The Android package is `com.sdrplants.app`, and the PostgreSQL database and role are `sdr_plants_db` and `sdr_plants_user`.

## Current source tree

```text
.
|-- .env.example
|-- README.md
|-- backend/
|-- deploy/ec2/
`-- frontend/
```

The homepage at `/`, `/shop`, and the product routes read their catalogs from Django. `/design` holds the shared component preview and `/cart` keeps a browser-local basket for guests and a Django-backed basket for signed-in customers.

## Run the design preview

```powershell
npm.cmd --prefix frontend install
npm.cmd --prefix frontend run dev
```

Open /design at the local address Vite prints. Run the build check with `npm.cmd --prefix frontend run build`.

## Static catalog demo

`npm.cmd --prefix frontend run build:demo` builds a static catalog demo from `frontend/catalog-demo/catalog-preview.json` and its media. Vercel (`frontend/vercel.json`, e.g. `https://frontend-fawn-three-96.vercel.app`) and GitHub Pages (`.github/workflows/deploy-pages.yml`) deploy this demo, which supports browsing, cart, and demo checkout without a backend. Real orders, payments, stock updates, and admin require the Django API (`deploy/ec2/`).

## Intended architecture

React Router will separate customer, staff, and delivery partner views. Django REST Framework will enforce access to API resources and own inventory, pricing, tax, order, and payment state. PostgreSQL will store transactional data and audit histories. Redis will support caching and throttling. Nginx will serve the React build and forward API requests to Gunicorn. Firebase will support push notifications. Public catalog images and private payment and claim files will use separate access rules.

## Milestones

1. Inspect the workspace and define the architecture.
2. Establish the shared design system and design preview.
3. Implement the Django data models, migrations, API, authentication, and permissions.
4. Build the management dashboard and operational workflows.
5. Connect the responsive storefront to the API.
6. Integrate order processing, payment review, delivery, claims, and notifications.
7. Configure Docker, Nginx, HTTPS, backups, and CI/CD.
8. Seed development data, run automated tests, and finish operational documentation.
9. Add PWA installation, offline behavior, updates, and push.
10. Package the Android TWA and verify signing, Digital Asset Links, and the release bundle.

## Backend source

The Django REST backend provides account, catalog, cart, wishlist, order, payment, refund, notification, serviceability, announcement, enquiry, and store content modules. Start with a fresh `sdr_plants_db` database and configure service accounts and the sender address (`SDR Plants <support@example.invalid>` by default).

Staff accounts use `@staff.sdrplants.invalid` and guest checkout accounts use `@guest.sdrplants.invalid`. Set `ANDROID_SHA256_FINGERPRINT` to serve Digital Asset Links for `com.sdrplants.app` at `/.well-known/assetlinks.json`.

## Run the local backend

From the repository root, use Python 3.12 and a local environment.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe backend/manage.py migrate
.\.venv\Scripts\python.exe backend/manage.py seed_demo_catalog
.\.venv\Scripts\python.exe backend/manage.py createsuperuser
.\.venv\Scripts\python.exe backend/manage.py runserver 127.0.0.1:8000
```

Local endpoints include /api/health/, /api/docs/, and /django-admin/. Development uses SQLite and an in-memory cache. The Vite dev server proxies /api/ to Django on port 8000.

## Local commerce walkthrough

Create a local administrator with createsuperuser and sign in with the same email at /login. From /account open Payment Administration to configure a local test payment method. Add a serviceable test PIN code and a customer and delivery-partner account in Django administration. Use development-only payment information and sample images. At sign-in, guest quantities merge into the account cart using the larger quantity for each matching product and variant, subject to available stock for imported items. Checkout uses the server cart, recalculates pricing and reserves stock. Submit an image from the order page and approve it in /admin/payments. Assign the approved order from /admin/orders, then sign in as the delivery partner to update its status from /delivery.

Payment proofs and receipts are stored under backend/private_media by default. Set PRIVATE_MEDIA_ROOT to a dedicated private volume in deployment. Keep the directory outside the public media root. Any attachments already stored in a public media folder by an earlier version need to be relocated before serving that database.

Customers can open a delivered order and choose Request or Track a Return. Staff can approve, reject with a reason, or record resolution from /admin/claims. Recording resolution tracks work handled by staff and does not transfer money or restock damaged items.

## Delivery area and PIN directory

The delivery area is pending (`TODO_DELIVERY_AREA`). The bundled PIN directory currently assumes Karnataka and is flagged pending the confirmed delivery area; `backend/apps/serviceability/services.py` and `backend/apps/serviceability/karnataka_pins.csv` need review before enabling serviceability. The directory is a subset of the Department of Posts All India Pincode Directory on data.gov.in (GODL-India), obtained from the dropdevrahul/pincodes-india CSV mirror, with one representative post office and district per PIN. Django admin PIN entries take precedence for local eligibility overrides, fees, and estimates.

## Catalog data

The repository includes a bundled catalog snapshot and images in `frontend/catalog-demo/` and `deploy/ec2/catalog-seed.json`. These still contain placeholder content and need to be replaced with SDR Plants catalog data before deployment.

For a fresh Django database, run migrations, copy the contents of
`frontend/catalog-demo/media/` to the configured public media root,
then run `python manage.py loaddata ../deploy/ec2/catalog-seed.json`
from `backend/`. The fixture includes the catalog, options, stock,
and public storefront content. Create production staff accounts separately.

## Deploy to EC2

See `deploy/ec2/README.md` for the server setup and startup steps. Set `PUBLIC_HOST=TODO_SERVER_HOST` and `CHECKOUT_PAYMENT_METHOD=TODO_PAYMENT_MODE` in `deploy/ec2/env.example` (and copy it to `.env` on the server) along with fresh secrets. To package a release from the repository root, point `SDR_PLANTS_RELEASE_FRONTEND` at the full Vite build and run `python backend/manage.py build_release`, which writes `SDR-Plants-EC2-Release.zip`.
