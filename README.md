# VAULTLINE — E-Commerce Store (Demo)

A premium full-stack e-commerce store built for the **CodeAlpha Full Stack Development Internship**.

> All products and prices (₹) in this project are **demo data** for learning purposes. No real payment is taken.

## Overview

VAULTLINE is a dark, gold-accented streetwear store. Visitors can browse, search and filter products, view product details, manage a cart, register/login, place a demo order and see their order history. The backend calculates order totals on the server and decreases stock when an order is placed.

## Features

- Product grid with 8 seeded demo streetwear products (gradient visuals, no external images)
- Live search and category filter
- Product detail modal
- Cart drawer with quantity + / − controls (cart saved in `localStorage`)
- Register / login with securely hashed passwords (Node `crypto` scrypt + per-user salt, never plaintext)
- Session token (crypto-random) sent as a Bearer token, stored in `localStorage`
- Checkout with server-side total calculation and stock decrease
- Order confirmation screen and "My Orders" history
- Responsive premium dark + gold UI in a single HTML file

## Tech Stack

- **Backend:** Node.js + Express.js
- **Database:** JSON file (`data/db.json`), created and seeded automatically on first run
- **Frontend:** HTML, CSS, vanilla JavaScript (served by the same Express server from `public/index.html`)
- **Auth:** scrypt password hashing + Bearer session tokens

## How to Run

```bash
npm install
npm start
```

Then open **http://localhost:3001** in your browser.

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/products?search=&category=` | No | List products with optional search + category filter |
| GET | `/api/products/:id` | No | Single product details |
| POST | `/api/auth/register` | No | Register (`name`, `email`, `password`) |
| POST | `/api/auth/login` | No | Login (`email`, `password`) |
| GET | `/api/auth/me` | Yes | Current logged-in user |
| POST | `/api/orders` | Yes | Place order (`items: [{productId, quantity}]`), server calculates total |
| GET | `/api/orders` | Yes | Logged-in user's own orders |

Auth header format: `Authorization: Bearer <token>`

## Project Structure

```
CodeAlpha_EcommerceStore/
├── server.js          # Express API + static file server
├── package.json
├── public/
│   └── index.html     # Complete frontend (inline CSS/JS)
└── data/
    └── db.json        # Auto-created + seeded on first run (gitignored)
```

## Author

**Mohan Rathod**
CodeAlpha Full Stack Development Internship
Student ID: CA/DF1/462526
