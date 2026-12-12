import { readFileSync } from 'node:fs';

const strains = JSON.parse(readFileSync(new URL('../../data/cultivars.json', import.meta.url))).map(c => c.name);
const recipient = 'carl@cloud9cannavt.com';
const result = (sent, status = 200) => Response.json({sent}, {
  status, headers: {'Cache-Control':'no-store'}
});
const text = (s, max) => typeof s === 'string' && s.trim().length > 0 && s.length <= max && !/[\r\n\0]/.test(s);

export default async function inquiry(request) {
  if (request.method !== 'POST') return result(false, 405);
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return result(false, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return result(false, 415);
  const body = await request.text();
  if (body.length > 12000) return result(false, 413);
  let data;
  try { data = JSON.parse(body); } catch { return result(false, 400); }

  const buyer = data?.kind === 'wholesale';
  if ((!buyer && data?.kind !== 'general') || data.website ||
      !text(data.name,100) || !text(data.email,254) || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.email) ||
      typeof data.message !== 'string' || !data.message.trim() || data.message.length > 3000 ||
      (buyer && (!text(data.store,100) || !text(data.license,40) || !Array.isArray(data.strains) ||
        data.strains.length > strains.length || data.strains.some(s => !strains.includes(s))))) {
    return result(false, 400);
  }

  const { RESEND_API_KEY, CLOUD9_FROM } = process.env;
  if (!RESEND_API_KEY || !CLOUD9_FROM) return result(false);
  const lines = ['Contact: ' + data.name, 'Email: ' + data.email];
  if (buyer) lines.push('Store: ' + data.store, 'License: ' + data.license, 'Cultivars: ' + data.strains.join(', '));
  lines.push('', data.message);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method:'POST',
      headers:{ Authorization:'Bearer ' + RESEND_API_KEY, 'Content-Type':'application/json' },
      body: JSON.stringify({
        from: CLOUD9_FROM, to: [recipient], reply_to: data.email,
        subject: buyer ? 'Cloud 9 wholesale inquiry' : 'Cloud 9 website inquiry', text:lines.join('\n')
      }),
      signal:AbortSignal.timeout(8000)
    });
    return result(response.ok && Boolean((await response.json()).id));
  } catch {
    return result(false);
  }
}

export const config = { path:'/api/inquiry', rateLimit:{ windowSize:60, windowLimit:5, aggregateBy:['ip'] } };
