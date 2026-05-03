# ShopVerse — MERN E-Commerce Platform

A full-stack, production-grade e-commerce platform built with the MERN stack. Features a gaming-style 3D hero, AI-powered chatbot, real-time support chat, Stripe payments, email verification, role-based access control, and a complete admin dashboard.

---

## Tech Stack

| Layer         | Technology                                                                     |
| ------------- | ------------------------------------------------------------------------------ |
| Frontend      | React 18 + Vite, Redux Toolkit, React Three Fiber, Framer Motion, Tailwind CSS |
| Backend       | Node.js, Express.js                                                            |
| Database      | MongoDB Atlas + Mongoose                                                       |
| Real-time     | Socket.io                                                                      |
| Auth          | JWT + Google OAuth + Email Verification                                        |
| Payments      | Stripe (card payments + webhooks)                                              |
| Images        | Cloudinary                                                                     |
| Email         | Nodemailer + Gmail SMTP                                                        |
| AI Chatbot    | Anthropic Claude API                                                           |
| Video Support | WebRTC signalling + Agora/Twilio (optional)                                    |
| Charts        | Recharts                                                                       |
| Deployment    | Vercel (frontend) + Render/AWS (backend) + MongoDB Atlas                       |

---

## Features

### Customer

- Browse, search, filter and paginate products
- Category navigation with dropdown
- Product detail with image gallery, features, reviews
- Shopping cart with localStorage persistence
- Stripe credit/debit card checkout
- Order tracking with live status timeline
- Wishlist
- Reviews — only for verified purchases (delivered orders)
- Profile management
- Dark mode
- AI chatbot support with live agent escalation
- Email verification on signup
- Forgot / reset password via email

### Admin

- Add, edit, delete products with Cloudinary image upload
- Manage categories
- Update order statuses
- No access to analytics or user management

### Super Admin

- Full access to everything above
- Sales analytics dashboard (revenue, orders, charts)
- User management — promote, deactivate, delete users
- Create admin accounts or promote existing users

---

## Project Structure

```
mern-ecommerce/
├── backend/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection
│   │   └── cloudinary.js          # Cloudinary + multer setup
│   ├── controllers/
│   │   ├── authController.js      # Register, login, OAuth, verify, reset
│   │   ├── productController.js   # CRUD + search + related
│   │   ├── orderController.js     # Create, track, manage orders
│   │   ├── paymentController.js   # Stripe payment intent + webhook
│   │   ├── adminController.js     # Analytics, user management
│   │   └── chatController.js      # AI chatbot (Claude API)
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT protect + RBAC roles
│   │   └── errorMiddleware.js     # Global error handler
│   ├── models/
│   │   ├── User.js                # User schema (roles, OAuth, verification)
│   │   ├── Product.js             # Product schema (images, features, slug)
│   │   └── index.js               # Order, Category, Review schemas
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── wishlistRoutes.js
│   │   ├── userRoutes.js
│   │   ├── uploadRoutes.js
│   │   ├── chatRoutes.js
│   │   └── _all.js                # Combined route definitions
│   ├── socket/
│   │   └── chatSocket.js          # Socket.io real-time support chat + WebRTC
│   ├── utils/
│   │   ├── generateToken.js       # JWT generator
│   │   └── sendEmail.js           # Nodemailer + email templates
│   ├── .env.example
│   ├── package.json
│   └── server.js                  # Express + Socket.io entry point
│
└── frontend/
    └── src/
        ├── components/
        │   ├── admin/
        │   │   └── AdminLayout.jsx        # Sidebar + admin shell
        │   ├── chatbot/
        │   │   └── AIChatbot.jsx          # AI chat widget + escalation
        │   └── common/
        │       ├── HeroSection.jsx        # 3D gaming-style hero (Three.js)
        │       ├── Navbar.jsx             # Sticky nav + categories dropdown
        │       ├── ProductCard.jsx        # Product card with cart/wishlist
        │       ├── MainLayout.jsx
        │       ├── PrivateRoute.jsx
        │       └── AdminRoute.jsx
        ├── pages/
        │   ├── auth/
        │   │   ├── LoginPage.jsx
        │   │   ├── RegisterPage.jsx
        │   │   ├── VerifyEmailPage.jsx
        │   │   ├── ForgotPasswordPage.jsx
        │   │   └── ResetPasswordPage.jsx
        │   ├── admin/
        │   │   ├── DashboardPage.jsx      # Analytics + Recharts
        │   │   ├── ProductsPage.jsx       # Product CRUD + image upload
        │   │   ├── OrdersPage.jsx
        │   │   ├── UsersPage.jsx          # Super Admin only
        │   │   └── CategoriesPage.jsx
        │   ├── HomePage.jsx               # Hero + products + floating features
        │   ├── ProductsPage.jsx           # Filter + search + pagination
        │   ├── ProductDetailPage.jsx      # Gallery + reviews + related
        │   ├── CartPage.jsx
        │   ├── CheckoutPage.jsx           # Stripe Elements
        │   ├── OrderSuccessPage.jsx
        │   ├── MyOrdersPage.jsx           # Order tracking timeline
        │   ├── WishlistPage.jsx
        │   └── ProfilePage.jsx
        ├── store/
        │   ├── index.js
        │   └── slices/
        │       ├── authSlice.js
        │       ├── cartSlice.js
        │       └── otherSlices.js         # products, orders, wishlist, ui
        ├── utils/
        │   └── api.js                     # Axios instance + interceptors
        └── styles/
            └── globals.css
```

