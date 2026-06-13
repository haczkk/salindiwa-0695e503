## Goal
Resolve the remaining failing SEO finding (`gsc:gsc`) by linking the Google Search Console connector so Lovable's scanner can see that GSC is connected.

## Steps
1. Call the connector picker for `google_search_console` so you can authorize the OAuth flow inline.
2. Once linked, verify `https://salindiwa.lovable.app/` ownership via META tag (add `<meta name="google-site-verification" ...>` to the root head if a new token is required — the existing `public/google15d07fd32cc27187.html` file may already satisfy verification, in which case no code change is needed).
3. Register the site in Search Console and submit `https://salindiwa.lovable.app/sitemap.xml`.
4. Trigger a fresh SEO scan to clear the finding.

## Notes
- No app code changes are expected unless META verification is required.
- The `http:index` finding is already marked fixed (home page returns 200).