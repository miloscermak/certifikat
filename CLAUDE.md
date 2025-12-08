# Dárkový Certifikát - Project Documentation

## Project Overview

Gift certificate web application for Inspiruj.se workshops and events. Creates personalized certificates in two variants - for specific events or as credit to spend.

**Production URL:** https://darujiai.cz

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** Tailwind CSS with comic book theme
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL (Supabase) with Prisma ORM
- **Authentication:** JWT tokens with bcrypt password hashing
- **QR Codes:** qrcode library
- **Hosting:** Vercel

## Quick Start (Local Development)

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

## Production Deployment

### Step 1: Create Supabase Database

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the database to be provisioned (~2 minutes)
3. Go to **Project Settings > Database**
4. Copy the connection strings:
   - **Connection pooling** → `DATABASE_URL` (port 6543, add `?pgbouncer=true`)
   - **Direct connection** → `DIRECT_URL` (port 5432)

Example:
```
DATABASE_URL="postgresql://postgres.xxxx:password@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.xxxx:password@aws-0-eu-central-1.pooler.supabase.com:5432/postgres"
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Configure **Environment Variables**:

| Variable | Value | Required |
|----------|-------|----------|
| `DATABASE_URL` | Supabase pooler URL (port 6543) | Yes |
| `DIRECT_URL` | Supabase direct URL (port 5432) | Yes |
| `ADMIN_PASSWORD` | Your admin password | Yes |
| `JWT_SECRET` | Random 32+ char string | Yes |
| `NEXT_PUBLIC_APP_URL` | `https://your-domain.vercel.app` | Yes |

5. Click **Deploy**

### Step 3: Initialize Database

After first deployment, run database migration:

```bash
# Option A: Using Vercel CLI
vercel env pull .env.local
npm run db:push

# Option B: Using Supabase SQL Editor
# Copy and run the SQL from prisma/schema.prisma manually
```

### Step 4: Custom Domain (Optional)

1. In Vercel, go to **Settings > Domains**
2. Add your custom domain (e.g., `darujiai.cz`)
3. Update DNS records as instructed
4. Update `NEXT_PUBLIC_APP_URL` environment variable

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
├── lib/                   # Utilities
│   ├── auth.ts            # Authentication helpers
│   ├── db.ts              # Prisma client
│   ├── qr.ts              # QR code generation
│   ├── utils.ts           # General utilities
│   └── validation.ts      # Zod schemas
└── middleware.ts          # Rate limiting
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

## Security Features

- JWT authentication with httpOnly cookies
- Password hashing with bcrypt
- Rate limiting (60 requests/minute per IP)
- Security headers (HSTS, XSS protection, etc.)
- Input validation with Zod schemas

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | Supabase connection pooler URL | Yes |
| `DIRECT_URL` | Supabase direct connection URL | Yes |
| `ADMIN_PASSWORD` | Admin login password | Yes |
| `JWT_SECRET` | Secret for JWT tokens (32+ chars) | Yes |
| `NEXT_PUBLIC_APP_URL` | Production URL for QR codes | Yes |
| `ADMIN_EMAILS` | Comma-separated admin emails | No |

## Development Notes

- Unique codes are generated using safe characters (no 0/O, 1/I/L confusion)
- QR codes link to public certificate URL
- Comic book styling uses Bangers and Comic Neue fonts
- All admin routes are protected with JWT middleware
- API routes have rate limiting enabled
