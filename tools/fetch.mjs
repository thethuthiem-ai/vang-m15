// Tải nến vàng 15 phút thật: Dukascopy XAU/USD (giá giao ngay)
import { getHistoricalRates } from 'dukascopy-node';
import fs from 'node:fs';
fs.mkdirSync('data', { recursive: true });
const to = new Date();
const from = new Date('2023-06-01T00:00:00Z');
let rows = [];
for (let y = from.getUTCFullYear(); y <= to.getUTCFullYear(); y++) {
  const a = new Date(Math.max(from, Date.UTC(y, 0, 1))), b = new Date(Math.min(to, Date.UTC(y + 1, 0, 1)));
  if (a >= b) continue;
  for (let k = 0; k < 3; k++) {
    try {
      const d = await getHistoricalRates({ instrument: 'xauusd', dates: { from: a, to: b }, timeframe: 'm15', priceType: 'bid', format: 'array', batchSize: 8, pauseBetweenBatchesMs: 800, retryOnEmpty: true, retryCount: 3 });
      rows = rows.concat(d); console.log('dukascopy', y, d.length); break;
    } catch (e) { console.log('retry', y, e.message); }
  }
}
fs.writeFileSync('data/xauusd_dukascopy_m15.csv', 't,o,h,l,c\n' + rows.map(r => r.slice(0, 5).join(',')).join('\n'));
console.log('dukascopy total', rows.length);
