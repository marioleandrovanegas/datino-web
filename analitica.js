// Pegue aquí, entre las comillas, el token de Cloudflare Web Analytics. Vacío = no se mide nada.
const TOKEN = '6bd72a2876b7428b9f9df7d9b8f158ab';

if (TOKEN) {
  const s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN }));
  document.body.append(s);
}
