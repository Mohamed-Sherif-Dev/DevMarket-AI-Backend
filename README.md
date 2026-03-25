# DevMarket API 🛒

> Production-Ready REST API for Digital Products Marketplace

A full-featured backend API built with Node.js, Express, TypeScript, and MongoDB. Includes JWT authentication, file uploads, Stripe payments, Redis caching, rate limiting, and Swagger documentation.

![Node.js](https://img.shields.io/badge/Node.js-18-green?style=for-the-badge&logo=node.js)
![Express](https://img.shields.io/badge/Express-4-black?style=for-the-badge&logo=express)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?style=for-the-badge&logo=mongodb)
![Redis](https://img.shields.io/badge/Redis-Cache-red?style=for-the-badge&logo=redis)
![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe)

---

## ✨ Features

### 🔐 Authentication System
- Register / Login / Logout
- JWT Access Token (15min) + Refresh Token (7d)
- Email verification with token
- Forgot password + Reset password via email
- Change password
- Role-based access control (USER / SELLER / ADMIN)

### 📦 Products
- Full CRUD operations
- Image upload to Cloudinary
- Digital file upload (ZIP, PDF, etc.)
- Search with MongoDB text index
- Filter by category, price range
- Sort by newest, price, popularity
- Pagination
- Redis caching (5 min TTL)

### 💳 Payments
- Stripe Checkout integration
- Webhook for payment confirmation
- Auto-update order status on payment
- Download links after purchase
- Order history

### 📧 Email Notifications
- Welcome + verification email
- Password reset email
- Order confirmation email
- HTML email templates

### ⚡ Performance & Security
- Redis caching for products
- Rate limiting (100 req/15min global, 10 req/15min auth)
- Helmet.js security headers
- CORS configuration
- Input validation with Zod
- File size limits

### 📚 API Documentation
- Full Swagger UI documentation
- All endpoints documented
- Request/response schemas
- Authentication support in docs

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18 |
| Framework | Express.js |
| Language | TypeScript |
| Database | MongoDB (Atlas) |
| ODM | Mongoose |
| Auth | JWT + bcryptjs |
| Cache | Redis (Upstash) |
| Files | Cloudinary |
| Email | Nodemailer + Gmail |
| Payments | Stripe |
| Validation | Zod |
| Security | Helmet + Rate Limit |
| Docs | Swagger UI |
| Deploy | Railway |

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/YOUR-USERNAME/devmarket-api.git
cd devmarket-api








# MongoDB
MONGODB_URI="mongodb+srv://..."

# JWT
JWT_ACCESS_SECRET="your-secret"
JWT_REFRESH_SECRET="your-secret"
JWT_ACCESS_EXPIRES="15m"
JWT_REFRESH_EXPIRES="7d"

# Email
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your@gmail.com"
SMTP_PASS="your-app-password"
FROM_EMAIL="DevMarket <your@gmail.com>"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Cloudinary
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."

# Redis
REDIS_URL="redis://..."

# App
PORT=5000
NODE_ENV=development
CLIENT_URL="http://localhost:3000"








src/
├── config/
│   ├── db.ts           # MongoDB connection
│   ├── redis.ts        # Redis connection
│   ├── cloudinary.ts   # Cloudinary config
│   ├── multer.ts       # File upload config
│   └── swagger.ts      # Swagger docs
├── controllers/
│   ├── auth.controller.ts
│   ├── product.controller.ts
│   ├── order.controller.ts
│   └── review.controller.ts
├── middlewares/
│   ├── auth.middleware.ts      # JWT protect + authorize
│   ├── validate.middleware.ts  # Zod validation
│   └── rateLimit.middleware.ts # Rate limiting
├── models/
│   ├── User.ts
│   ├── Product.ts
│   ├── Order.ts
│   └── Review.ts
├── routes/
│   ├── auth.routes.ts
│   ├── user.routes.ts
│   ├── product.routes.ts
│   ├── order.routes.ts
│   └── review.routes.ts
├── utils/
│   ├── jwt.ts          # Token generation
│   ├── email.ts        # Email templates
│   └── response.ts     # Response helpers
├── validators/
│   ├── auth.validator.ts
│   └── product.validator.ts
└── index.ts            # App entry point
