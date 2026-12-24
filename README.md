# MAMBA · Riga

A three-language proposal for a children's party venue. This is a private concept build with no external backend or analytics. The site defaults to Latvian. Direct language URLs are /?lang=ru and /?lang=en.

## Development

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. Use `npm run build` to create the production files in dist. For a local production preview, run `npm run preview -- --host 127.0.0.1 --port 4173`.

## Vercel

Use the project root (where package.json lives) and the Vite preset. The build is `npm run build`, output is `dist`. No keys or environment variables are needed. The proposal is marked noindex in index.html and vercel.json. This does not restrict access to the URL. No deployment has been performed. For rollback, promote a previous working deployment.

## Before launch

- Check prices, contact details, real photos and service terms with the studio. The wording is in src/content.js. The rate table, recipient email and phone are in src/booking.js. Social links and the map search are in src/main.jsx.
- [PlayRoom](https://playroom.lv/lv/place/mamba/) provided the room descriptions, location and social profiles. The directory has different prices from [Mamba’s posts, reproduced by FindGlocal](https://www.findglocal.com/LV/Riga/696229397225323/B%C4%93rnu-ball%C4%AB%C5%A1u-istaba-Mamba). The demo uses the April 29, 2026 three-hour prices of €140 Mon–Thu and €170 Fri–Sun. Weekday start options are suggested in half-hour intervals within the published 17.00–21.00 window. Confirm the options, holidays and same-day policy with the venue. Requests start from tomorrow in Riga.
- The booking UI opens an email draft to rigamamba@gmail.com. The visitor still needs to send it. They may also copy the text or call. No data is submitted automatically. Availability is not synchronized with an external calendar. The price excludes a party host.
- The wordmark, AI-generated illustrated mascot and room illustrations are concept assets. The two Three.js scenes in src/party.js and src/model.js are procedural. The model is illustrative, not a measured floor plan. The studio photos link leads to their Instagram profile. Social networks may require sign-in.
- The body font is Nunito, with Lilita One and Dela Gothic One for headings. Scripts in scripts/ generate the brand outline and extra Latvian letters. License files are under public/licenses.

## Verification

Run `npm test` for pricing and date logic. With local Playwright Chromium and WebKit installed and preview running on port 4173, use `npm run journeys` for browser flows and `node tests/presentation.js` for keyboard checks and captures. The audit folder is local evidence and is excluded from the deployable archive.

The automated viewport pass checked /, /?lang=en and /?lang=ru at 320×740, 390×844, 768×1024, 1024×768, 1280×800, 1440×900 and 1920×1080. Browser emulation does not cover physical devices. Automated accessibility checks cover the Latvian landing page and the request dialog in desktop Chromium. External app handoff, receipt of email, and a hosted Vercel deployment were not tested.
