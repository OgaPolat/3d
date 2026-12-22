# Portfolio analytics setup

This portfolio uses Umami for privacy-conscious, cookie-free website analytics. The tracker is intentionally disabled until the public website ID and script URL are configured.

## 1. Create the analytics website

1. Create an account at https://cloud.umami.is (or deploy your own Umami instance).
2. Add a website named **Atelier Portfolio**.
3. Set the website domain to `ogapolat.github.io`.
4. Copy the tracking script URL and Website ID from the website's **Tracking code** section.

Umami's official setup guide: https://docs.umami.is/docs/collect-data

## 2. Add GitHub Actions variables

In this GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and add:

- `VITE_UMAMI_SCRIPT_URL`: the script URL shown by Umami (for example, `https://cloud.umami.is/script.js`).
- `VITE_UMAMI_WEBSITE_ID`: the website ID shown by Umami.

These are public tracking configuration values, not API secrets. Do not put an Umami API key or account password in the frontend or repository.

The existing GitHub Pages workflow builds the Vite site. Vite exposes variables prefixed with `VITE_` to the browser at build time. Add the two variables to the workflow build environment if the workflow does not already pass repository Actions variables into the build.

For local testing, copy `.env.example` to `.env.local` and fill in the same two values. Never commit real environment files.

## 3. Verify collection

After deployment, visit https://ogapolat.github.io/ and open the Umami website dashboard. A pageview should appear shortly. Test entering the gallery and opening a photograph; the custom events `gallery_enter` and `artwork_open` should appear in Events.

## What is measured

- Pageviews, visitors/sessions, referrers and traffic sources
- Approximate country/region/city, browser, operating system and device
- Custom events: gallery entry, artwork opens and exhibition-room changes

Visitor location is approximate. Cookie-free analytics uses an anonymous, rotating session identifier; it cannot reliably identify a person across different browsers/devices or guarantee that one human always equals one visitor. Do not use it to identify individual people.

## Private dashboard

View the reports by signing in at https://cloud.umami.is. Do not embed a public share URL for private analytics. This is a static GitHub Pages site, so credentials and private API keys cannot safely live in its frontend. If a custom in-site private dashboard is wanted later, it needs a trusted server-side API/proxy and authentication.

## Privacy

Umami documents that its standard tracker does not use cookies or automatically collect personal data. It does process visitor IP information transiently to calculate approximate location and anonymous sessions. Review the provider's current privacy terms and your own privacy notice before production use.
