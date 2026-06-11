CalcSuite - 2895+ Free Online Tools & Calculators
====================================================

A single, fully static, 100% offline website with 2895+ working tools across 46 categories,
full SEO, PWA/offline support, an admin control panel, and user login/signup.

--------------------------------------------------
WHAT'S INSIDE
--------------------------------------------------
- 2895+ tools / calculators in 46 categories, including:
  * Finance, Math, Health, Date & Time, Science, Everyday (original hand-built calculators)
  * 2380+ Unit Converters (Length, Weight & Mass, Area, Volume, Temperature, Speed, Time,
    Digital Storage, Pressure, Energy, Power, Data Rate, Angle, Fuel, Currency and more -
    every pairwise direction, e.g. km -> miles, kg -> lb, etc.)
  * Text Tools (case convert, word/char count, reverse, slugify, encode/decode...)
  * Generators (passwords, UUIDs, Lorem Ipsum, QR data, random numbers...)
  * Color Tools (HEX/RGB/HSL convert, shades, contrast...)
  * Web & Developer Tools (JSON/Base64/URL encode, hash, timestamps, regex...)
  * SEO Tools
  * Image Tools (resize, compress, convert PNG/JPG/WebP, rotate, grayscale - run in-browser)
  * PDF Tools (text-to-PDF, images-to-PDF, JPG/PNG-to-PDF - built in-browser)
- Each tool page includes ~40 SEO options and 40 site-wide feature highlights, FAQs,
  related tools, breadcrumbs, and JSON-LD structured data.

--------------------------------------------------
SITE FEATURES
--------------------------------------------------
- Fully responsive, mobile-first, fast (static HTML + small vanilla JS, no frameworks).
- PWA: installable, works offline via service worker (sw.js, cache calcsuite-v4).
- Dark mode, currency selector, charts, CSV/Excel + PDF/print export, shareable links.
- SEO: per-page <title>/meta description/keywords, Open Graph, canonical, JSON-LD,
  sitemap.xml, robots.txt, category hub pages and a homepage hub.
- Category pages (category-*.html) list every tool in that category.

--------------------------------------------------
ACCOUNTS (USER) - login.html / signup.html / account.html
--------------------------------------------------
- Users can sign up, log in, and manage favorites/history from their account page.
- The header shows Login/Sign up, or the account name + Logout when signed in.

--------------------------------------------------
ADMIN CONTROL PANEL - admin.html
--------------------------------------------------
- Default admin password: admin123  (change it under the Settings tab)
- Tabs:
  * Tools    - search any tool and enable/disable it (disabled tools are hidden site-wide
               and blocked on their own page). Enable-all / disable-filtered bulk actions.
  * Pages & Policies - edit the content of Privacy, Terms, Disclaimer, Cookie Policy,
               Contact and About pages; changes apply live across the site.
  * Settings - brand name, tagline, default currency; change admin password; reset all.
  * Users    - view registered users and remove them.

--------------------------------------------------
IMPORTANT: HOW ACCOUNTS & ADMIN PERSIST (please read)
--------------------------------------------------
This is a 100% static website (no server / no database). To keep it fully offline and
hostable anywhere (just open index.html or upload the folder), the admin panel and user
login/signup are implemented CLIENT-SIDE using your browser's localStorage:
  - Accounts, the signed-in session, admin changes (disabled tools, edited policies,
    settings) are saved in the browser on that device only.
  - They are NOT shared between visitors or devices, and clearing browser data resets them.
This is perfect for a demo, a personal install, or a single-admin device. For real
multi-user accounts and centralized control that everyone sees, the same UI can be wired
to a small backend (e.g. Node/Express + a database, or Firebase/Supabase) - the front-end
is already built for it.

--------------------------------------------------
HOW TO RUN
--------------------------------------------------
1. Unzip the archive.
2. Open index.html in any modern browser (works offline), OR
3. Serve the folder with any static host (Netlify, Vercel, GitHub Pages, Nginx, Apache,
   or `npx serve`). For full PWA/service-worker behavior, serve over http(s).

--------------------------------------------------
PROJECT STRUCTURE
--------------------------------------------------
  index.html ................ homepage hub (category previews)
  about / contact / privacy / terms / disclaimer / cookies .html
  login / signup / account / admin .html
  category-*.html ........... one hub page per category (46)
  <tool>.html ............... one page per tool (2895+)
  sitemap.xml, robots.txt, manifest.webmanifest, sw.js, favicon.svg
  css/  styles.css, site.css
  js/   core.js, calculators-*.js, tools-300.js, tools-mega.js, tools-families.js,
        tools-web.js, tools-interactive.js, tools-build.js, app-extra.js, seo-data*.js,
        page.js
  build-site.js ............. regenerates all HTML (run: node build-site.js)

