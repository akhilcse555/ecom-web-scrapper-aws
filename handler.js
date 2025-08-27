// handler.js
import { scrapeAmazon } from './scrape/amazon.js';
import { putPrice } from './db/dynamo.js';
import dayjs from 'dayjs';

const TABLE = process.env.TABLE_NAME || 'ProductPrices';

export const handler = async (event) => {
  try {
    // Lambda may receive direct body or event input; handle both
    const body = typeof event.body === 'string' ? JSON.parse(event.body) : (event.body || event);
    const urls = body.urls || (body.url ? [body.url] : []);
    if (!urls || urls.length === 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'url(s) required in body -> { "url": "..."} or {"urls":["..."]}' })
      };
    }

    const results = [];

    for (const url of urls) {
      try {
        // Basic validation for amazon url
        if (!/amazon\./i.test(url)) {
          results.push({ url, ok: false, reason: 'only amazon URLs supported' });
          continue;
        }

        const data = await scrapeAmazon(url);
        if (!data || data.price == null) {
          results.push({ url, ok: false, reason: 'price not found' });
          continue;
        }

        const item = {
          productId: data.productId,
          fetchedAt: dayjs().toISOString(),
          title: data.title,
          platform: data.platform,
          price: data.price,
          url: data.url,
          currency: data.currency
        };

        await putPrice(TABLE, item);

        results.push({ url, ok: true, item });
      } catch (innerErr) {
        results.push({ url, ok: false, reason: innerErr.message });
      }
    }

    return { statusCode: 200, body: JSON.stringify({ ok: true, results }) };
  } catch (err) {
    console.error('Lambda error', err);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