---

## API Reference

### Auth

| Method | Endpoint                          | Access  | Description                        |
| ------ | --------------------------------- | ------- | ---------------------------------- |
| POST   | `/api/auth/register`              | Public  | Register + send verification email |
| GET    | `/api/auth/verify-email/:token`   | Public  | Verify email + auto login          |
| POST   | `/api/auth/resend-verification`   | Public  | Resend verification email          |
| POST   | `/api/auth/login`                 | Public  | Login with email + password        |
| POST   | `/api/auth/google`                | Public  | Google OAuth login                 |
| GET    | `/api/auth/me`                    | Private | Get current user                   |
| POST   | `/api/auth/forgot-password`       | Public  | Send reset email                   |
| PUT    | `/api/auth/reset-password/:token` | Public  | Reset password                     |
| PUT    | `/api/auth/change-password`       | Private | Change password                    |

### Products

| Method | Endpoint                    | Access | Description                          |
| ------ | --------------------------- | ------ | ------------------------------------ |
| GET    | `/api/products`             | Public | List with search, filter, pagination |
| GET    | `/api/products/:idOrSlug`   | Public | Single product                       |
| GET    | `/api/products/:id/related` | Public | Related products                     |
| POST   | `/api/products`             | Admin+ | Create product                       |
| PUT    | `/api/products/:id`         | Admin+ | Update product                       |
| DELETE | `/api/products/:id`         | Admin+ | Delete product                       |

### Orders

| Method | Endpoint                 | Access   | Description      |
| ------ | ------------------------ | -------- | ---------------- |
| POST   | `/api/orders`            | Customer | Place order      |
| GET    | `/api/orders/myorders`   | Customer | My order history |
| GET    | `/api/orders/:id`        | Private  | Single order     |
| GET    | `/api/orders`            | Admin+   | All orders       |
| PUT    | `/api/orders/:id/status` | Admin+   | Update status    |

### Payments

| Method | Endpoint                      | Access   | Description                  |
| ------ | ----------------------------- | -------- | ---------------------------- |
| POST   | `/api/payments/create-intent` | Customer | Create Stripe PaymentIntent  |
| POST   | `/api/payments/webhook`       | Stripe   | Payment confirmation webhook |

### Admin

| Method | Endpoint                             | Access      | Description              |
| ------ | ------------------------------------ | ----------- | ------------------------ |
| GET    | `/api/admin/analytics`               | Super Admin | Sales dashboard data     |
| GET    | `/api/admin/users`                   | Super Admin | All users                |
| POST   | `/api/admin/users/create-admin`      | Super Admin | Create or promote admin  |
| PUT    | `/api/admin/users/:id/toggle-status` | Super Admin | Activate/deactivate user |
| PUT    | `/api/admin/users/:id/role`          | Super Admin | Change user role         |
| DELETE | `/api/admin/users/:id`               | Super Admin | Delete user              |

### Other Endpoints

