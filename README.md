# BiteGo — food delivery app

Full-stack food delivery demo (Swiggy / Zomato style) built with **Next.js 15**, **TypeScript**, and **Tailwind CSS**.

## What you get

- Customer app: restaurants, cuisine filters, search, menus, cart (one restaurant at a time), coupons, checkout, order tracking, reorder
- Restaurant partner kitchen: accept → prepare → ready
- Rider app: pick up ready orders and mark on the way / delivered
- Admin overview: users, orders, GMV
- Shared server-side order store (`data/db.json`) so all roles see the same live tickets

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

Password for all seeded users: `demo123`

| Role | Email |
| --- | --- |
| Customer | customer@bitego.com |
| Kitchen (Hyderabad House) | restaurant@bitego.com |
| Kitchen (Pizza Piazza) | pizza@bitego.com |
| Rider | rider@bitego.com |
| Admin | admin@bitego.com |

Coupons: `WELCOME50`, `BITEGO100`, `FEAST30`.

## Try a full order

1. Log in as the customer, add items, checkout.
2. In another tab, log in as the restaurant and move the order to **ready**.
3. In a third tab, log in as the rider, accept pickup, then deliver.
4. Watch the customer order page timeline update (polls every 4 seconds).
