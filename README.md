# EasyStockMarkets.com – static website

Plain static HTML/CSS/JS for GitHub Pages. No build step, no frameworks, no third-party libraries.

## Files

| File | Purpose |
|---|---|
| `index.html` | Home: SIP / Step-up SIP / Lumpsum calculators + How It Works guide + FAQ |
| `about.html`, `contact.html` | About Us, Contact Us |
| `privacy-policy.html`, `terms.html`, `disclaimer.html` | Legal pages |
| `404.html` | Custom 404 (uses root-absolute links so it works at any missing path) |
| `style.css` | Shared styles (light + dark themes, responsive) |
| `site.js` | Theme toggle, mobile menu, active-link highlighting, footer year |
| `calculator.js` | Calculator logic, charts, year-wise table |
| `esm-logo.svg`, `esm-logo-dark.svg` | Logo (light and dark theme versions) |
| `favicon.svg`, `favicon-32x32.png`, `favicon-192x192.png`, `favicon.ico`, `apple-touch-icon.png` | Favicon set |
| `ads.txt`, `robots.txt`, `sitemap.xml` | Must stay in the site root |
| `CNAME` | Custom domain: `www.easystockmarkets.com` – do not delete |
| `.nojekyll` | Tells GitHub Pages to serve files as-is |

## Deploy to your existing GitHub Pages repository

1. Make a backup (or a new branch) of the current repository.
2. Extract this ZIP. Copy **all** files, including the hidden `.nojekyll`, into the **root** of the repository (same level as the current `index.html`), replacing existing files.
3. Delete files from the repository that are not in this package, such as `SETUP-README.txt` and any `.htaccess` (GitHub Pages ignores `.htaccess`).
4. Commit and push to the branch that GitHub Pages publishes.
5. In the repository: **Settings → Pages**. Confirm the source branch, confirm the custom domain is `www.easystockmarkets.com`, and tick **Enforce HTTPS**.
6. Wait for the deployment to finish (Actions tab), then run the live checks below.

## Live checks after deployment

- `https://www.easystockmarkets.com/` – calculator inputs visible, all three tabs work
- All six pages open from the header and footer
- `https://www.easystockmarkets.com/ads.txt` shows exactly one line: `google.com, pub-2776748973911729, DIRECT, f08c47fec0942fa0`
- `https://www.easystockmarkets.com/sitemap.xml` and `/robots.txt` load
- `https://www.easystockmarkets.com/any-missing-page` shows the styled 404 page
- `http://` and `https://easystockmarkets.com` (without www) end up on `https://www.easystockmarkets.com/` with a single redirect
- Browser tab shows the favicon
- Submit the sitemap in Google Search Console

## Google Tag Manager (important for AdSense review)

The site loads container `GTM-TMJ7MB24`. The code cannot show what tags are inside it. In tagmanager.google.com open the container and:

1. Look through **Tags** for any advertising tags (AdSense or any third-party ad network, including Custom HTML tags that load ad scripts) and **pause or delete** them.
2. Check **Triggers** and **Variables** for anything that injects scripts.
3. Click **Submit → Publish**. Changes in a workspace do not take effect until a new version is published.
4. Confirm with **Preview** (Tag Assistant) that only your intended analytics tags fire.

## When AdSense is approved

- Add the AdSense code snippet from your AdSense account to the `<head>` of the pages that have real content (home, about, contact are suitable).
- Update `privacy-policy.html` (section 5) **before** ads go live so it describes the ad provider, cookies and user choices.
- If you serve visitors in the EEA, UK or Switzerland, a Google-certified consent management platform is required for ads.
- Do not place ads on `404.html`, or on pages with little content.

## Editing

Header and footer are repeated in every HTML page so the site works as plain static files. If you change a navigation link, change it in all seven HTML files. Calculator logic lives only in `calculator.js`.
