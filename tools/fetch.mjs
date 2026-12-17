// Tải nến 1 phút XAU/USD giao ngay từ Dukascopy theo từng tháng (2019–2025), ghi log lỗi để kiểm tra
import { getHistoricalRates } from 'dukascopy-node';
import fs from 'node:fs';
fs.mkdirSync('data/duka', { recursive: true });
const log = [];
const months = [];
for (let y = 2019; y <= 2025; y++) for (let m = 0; m < 12; m++) months.push([y, m]);
for (const [y, m] of months) {
  const f = `data/duka/xauusd_m1_${y}-${String(m + 1).padStart(2, '0')}.csv`;
  if (fs.existsSync(f)) continue;
  try {
    const d = await getHistoricalRates({ instrument: 'xauusd', dates: { from: new Date(Date.UTC(y, m, 1)), to: new Date(Date.UTC(y, m + 1, 1)) },
      timeframe: 'm1', priceType: 'bid', format: 'json', batchSize: 10, pauseBetweenBatchesMs: 500, retryOnEmpty: true, retryCount: 3, failAfterRetryCount: false });
    const rows = d.map(r => [r.timestamp, r.open, r.high, r.low, r.close].join(','));
    fs.writeFileSync(f, 't,o,h,l,c\n' + rows.join('\n'));
    log.push(`${y}-${m + 1}: ${d.length}`);
  } catch (e) { log.push(`${y}-${m + 1}: ERROR ${e && e.stack || e}`); }
  fs.writeFileSync('data/duka/log.txt', log.join('\n'));
}
