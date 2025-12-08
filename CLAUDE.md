# Dárkový Certifikát - Project Documentation

## Project Overview

Gift certificate web application for Inspiruj.se workshops and events. Creates personalized certificates in two variants - for specific events or as credit to spend.

**Production URL:** https://darujiai.cz

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** Tailwind CSS with comic book theme
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** JWT tokens with bcrypt password hashing
- **QR Codes:** qrcode library

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your values

# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Run development server
npm run dev
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication
│   │   ├── certificates/  # Certificate CRUD
│   │   ├── events/        # Event CRUD
│   │   └── validate-code/ # Discount code validation
│   ├── admin/             # Admin pages (protected)
│   └── [id]/              # Public certificate view
├── components/            # React components
│   ├── CertificateCard.tsx
│   ├── CertificateForm.tsx
│   ├── ComicBurst.tsx
│   ├── HalftonePattern.tsx
│   ├── Layout.tsx
│   └── Modal.tsx
└── lib/                   # Utilities
    ├── auth.ts            # Authentication helpers
    ├── db.ts              # Prisma client
    ├── qr.ts              # QR code generation
    ├── utils.ts           # General utilities
    └── validation.ts      # Zod schemas
```

## Key Features

### Certificate Types
1. **Event** - Certificate for a specific workshop/event
2. **Credit** - Money credit with discount code

### User Flows
- **Public:** View certificate at `/{id}`
- **Admin:** Login at `/admin`, manage certificates and events

### API Endpoints

```
# Certificates
GET    /api/certificates          # List (admin)
GET    /api/certificates/:id      # Detail (public)
POST   /api/certificates          # Create (admin)
PATCH  /api/certificates/:id      # Update (admin)
DELETE /api/certificates/:id      # Delete (admin)

# Events
GET    /api/events                # List
GET    /api/events/active         # Active only
POST   /api/events                # Create (admin)
PATCH  /api/events/:id            # Update (admin)
DELETE /api/events/:id            # Delete (admin)

# Auth
GET    /api/auth                  # Check session
POST   /api/auth                  # Login
DELETE /api/auth                  # Logout

# Validation
POST   /api/validate-code         # Validate discount code
```

## Database Schema

### Certificate
- `id` - 6 char unique code (PK)
- `type` - 'event' | 'credit'
- `recipientName` - Who receives the gift
- `giverName` - Who gave the gift (optional)
- `message` - Personal message (optional)
- Event fields: `eventId`, `eventName`, `eventDate`, `eventTime`, `eventLocation`
- Credit fields: `creditAmount`, `discountCode`
- Status: `used`, `usedAt`

### Event
- `id` - 6 char unique code (PK)
- `name`, `date`, `time`, `location`, `description`
- `price`, `capacity`, `active`

## Authentication

Simple password-based auth stored in `ADMIN_PASSWORD` env var. JWT token stored in httpOnly cookie.

## Deployment

### Vercel (Recommended)
1. Connect GitHub repo to Vercel
2. Set environment variables
3. Deploy

### Database
Recommended: Supabase, Neon, or PlanetScale for PostgreSQL hosting.

## Development Notes

- Unique codes are generated using safe characters (no 0/O, 1/I/L confusion)
- QR codes link to public certificate URL
- Comic book styling uses Bangers and Comic Neue fonts
- All admin routes are protected with JWT middleware
