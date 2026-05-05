require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const Stripe = require('stripe');

const app = express();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY || '');
const PORT = process.env.PORT || 3000;
const SITE_URL = process.env.SITE_URL || `http://localhost:${PORT}`;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function clean(value = '') {
  return String(value).trim().slice(0, 500);
}

app.post('/create-checkout-session', async (req, res) => {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(500).json({ error: 'Missing STRIPE_SECRET_KEY in .env' });
    }

    const {
      fullName,
      email,
      phone,
      serviceAddress,
      town,
      binCount,
      trashDay,
      customerType,
      notes
    } = req.body;

    const bins = Math.max(1, Math.min(parseInt(binCount, 10) || 1, 20));
    const addOnBins = Math.max(0, bins - 2);
    const monthlyTotal = 5900 + addOnBins * 1000;

    const lineItems = [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Bin Jockey Monthly Service',
            description: 'Weekly bin movement to curb and back home. Includes 1–2 bins.'
          },
          recurring: { interval: 'month' },
          unit_amount: 5900
        },
        quantity: 1
      }
    ];

    if (addOnBins > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Additional Bin Monthly Add-On',
            description: '$10/month for each bin over 2.'
          },
          recurring: { interval: 'month' },
          unit_amount: 1000
        },
        quantity: addOnBins
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      customer_email: clean(email),
      line_items: lineItems,
      success_url: `${SITE_URL}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/cancel.html`,
      allow_promotion_codes: true,
      phone_number_collection: { enabled: true },
      subscription_data: {
        metadata: {
          fullName: clean(fullName),
          phone: clean(phone),
          serviceAddress: clean(serviceAddress),
          town: clean(town),
          binCount: String(bins),
          addOnBins: String(addOnBins),
          trashDay: clean(trashDay),
          customerType: clean(customerType),
          monthlyTotal: `$${(monthlyTotal / 100).toFixed(2)}`,
          notes: clean(notes)
        }
      },
      metadata: {
        fullName: clean(fullName),
        serviceAddress: clean(serviceAddress),
        town: clean(town),
        binCount: String(bins),
        trashDay: clean(trashDay),
        customerType: clean(customerType)
      }
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || 'Unable to create checkout session.' });
  }
});

app.listen(PORT, () => {
  console.log(`Bin Jockey site running on ${SITE_URL}`);
});
