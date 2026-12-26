import {parseCSV} from '../assets/records.mjs';

const categories = new Map([['学歴','education'],['教育活動','teaching'],['受賞・奨学金','honors']]);
const period = /^(?:\d{4}(?:-(?:0[1-9]|1[0-2]))?|FY\d{4}|現在)$/;
// This export only includes explicitly approved fields. Never append source notes,
// exact dates, private rows, IDs, or the original CSV to the public repository.
export function cvFromCSV(csv) {
  const rows = parseCSV(csv);
  const required = ['区分','公開','公開開始','公開終了','掲載文（日本語）','掲載文（英語）'];
  const idx = rows.findIndex(row => required.every(k => row.includes(k)));
  if (idx < 0) throw new Error('Unexpected CV spreadsheet columns');
  const header = rows[idx];
  if (required.some(k => header.filter(h=>h===k).length!==1)) throw new Error('Ambiguous CV columns');
  const items = [];
  for (const row of rows.slice(idx+1)) {
    const get = k => String(row[header.indexOf(k)] ?? '').trim();
    if (get('公開') !== '公開') continue;
    const category = categories.get(get('区分'));
    if (!category) throw new Error('Unsupported public CV category');
    const start = get('公開開始'), end = get('公開終了');
    const ja = get('掲載文（日本語）'), en = get('掲載文（英語）');
    if (!period.test(start) || start==='現在' || (end && !period.test(end)) || !ja || !en) throw new Error('Invalid public CV fields');
    items.push({category,start,end,ja,en});
  }
  if (!items.length) throw new Error('No public CV entries; retaining saved data');
  return items.sort((a,b)=>b.start.replace('FY','').localeCompare(a.start.replace('FY','')));
}
export function cvDate(entry, lang) {
  const f = x => x === '現在' ? (lang==='ja'?'現在':'Present') :
    x.startsWith('FY') ? (lang==='ja'?x.slice(2)+'年度':'FY '+x.slice(2)) : x.replace('-', '.');
  return [f(entry.start),entry.end?f(entry.end):''].filter(Boolean).join(' – ');
}
