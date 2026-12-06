# moniquemartin.net

Monique Martin's portfolio site, hosted free on Cloudflare Pages.

- Built with Eleventy: `npm run build`, output `_site`.
- All text and photos are edited in [Pages CMS](https://app.pagescms.org) (GitHub login). Settings: `.pages.yml`.
  - Home page: `src/_data/home.json`
  - Work (one file per project): `src/work/*.md`
  - About: `src/about.md`
  - Name, accent color, email, social links: `src/_data/site.json`
- Photos live in `src/media`. Font: Inter Tight (self-hosted in `src/static/fonts`).
- Old WordPress addresses (`/mintyfresh/`, `/bio/`, `?page_id=`) forward to the new pages.
- The old WordPress copy is in git history and on the `old-site-snapshot` branch.
