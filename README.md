# ShopSense — E-Commerce with Purchase Insights Dashboard

A full-stack MERN e-commerce app with a differentiator: every logged-in user
gets their own **spending analytics dashboard** (charts of spend over time,
by category, and top products) — not just an admin dashboard, which is what
most student projects stop at.

## Stack
- Frontend: React (Vite) + Recharts + React Router
- Backend: Node.js + Express
- Database: MongoDB (use MongoDB Atlas free tier — no local install needed)
- Auth: JWT + bcrypt

---

## Setup (about 15–20 minutes, then it runs itself)

### 1. Get a free MongoDB database
1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Create a free (M0) cluster.
3. Under **Database Access**, create a user with a username/password.
4. Under **Network Access**, click "Allow access from anywhere" (0.0.0.0/0) — fine for a school project.
5. Click **Connect > Drivers**, copy the connection string. It looks like:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/`
6. Add `ecommerce` as the database name at the end:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/ecommerce`

### 2. Backend setup
```bash
cd server
npm install
cp .env.example .env
```
Open `.env` and paste your MongoDB connection string into `MONGO_URI`,
and set `JWT_SECRET` to any random long string.

Seed the database with demo products, a demo user, and 6 months of fake
purchase history (so your charts aren't empty on day one):
```bash
npm run seed
```

Start the backend:
```bash
npm run dev
```
It runs on http://localhost:5000

### 3. Frontend setup
Open a **second terminal**:
```bash
cd client
npm install
npm run dev
```
It runs on http://localhost:5173 and proxies API calls to the backend.

### 4. Try it out
- Go to http://localhost:5173
- Login with the pre-filled demo account: `demo@example.com` / `password123`
  → this account already has 6 months of order history, so your **Insights**
  page (top nav) will immediately show real charts.
- Or register a new account, add products to cart, checkout, then visit
  **Insights** to watch the charts update with your own order.
- Admin login: `admin@example.com` / `password123` → visit **Admin** in the
  nav for store-wide revenue charts, product management, and order status control.

---

## What each part demonstrates (good talking points for interviews)
- **Frontend**: React Router, Context API for auth/cart state, Recharts data viz, responsive dark UI
- **Backend**: REST API design, JWT middleware, role-based access (admin vs user)
- **Database**: Mongoose schemas/relations, and **aggregation pipelines**
  (`$group`, `$unwind`, `$match`) powering the insights charts — this is the
  part most beginner projects skip and is worth highlighting on your resume
- **Auth**: bcrypt password hashing, protected routes

## Deploying (optional, for a live link on your resume)
| Part | Platform |
|---|---|
| Frontend | Vercel (import the `client` folder) |
| Backend | Render (import the `server` folder, add env vars in dashboard) |
| Database | MongoDB Atlas (already set up above) |

On Vercel, set an env var or vite proxy pointing `/api` at your Render backend URL.

## Extending it further (optional, if you have extra time)
- Wishlist with price-drop tracking
- Product reviews with star ratings
- Stripe test-mode checkout
- Email receipt on order (Nodemailer)