| Method              | Endpoint                          | Access                           |
| ------------------- | --------------------------------- | -------------------------------- |
| GET/POST/PUT/DELETE | `/api/categories`                 | Public/Admin+                    |
| GET                 | `/api/reviews/product/:productId` | Public                           |
| POST                | `/api/reviews/product/:productId` | Customer (delivered orders only) |
| DELETE              | `/api/reviews/:id`                | Owner/Super Admin                |
| GET/POST            | `/api/wishlist`                   | Customer                         |
| PUT                 | `/api/users/profile`              | Private                          |
| POST                | `/api/upload/product-images`      | Admin+                           |
| POST                | `/api/chat/ai`                    | Public                           |

---

## Environment Variables

### `backend/.env`

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/shopverse?retryWrites=true&w=majority

# JWT
JWT_SECRET=your_long_random_secret_key_minimum_32_chars
JWT_EXPIRE=7d

# Google OAuth
GOOGLE_CLIENT_ID=xxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Stripe
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx

# Email (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx
EMAIL_FROM=ShopVerse <your_gmail@gmail.com>

# Frontend URL
CLIENT_URL=http://localhost:5173

# AI Chatbot (optional)
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxxxxx
```

### `frontend/.env`

```env
VITE_GOOGLE_CLIENT_ID=xxxxxxxxxxxx.apps.googleusercontent.com
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxx
```

---

## Local Development

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB Atlas account
- Stripe account
- Cloudinary account
- Google Cloud Console project
- Gmail account with App Password

### Step 1 — Clone and install

```bash
git clone https://github.com/yourusername/mern-ecommerce.git
cd mern-ecommerce

# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### Step 2 — Configure environment variables

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your credentials

# Frontend
cp frontend/.env.example frontend/.env
# Edit frontend/.env with your credentials
```

### Step 3 — Start development servers

```bash
# From root — starts both servers simultaneously
npm run dev

# Or separately:
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

### Step 4 — Create Super Admin

1. Register a new account at http://localhost:5173/auth/register
2. Verify your email
3. Go to MongoDB Atlas → Browse Collections → `shopverse` → `users`
4. Find your user document → Edit → change `role` to `"superadmin"` → Update
5. Log in — you'll be redirected to the admin panel at `/admin`

---

## Deployment Guide

### Overview

| Service  | Platform      | Cost           |
| -------- | ------------- | -------------- |
| Frontend | Vercel        | Free           |
| Backend  | Render        | Free tier      |
| Database | MongoDB Atlas | Free tier (M0) |
| Images   | Cloudinary    | Free tier      |
| Email    | Gmail SMTP    | Free           |

---

### 1 — Deploy Database (MongoDB Atlas)

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free **M0 cluster**
3. Go to **Database Access** → Add a user with **read/write** permissions
4. Go to **Network Access** → Add IP `0.0.0.0/0` (allow all)
5. Click **Connect** → **Drivers** → copy the connection string
6. Replace `<password>` with your DB user password
7. Add `/shopverse` before the `?` — this is your database name

```
mongodb+srv://username:password@cluster.mongodb.net/shopverse?retryWrites=true&w=majority
```

---

### 2 — Deploy Backend (Render)

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → **New** → **Web Service**
3. Connect your GitHub repo
4. Configure the service:

| Setting        | Value               |
| -------------- | ------------------- |
| Name           | `shopverse-backend` |
| Root Directory | `backend`           |
| Runtime        | `Node`              |
| Build Command  | `npm install`       |
| Start Command  | `node server.js`    |
| Instance Type  | Free                |

5. Add all environment variables from `backend/.env` — click **Environment** → add each key/value
6. Set `NODE_ENV=production` and `CLIENT_URL=https://your-frontend.vercel.app`
7. Click **Create Web Service** — wait 2-3 minutes for first deploy
8. Copy your backend URL: `https://shopverse-backend.onrender.com`

---

### 3 — Deploy Frontend (Vercel)

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Configure:

| Setting          | Value           |
| ---------------- | --------------- |
| Framework Preset | `Vite`          |
| Root Directory   | `frontend`      |
| Build Command    | `npm run build` |
| Output Directory | `dist`          |

4. Add environment variables:
   - `VITE_GOOGLE_CLIENT_ID` = your Google Client ID
   - `VITE_STRIPE_PUBLISHABLE_KEY` = your Stripe publishable key

5. Click **Deploy** — wait ~1 minute
6. Copy your frontend URL: `https://shopverse.vercel.app`

---

### 4 — Connect Frontend to Backend

After both are deployed you need to tell the frontend where the backend is.

**Option A — Vite proxy (recommended for same-origin):**

Add to `frontend/.env` on Vercel:

