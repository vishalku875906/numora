# Numora — AdSense & SEO Optimization Summary

This package is the deployment-ready version of your calculator website, rebranded to
**Numora — Free Online Tools & Calculators** and optimized for Google AdSense approval and SEO.

## ⚠️ One thing you must do before launch: set your domain
A placeholder domain is used everywhere: `https://numora.example.com`
Find & replace it with your real domain across the whole folder, e.g. on Linux/Mac:
```bash
grep -rl 'numora.example.com' . | xargs sed -i 's#numora.example.com#yourdomain.com#g'
```
Also update the support email `support@numora.example.com` (in About/Contact/Privacy/Disclaimer/Terms).

## Insert your AdSense code
Search the project for `GOOGLE ADSENSE` to find every placeholder:
- **Loader script** — in every page `<head>` (replace `ca-pub-XXXXXXXXXXXXXXXX`). You can also set
  `integrations.adsenseClient` in `js/site-config-data.js`.
- **Ad zones** — Header, In-content, Sidebar and Footer, each marked with a labeled `.adzone` div
  and an `<!-- AdSense: ... -->` comment where you paste your `<ins class="adsbygoogle">` unit.

## What was done
1. **Rebrand** CalcVerse → **Numora**, tagline → "Free Online Tools & Calculators" (incl. `js/site-config-data.js`).
2. **New pages**: About Us, Contact Us (with form), Privacy Policy (AdSense/Google/DART/GDPR/CCPA),
   Disclaimer, Terms & Conditions, and a grouped HTML **Sitemap** (`sitemap.html`).
3. **Professional homepage** (`index.html`): intro, Popular Calculators, Categories, Latest Calculators,
   FAQ, About Website — with the live search and JS grids preserved.
4. **Modern footer on every page** with: Home, About Us, Contact Us, Privacy Policy, Disclaimer,
   Terms & Conditions, Sitemap (plus categories).
5. **Every calculator page (2,894)** now has unique, 500+‑word content:
   Introduction, How to Use, Formula & Method, Worked Example, Why use, About, and 5 FAQs —
   replacing the old duplicated boilerplate. Calculator functionality (JS mount) is untouched.
6. **Schema markup** on all pages: Organization, WebSite, BreadcrumbList, FAQPage, WebApplication.
7. **SEO meta** (title, description, canonical, robots, Open Graph, Twitter) on every page.
8. **AdSense layout**: Header / In-content / Sidebar / Footer ad areas with placeholder comments.
9. **robots.txt** (private pages disallowed) and **sitemap.xml** (2,954 public URLs) regenerated.
10. **Fixes**: 0 broken internal links, no missing metadata, duplicate titles/descriptions made unique.
11. **Cleaner calculator.net-style theme** layer appended to `css/calcverse.css`
    (white cards, blue header/nav, green primary button) — non‑breaking, dark mode preserved.

## Deploy
Static site — upload the whole folder to any static host (Netlify, Vercel, GitHub Pages, Nginx, etc.).
No build step required. After setting your domain + AdSense code, submit the site to AdSense and
submit `sitemap.xml` in Google Search Console.
