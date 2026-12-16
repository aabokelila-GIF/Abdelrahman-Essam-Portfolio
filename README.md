# Abdelrahman Essam - Portfolio

Neon dark portfolio for a Unity game developer. Plain HTML, CSS and JavaScript, no build step.

## Structure

```
index.html              page layout
assets/css/style.css    styles
assets/js/main.js       loads content and renders projects, about, contact
assets/js/game.js       the "Neon Dodge" mini-game in the hero
content/projects.json   projects (edited from Pages CMS)
content/site.json       name, about, skills, experience, links (edited from Pages CMS)
uploads/                photo, CV and any images uploaded from the dashboard
.pages.yml              Pages CMS dashboard configuration
_headers                tells Cloudflare not to cache the content files
```

## Run locally

The page loads its content with `fetch`, so opening `index.html` by double-click won't show projects.
Run a tiny server in the folder instead:

```
npx serve .
```

or use the "Live Server" extension in VS Code.

## Deploy

1. Create a new GitHub repository and upload all these files (including `.pages.yml` and `_headers`).
2. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git > pick the repo.
   - Framework preset: None
   - Build command: (leave empty)
   - Build output directory: `/`
3. Every push to `main` redeploys the site automatically.

## Edit content (dashboard)

1. Go to https://app.pagescms.org and sign in with GitHub.
2. Open this repository.
3. Live site
4. Edit "Projects" or "Profile, About and Contact" and save. Cloudflare redeploys within about a minute..

Categories are 3D, 2D, VR and AR. A filter only appears when at least one project uses it.
Videos are YouTube links; thumbnails come from YouTube automatically unless you upload one.
