import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';
import 'dotenv/config';

console.log('ENV CHECK:', {
  SHOPIFY_DOMAIN: process.env.SHOPIFY_DOMAIN,
  SHOPIFY_STOREFRONT_TOKEN: process.env.SHOPIFY_STOREFRONT_TOKEN,
  PORT: process.env.PORT,
});

const app = express();
const PORT = process.env.PORT || 3001;
app.use(
  cors({
    origin: 'http://localhost:5173',
  }),
);
app.use(express.json());

app.listen(PORT, () => {
  console.log(`Server läuft auf http://localhost:${PORT}`);
});
app.post('/api/shopify', async (req, res) => {
  console.log('INCOMING BODY:', req.body);

  if (!req.body?.query) {
    return res.status(400).json({ error: 'Missing GraphQL query' });
  }

  try {
    const response = await fetch(`https://${process.env.SHOPIFY_DOMAIN}/api/2024-10/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': process.env.SHOPIFY_STOREFRONT_TOKEN,
      },
      body: JSON.stringify(req.body),
    });

    const text = await response.text();
    console.log('SHOPIFY RAW RESPONSE:', text);

    const data = JSON.parse(text);
    res.json(data);
  } catch (err) {
    console.error('SERVER ERROR:', err);
    res.status(500).json({ error: err.message });
  }
});
