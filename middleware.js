const BOT_AGENTS = [
  'googlebot', 'google-inspectiontool', 'ahrefsbot', 'ahrefssiteaudit', 'bingbot', 'slurp', 'duckduckbot',
  'baiduspider', 'yandexbot', 'sogou', 'facebookexternalhit', 'facebot',
  'twitterbot', 'rogerbot', 'linkedinbot', 'embedly', 'quora link preview',
  'showyoubot', 'outbrain', 'pinterest', 'slackbot', 'vkshare', 'w3c_validator',
  'whatsapp', 'telegrambot', 'developers.google.com',
];

const STATIC_EXT = /\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot|webp|avif|map|json|xml|txt|pdf)$/i;

export default async function middleware(request) {
  const { pathname } = new URL(request.url);

  if (STATIC_EXT.test(pathname)) {
    return;
  }

  const ua = (request.headers.get('user-agent') || '').toLowerCase();
  const isBot = BOT_AGENTS.some((bot) => ua.includes(bot));

  if (!isBot) {
    return;
  }

  const host = request.headers.get('host');
  if (!host) {
    return;
  }

  const path = pathname === '/' ? '' : pathname;

  const siteId = process.env.PAGE_REPLICA_SITE_ID;
  if (!siteId) {
    return;
  }

  const cacheUrl = `https://cache.page-replica.com/${siteId}/${host}${path}`;

  try {
    const cached = await fetch(cacheUrl, {
      headers: { 'User-Agent': 'Vercel Middleware' },
    });

    if (cached.ok) {
      const html = await cached.text();
      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Prerendered': 'page-replica',
        },
      });
    }
  } catch (e) {}

  return;
}

export const config = {
  matcher: '/((?!api|_next/static|_next/image|favicon.ico).*)',
};