import { env } from '../config/environment';

(async () => {
  const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${env.GEMINI_API_KEY}`;
  console.log('Fetching:', listUrl.replace(env.GEMINI_API_KEY || '', 'HIDDEN_KEY'));
  const r = await fetch(listUrl);
  if (r.ok) {
    const j: any = await r.json();
    const models = Array.isArray(j?.models) ? j.models : [];
    console.log('Available models:');
    models.forEach((m: any) => console.log(' - ' + m.name));
  } else {
    console.error('Failed to list models:', r.status, await r.text());
  }
})();
