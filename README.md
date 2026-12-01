# BiteBox – Surplus Food Management & Marketplace System

## Project Overview
**BiteBox** is a web-based **multi-vendor surplus food management and marketplace platform** that connects customers with local food businesses—including **bakeries, restaurants, cafés, hotels, fast-food outlets, and sweet shops**—that want to sell their unsold daily surplus food at discounted prices for **self-pickup**.

The platform aims to reduce food wastage while helping local food vendors recover value from unsold food items.

> **Current Stage:** Complete Frontend Application with Customer Marketplace & Ordering, Food Partner Dashboard, and Administrator Dashboard (persisted locally via `localStorage`; backend database integration is planned next).

---

## User Roles
- **Customer:** Discovers surplus food across local vendors, searches/sorts listings, pays via simulated payment gateway, and collects via one-time pickup OTP.
- **Food Partner (Food Vendor / Food Business):** Manages their individual business profile, surplus food listings, and customer pickup OTP verification.
- **Administrator:** Oversees vendor approvals/suspensions, listing moderation, platform analytics, and registered users.

---

## Implemented Frontend Features
- **Responsive Navigation Bar:** Smooth scrolling to homepage sections, authentication modal, role-aware dashboard switcher, and Bag / Orders drawers after sign-in.
- **Hero Section:** Multi-vendor value proposition with primary actions (*Explore Surplus Food* & *Join as a Food Partner*).
- **Customer Marketplace & Ordering:** Multi-vendor surplus listings across **Bakery**, **Restaurant**, **Fast Food**, **Café**, and **Sweets** with live expiry timers, search & sorting, vendor storefront filtering, bag drawer, simulated payment gateway (UPI/Card/Net Banking), and self-pickup OTP orders.
- **Food Partner Dashboard:** Create/edit/delete surplus listings, adjust stock/expiry timers, verify customer pickup OTPs, and edit vendor business profile.
- **Administrator Dashboard:** Platform overview stats, vendor approval/suspension controls, listing moderation, and user directory.
- **How It Works, Why BiteBox? & Footer:** 4-step self-pickup flow, sustainability highlights, vendor CTA, contact details, and policy modals.

---

## Technology Stack
- **Implemented:** React.js, Vite, JavaScript, HTML5, CSS3, Lucide React Icons
- **Planned (Backend):** Python Django, MySQL, Live Payment Gateway & SMS OTP APIs

---

## Project Structure
```text
SurplusProject/
├── public/
├── src/
│   ├── assets/              # Local food & hero photography
│   ├── components/          # Reusable UI sections & modals
│   │   ├── Navbar.jsx
│   │   ├── Hero.jsx
│   │   ├── ProductCard.jsx
│   │   ├── FeaturedProducts.jsx
│   │   ├── HowItWorks.jsx
│   │   ├── WhyFreshSave.jsx
│   │   ├── FoodPartnerSection.jsx
│   │   ├── Footer.jsx
│   │   └── NoticeModal.jsx
│   ├── data/
│   │   └── products.js      # Demonstration multi-vendor sample listings
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```

---

## How to Run Locally

1. Open a terminal in the project root folder (`d:\SurplusProject`).
2. Install dependencies (only needed once):
   ```bash
   npm install
   ```
   *(If Windows PowerShell blocks `npm`, use `npm.cmd install` or run in Command Prompt.)*
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *(Or `npm.cmd run dev` in PowerShell.)*
4. Open the local URL printed in the terminal (usually `http://localhost:5173`) in your browser.

To create a production build:
```bash
npm run build
```
