# Bin Jockey Website

A launch-ready MVP website for Bin Jockey with Stripe subscription checkout.

## Pricing built in

- $59/month includes 1–2 bins
- +$10/month for each bin above 2
- Subscription only

## Local setup

1. Install Node.js.
2. Open this folder in a terminal.
3. Run:

```bash
npm install
cp .env.example .env
```

4. Open `.env` and add your Stripe secret key:

```bash
STRIPE_SECRET_KEY=sk_test_your_key_here
SITE_URL=http://localhost:3000
PORT=3000
```

5. Start the site:

```bash
npm start
```

6. Visit:

```text
http://localhost:3000
```

## Going live

Deploy to Render, Railway, Heroku, or a similar Node.js host.
Set these environment variables in your host dashboard:

```text
STRIPE_SECRET_KEY=sk_live_your_live_key_here
SITE_URL=https://your-domain.com
PORT=3000
```

## Stripe notes

This site uses Stripe Checkout in subscription mode. It creates the $59 base monthly subscription and automatically adds $10/month per bin over 2 based on the customer's form entry.

## Operational note

Customer route details are saved into Stripe metadata on the Checkout Session and subscription. After each new signup, you can review customer details in Stripe until you connect a CRM, Google Sheet, Airtable, or admin dashboard.