--------------------------------------------------
NOTES
--------------------------------------------------
- All calculations run locally in your browser; nothing is uploaded.
- Currency conversions use built-in manual rates (offline); update them for live rates.
- Results are estimates for educational use - verify important figures independently.


==========================================================
UPDATE 2 - More features added
==========================================================

- Live AdSense + cookie consent: a consent bar appears on first visit.
  On Accept, if you have set your AdSense Publisher ID in Admin > Ads,
  Google Auto Ads script is injected automatically. On Decline, no ads load.

- Admin user management: Admin > Users now lets you make a user an admin,
  ban/unban, and remove. Works with local accounts and (when Firebase is on)
  with real cloud users.

- Review moderation: new Admin > Reviews tab lists all submitted reviews
  (local or Firebase) and lets you delete any of them.

- Blog CMS: Admin can publish/delete posts directly on blog.html.
  With Firebase enabled, posts are stored in Firestore and shown to everyone.

- Contact form: contact.html has a working form. Submissions go to Firestore
  (collection 'contact') when Firebase is on, otherwise saved locally.

- Account upgrades: account.html now has Notifications, editable Profile name,
  'Send password reset email' (Firebase), Collections (create/delete + add a
  tool), plus the existing favorites / recent / saved stats.

- Compare page (compare.html) and live currency/crypto ticker remain available.

NOTE: AdSense actually serving ads, Firestore reads/writes, and password reset
emails require (a) deploying on a real https domain and (b) pasting your
Firebase config into js/firebase-config.js. See FIREBASE-SETUP.md.


==========================================================
UPDATE 3 - More features added
==========================================================

- Result charts: every tool now draws a live bar chart of its numeric
  results right under the calculator, updating as you type.

- Install as an app (PWA): an 'Install' button appears in the header when
  your browser supports it (Chrome/Edge/Android). Plus a branded offline.html
  page now shows when you are offline plus links to cached calculators.

- Auto-translate (best-effort): pick a language from the top-right selector and
  the page content is translated on the fly via a free translation API
  (MyMemory), with results cached locally. Needs internet; falls back silently
  if the API is unavailable. The 9 UI languages were already supported.

Already built-in from earlier (verified): per-page SEO structured data
(JSON-LD WebApplication + Breadcrumb + FAQ), export toolbar
(Print/PDF/Excel/CSV/JSON/XML/Copy/Save), and an Embed iframe generator
(?embed=1 mode) on every tool page.

NOTE: Auto-translate quality/limits depend on the free MyMemory API. For
production-grade translation, plug in Google Cloud Translate or DeepL.


==========================================================
UPDATE 4 - Admin panel: every manager now fully working
==========================================================

Open admin.html, log in (default password admin123). Every tab now does real
work in the browser (and syncs to Firebase where applicable):

- SEO Manager: edit brand/tagline live + per-page meta OVERRIDES (title,
  description, keywords) for any page. Overrides are applied automatically on
  every visit. Quick links to sitemap.xml and robots.txt.
- Blog / CMS Manager: enable/disable module, list + delete posts, manage
  categories, set default author. Full post editor lives on blog.html.
- AI Manager: enable the assistant, store LLM provider/base/key/model, and a
  WORKING offline content generator (article + FAQ from any topic) that you can
  save straight to the blog.
- Revenue Manager: edit premium price + currency, create/delete plans and
  coupon codes, and mark any calculator as premium (searchable).
- Ad Manager: AdSense ID, toggle ad slots on/off site-wide, and add
  affiliate/sponsored blocks that render live inside the ad slots.
- Translation Manager: set default language, toggle auto-translate, choose
  provider (MyMemory free / Google / DeepL), store key, clear translation cache.
- API Manager: set API base, GENERATE + revoke + copy API keys, manage
  webhooks, view the endpoint list and docs.html.
- Security Manager: maintenance mode, announcement banner, require-2FA toggle,
  minimum password length, session timeout, and a live AUDIT LOG of admin
  actions (with clear).
- Dashboard / Calculators / Pages & Policies / Users / Reviews / Settings:
  already live (stats, enable/disable tools, edit policy pages, manage users
  and reviews, brand/password/reset).

HONEST LIMITS (these specific pieces need a server/3rd-party and cannot run
from a static ZIP): charging real money (Stripe/Razorpay), live LLM text
generation, serving live REST/GraphQL endpoints, auto-generating 100k+
programmatic pages, and server-side 2FA/encryption/rate-limiting. The admin
UI to configure all of these is in place and stores your settings; deploy the
backend (see ARCHITECTURE.md) to make them live.
