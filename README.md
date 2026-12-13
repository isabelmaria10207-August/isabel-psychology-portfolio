# Isabel Maria Philip — Psychology Portfolio

Personal resume website of **Isabel Maria Philip**, B.Sc. Psychology student at Christ University, Bengaluru.

Built with pure HTML5, CSS3 and vanilla JavaScript. No frameworks, no build step, no backend.

## Structure

```
isabel-psychology-portfolio/
├── index.html      Page markup and content
├── style.css       All styles and responsive layouts
├── script.js       Navigation, smooth scrolling, reveals and hero effects
├── README.md
├── assets/
│   ├── profile.jpg Profile photograph
│   └── favicon.png Site icon
└── resume.pdf      Resume used by the View / Download Resume buttons
```

## Run locally

Open `index.html` in any modern browser.

## Deploy on GitHub Pages

1. Create a public repository on GitHub and upload all files from this folder (keep the structure as is, with `index.html` at the repository root).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

## Updating content

- Replace `assets/profile.jpg` to change the photograph (portrait orientation, about 4:5, works best).
- Replace `resume.pdf` to update the resume.
- Text content lives in `index.html`; colours and fonts are defined as CSS variables at the top of `style.css`.

## Notes

- Fonts load from Google Fonts and smooth scrolling uses the Lenis library from a public CDN; the site still works fully if either is unavailable.
- All paths are relative, so the site works from any GitHub Pages sub-path.
