# Tap2Eat - QR-Based Food Ordering System

A mobile-friendly, QR-based web application designed for food vendors to streamline order taking and management.

## Tech Stack
- **Framework**: Next.js (App Router)
- **Database**: PostgreSQL (via Supabase)
- **ORM**: Prisma
- **Auth**: JWT-based authentication
- **Styling**: Vanilla CSS with modern aesthetics

## Key Features
- **Customer Menu**: Scan a QR code to view the menu and place orders without logging in.
- **Admin Dashboard**: Real-time order management, menu editing, and sales analytics.
- **Unique Tokens**: Orders generate a 4-digit token for easy tracking.
- **Mobile First**: Optimized for a seamless experience on smartphones.

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up Environment Variables**:
   Create a `.env` or `.env.local` file with:
   ```env
   DATABASE_URL="your-postgresql-connection-string"
   DIRECT_URL="your-postgresql-direct-string"
   JWT_SECRET="your-secret-key"
   ```

3. **Sync Database**:
   ```bash
   npx prisma db push
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

## Admin Access
Default admin credentials (seeded on first run):
- **Username**: admin
- **Password**: 123456
