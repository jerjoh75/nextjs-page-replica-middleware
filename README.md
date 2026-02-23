# Next.js Bot Prerender Middleware (Page Replica + Vercel)

Serve prerendered HTML to search engine bots and social crawlers using
Page Replica and Vercel Edge Middleware.

This middleware improves SEO for client-rendered (SPA) Next.js
applications by serving cached HTML to bots while keeping the normal
experience for users.

------------------------------------------------------------------------

## 🚀 What This Does

When a bot (Google, Bing, Facebook, etc.) visits your site:

1.  The middleware detects the bot via User-Agent.
2.  It fetches a prerendered version from Page Replica.
3.  It returns that HTML instead of your client-rendered React app.

Normal visitors receive your standard Next.js app.

------------------------------------------------------------------------

## 📦 Installation

Create a file in the root of your Next.js project:

middleware.js

Paste the following code:

``` js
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

  if (STATIC_EXT.test(pathname)) return;

  const ua = (request.headers.get('user-agent') || '').toLowerCase();
  const isBot = BOT_AGENTS.some((bot) => ua.includes(bot));
  if (!isBot) return;

  const host = request.headers.get('host');
  if (!host) return;

  const path = pathname === '/' ? '' : pathname;

  const siteId = process.env.PAGE_REPLICA_SITE_ID;
  if (!siteId) return;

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
```

------------------------------------------------------------------------

## 🔐 Vercel Setup (Required)

This middleware requires your Page Replica Site ID.

### Step 1 --- Add Environment Variable

In your Vercel dashboard:

1.  Open your project
2.  Go to Settings
3.  Click Environment Variables
4.  Add:

Key: PAGE_REPLICA_SITE_ID\
Value: your-site-id-here\
Environment: Production (and Preview if needed)

### Step 2 --- Redeploy

After adding the variable, trigger a redeploy.

Environment variables are only available after deployment.

------------------------------------------------------------------------

## 🧪 How To Test

### Test as Googlebot

``` bash
curl -A "googlebot" -I https://yourdomain.com
```

If working correctly, you will see:

x-prerendered: page-replica

### Test as Normal User

``` bash
curl -I https://yourdomain.com
```

You should NOT see the x-prerendered header.

------------------------------------------------------------------------

## 📋 Requirements

-   Deployment on Vercel
-   Page Replica account and site ID

------------------------------------------------------------------------

## 📄 License

MIT License
