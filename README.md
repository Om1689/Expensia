# Smart PG Expense Tracker

A modern, production-ready SaaS application for tracking expenses and savings.

## Tech Stack
- **Frontend**: React + TypeScript (Vite)
- **Styling**: Vanilla CSS (Dark Theme, Glassmorphism, Responsive UI)
- **Backend & Auth**: Supabase (PostgreSQL, Row Level Security)
- **Routing**: React Router DOM

## Local Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env.local` file in the root based on your Supabase project:
   ```env
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

3. **Database Schema Setup**
   Copy the contents of `supabase-schema.sql` and run it in your Supabase SQL Editor. This will create the required `profiles` and `transactions` tables, along with Authentication Triggers and Row Level Security policies to enforce strict data isolation between users.

4. **Run Development Server**
   ```bash
   npm run dev
   ```

## Deployment to Vercel

If you'd like to deploy this project live on Vercel:
1. Push your code to a GitHub repository.
2. Sign in to Vercel and import your repository.
3. In the "Environment Variables" section on Vercel, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**. Vercel will automatically detect Vite and run `npm run build`.
