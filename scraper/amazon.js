import cheerio from 'cheerio';
import axios from 'axios';

const url = 'https://www.amazon.in/dp/B0FCMLCX46/?_encoding=UTF8&ref_=cct_cg_Budget_2b1&pf_rd_p=aabcf099-309a-4752-b2c6-441330dc168b&pf_rd_r=92VY0Z7M98TF1VK3QTTW&th=1'

function extractAsinFromUrl(url) {
  const m = url.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
  return m ? m[1] : null;
}


async function fetchHtml(url) {
  const { data } = await axios.get(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'en-IN,en;q=0.9'
    },
    timeout: 20000
  });
  return data;
}


export async function scrapeAmazon(url) {
  const html = await fetchHtml(url);
  const $ = cheerio.load(html);

  const title = ($('#productTitle').text() || '').trim() || ($('#title').text() || '').trim();

  // Multiple fallbacks for price
  let priceText = $('#priceblock_ourprice').text().trim()
    || $('#priceblock_dealprice').text().trim()
    || $('span.a-price span.a-offscreen').first().text().trim()
    || $('span.a-price-whole').first().text().trim();

  const price = priceText ? parseInt(priceText.replace(/[^\d]/g, ''), 10) : null;

  const asin = extractAsinFromUrl(url) || $('#ASIN').attr('value') || url;

  return {
    productId: asin,
    platform: 'amazon',
    title: title || 'Unknown',
    price,
    currency: 'INR',
    url,
    rawHtml: html
  };
}