```env
VITE_API_URL=https://shopverse-backend.onrender.com
```

Then update `frontend/src/utils/api.js`:

```js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL + '/api' || '/api',
  ...
});
```

**Option B — Update Vercel rewrites:**

Add `frontend/vercel.json`:

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://shopverse-backend.onrender.com/api/:path*"
    }
  ]
}
```

---

### 5 — Update CORS on Backend

In `backend/server.js` update the CORS config:

```js
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://shopverse.vercel.app", // your Vercel URL
    ],
    credentials: true,
  }),
);
```

Also update `CLIENT_URL` environment variable on Render to your Vercel URL.

---

### 6 — Configure Google OAuth for Production

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. **APIs & Services** → **Credentials** → your OAuth client
3. Add to **Authorized JavaScript origins**:
   ```
   https://shopverse.vercel.app
   ```
4. Add to **Authorized redirect URIs**:
   ```
   https://shopverse.vercel.app
   https://shopverse-backend.onrender.com
   ```
5. Save

---

### 7 — Configure Stripe Webhook for Production

1. Go to [dashboard.stripe.com/webhooks](https://dashboard.stripe.com/webhooks)
2. Click **Add endpoint**
3. URL: `https://shopverse-backend.onrender.com/api/payments/webhook`
4. Select event: `payment_intent.succeeded`
5. Click **Add endpoint**
6. Copy the **Signing secret** → add as `STRIPE_WEBHOOK_SECRET` on Render

---

### 8 — Final Checks

After deployment verify:

- [ ] Frontend loads at your Vercel URL
- [ ] Register a new account → verification email arrives
- [ ] Login works
- [ ] Products load from backend
- [ ] Images upload to Cloudinary
- [ ] Stripe test payment works with card `4242 4242 4242 4242`
- [ ] Admin panel accessible after setting `role: "superadmin"` in Atlas

---

### Deploy to AWS EC2 (Alternative Backend)

If you prefer AWS over Render:

```bash
# 1. Launch EC2 instance (Ubuntu 22.04, t2.micro for free tier)
# 2. SSH into instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# 3. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 4. Install PM2 (process manager)
sudo npm install -g pm2

# 5. Clone repo
git clone https://github.com/yourusername/mern-ecommerce.git
cd mern-ecommerce/backend

# 6. Install dependencies
npm install

# 7. Create .env file
nano .env
# paste your environment variables

# 8. Start with PM2
pm2 start server.js --name shopverse-backend
pm2 startup
pm2 save

# 9. Install Nginx as reverse proxy
sudo apt install nginx
sudo nano /etc/nginx/sites-available/shopverse
```

Nginx config:

```nginx
server {
    listen 80;
    server_name your-ec2-ip;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/shopverse /etc/nginx/sites-enabled
sudo nginx -t
sudo systemctl restart nginx
```

---

## Role System

| Role           | Access                                                                                    |
| -------------- | ----------------------------------------------------------------------------------------- |
| **superadmin** | Everything — analytics, user mgmt, create admins, all products/categories/orders          |
| **admin**      | Product management, category management, order status updates. No analytics, no user mgmt |
| **customer**   | Browse, cart, checkout, reviews (verified purchases only), wishlist, profile              |

---

## Features Checklist

- [x] JWT authentication + Google OAuth
- [x] Email verification on signup
- [x] Forgot / reset password via email
- [x] Role-based access (Super Admin / Admin / Customer)
- [x] 3D gaming-style animated hero (React Three Fiber)
- [x] Floating features sidebar with hover animations
- [x] Smooth page transitions (Framer Motion)
- [x] Product search (live as you type), filter, sort, pagination
- [x] Category navigation with dropdown
- [x] Shopping cart with localStorage persistence
- [x] Stripe credit/debit card checkout
- [x] Order tracking timeline (5-step progress)
- [x] Reviews — verified purchases only
- [x] Wishlist
- [x] Dark mode
- [x] AI chatbot (Claude API) with live escalation
- [x] Real-time support chat (Socket.io)
- [x] WebRTC video call support
- [x] Admin dashboard with Recharts analytics
- [x] Product CRUD with Cloudinary image upload
- [x] Category management
- [x] Order management with status updates
- [x] User management (Super Admin)
- [x] Promote/demote users by email
- [x] Delete users
- [x] Secure middleware (bcrypt, rate limiting, helmet)
- [x] Global error handling

---
