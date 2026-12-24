# FRAMOOS

FRAMOOS is a full-stack eyewear e-commerce platform built for a modern optical retail brand. It combines a customer-facing storefront with an operational admin panel, covering the product journey from discovery and frame selection to checkout, prescription submission, and order management.

## 1. Project Idea & Overview

### Purpose
The project was designed to give an eyewear business a branded digital storefront and a practical back-office system in one product. It focuses on the real buying flow for optical frames: browsing styles, comparing variants, selecting fit details, placing orders, and handling prescription-related requests.

### What the Platform Delivers
- **Customer storefront** for browsing and purchasing eyewear frames.
- **Admin workspace** for managing catalog data, orders, prescriptions, customer messages, and business documents.
- **Prescription-aware ordering** that supports both prescription uploads and manual power entry during checkout.
- **Operationally simple workflows** for a small-to-medium retail team (catalog updates, order review, customer follow-up).

### Core User Flows
- **Customer flow:** Visit store → browse catalog → view product details → select color/variant → add to bag or buy now → submit order (with optional prescription) → track order.
- **Admin flow:** Sign in → manage inventory/products → update brands/materials → review orders/prescriptions/messages → manage supporting documents and exports.

### Key Highlights
- Mobile-first shopping experience.
- Color-variant product catalog with multi-image support per variant.
- Cart support for multiple items, including the same frame in different colors.
- Fit/measurement presentation with unit conversion (mm/inch) on the storefront.
- Delivery logic with free-delivery product handling.
- Admin controls for catalog, order operations, and customer communication records.

---

## 2. Frontend

### Frontend Stack
- **Next.js 16 (App Router)** for routing, server rendering, and application structure.
- **React 19 + TypeScript** for type-safe UI development.
- **Tailwind CSS 4** for styling.
- **Radix UI / shadcn-based components** for accessible UI primitives.
- **Zustand** for client-side state (cart, wishlist, UI state, measurement unit preference).
- **Sonner** for user feedback/notifications.

### Storefront Experience
- **Home & discovery:** branded landing experience with featured products and navigation into collections/catalog.
- **Catalog browsing:** product listing with search/filter/sort-oriented browsing flow.
- **Product details page (PDP):**
  - Variant/color selection.
  - Multiple images per color variant plus gallery images.
  - Add to bag and Buy Now actions.
  - Measurement display with **MM/INCH** toggle.
  - Fit and frame measurement information for customer decision support.
- **Cart (bag):** persistent cart, quantity updates, item removal, mobile-optimized drawer.
- **Checkout:** customer details, delivery zone selection, order summary, prescription option per item (upload or manual), cash-on-delivery order submission.
- **Supporting pages:** order success, order tracking, prescription submission, contact/newsletter, and informational pages.

### Admin Interface
- **Mobile-first admin layout** with responsive sidebar navigation.
- **Inventory dashboard** with a mobile-friendly product view and desktop table view.
- **Product management UI:**
  - Create/edit product details.
  - Manage brands/materials.
  - Upload multiple images per color variant.
  - Configure pricing, stock, status flags, and free-delivery option.
  - Measurement inputs with auto-calculated frame width.
  - Fit suggestion (automatic) with manual override.
  - Glass/lens option presets with custom entry.
- **Operational modules:** orders, prescriptions, messages, subscribers, documents, and catalog JSON export.

### Frontend Design Approach
- Responsive, mobile-first layouts for both store and admin.
- Component-driven UI structure for reuse and maintainability.
- Clear separation between customer shopping flows and admin management flows.

---

## 3. Backend

### Backend Stack
- **Next.js Route Handlers (App Router)** for API endpoints.
- **Prisma ORM** with **PostgreSQL** for data modeling and persistence.
- **Zod** for request validation and input safety.
- **JWT/session-based admin authentication** (server-side protected admin routes).
- **ImageKit integration** for media upload and asset handling.

### Backend Responsibilities
- **Catalog & product APIs:** create, update, delete, and retrieve product data.
- **Order processing:** validate checkout payloads, calculate totals/delivery rules, persist orders and order items.
- **Prescription handling:** store prescription submissions (manual data or uploaded card reference) linked to order/product context.
- **Customer interactions:** contact message and newsletter/subscriber endpoints.
- **Admin operations:** protected endpoints for product management, brands/materials, orders, prescriptions, subscribers, and documents.
- **Document management:** upload metadata storage and permanent deletion workflow for admin documents.

### Data Model (High-Level)
The database schema supports:
- Admin users
- Brands and materials
- Products, variants, variant images, and gallery images
- Orders and order items
- Prescriptions
- Contact messages and subscribers
- Admin documents

### Business Logic Implemented
- **Pricing & delivery:** server-side order total calculation with free-delivery handling.
- **Variant-aware cart/order items:** supports ordering the same product in different colors.
- **Measurement/fit logic:** frame width calculation and fit suggestion with manual admin override.
- **Validation & integrity:** schema validation for incoming payloads and guarded admin actions.

### Security & Operational Notes
- Admin-only routes are protected by authentication/session checks.
- Sensitive configuration is handled through environment variables (not included in this repository).
- Upload and delete flows are designed to keep product/document media management consistent.

---

## Project Structure (Summary)

```text
src/
  app/
    (store)/        # Storefront pages
    admin/          # Admin pages
    api/            # Route handlers (store + admin APIs)
  components/       # Reusable UI and feature components
  lib/              # Business logic, utilities, validation, data access
  stores/           # Zustand client stores
  generated/        # Generated Prisma client
prisma/
  schema.prisma     # Database schema
```

## Local Development (General)

```bash
npm install
npm run dev
```

For full functionality, configure the required environment variables for the database, authentication, and media services before running the application.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Generate Prisma client and build the app
- `npm run start` — Run production build
- `npm run lint` — Run lint checks
- `npm run db:migrate` — Run Prisma migrations (development)
- `npm run db:seed` — Seed database
- `npm run db:studio` — Open Prisma Studio

## Notes

This README is intentionally high-level and excludes sensitive credentials, private endpoints configuration, and environment-specific secrets.
