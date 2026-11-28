EasyStockMarkets website upgrade
================================

Files
- index.html: responsive SIP / step-up SIP / lumpsum calculator
- about.html
- contact.html
- privacy-policy.html
- terms.html
- disclaimer.html

IMPORTANT SETUP
1. Google Analytics:
   - In Google Analytics, create/select a GA4 web data stream for https://easystockmarkets.com
   - Copy its Measurement ID (format: G-XXXXXXXXXX)
   - Replace BOTH occurrences of G-XXXXXXXXXX in every HTML file with your real ID.
   - Analytics will not report data until a valid ID is installed. Check your consent/privacy obligations.

2. Currency:
   - Currency selector changes display formatting only. It does NOT convert amounts at live exchange rates.
   - The amount is interpreted in the currency selected by the visitor.

3. Ads:
   - The two original bauval.org ad placements supplied in your uploaded page have been retained and moved into clearly labelled ad slots.
   - Confirm that this network and its scripts are approved for your site and comply with your ad provider's policies.
   - For Google AdSense, replace these third-party snippets with the exact AdSense code from your AdSense account. Do not place ads where users may mistake them for calculator controls or click them accidentally.

4. Upload:
   - Upload all six HTML files into the same public website root folder.
   - Keep the filenames unchanged because the navigation links point to them.
   - Configure your hosting to serve index.html as the directory default.

5. Contact:
   - Replace hello@easystockmarkets.com in contact.html if this is not your monitored support address.

Notes
- Calculator results are estimates, not investment advice or guaranteed returns.
- The supplied original page did not include the contents of the linked policy pages. The included pages are starter copy; review and adapt them to your actual business, hosting, analytics, advertising and data practices before publishing.
