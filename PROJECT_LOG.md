# Terre de Mistral — Project Log

## 2026-06-30 — Navigation & navbar consistency pass (`cursor-nav-polish`)

**Branch:** `cursor-nav-polish` (local only — not pushed)

### Goals
- Unified global navigation labels and order across all public pages
- Fixed navbar color bug (active links staying white on scrolled/light navbar)
- Consistent mobile menu, footers, focus states, and honest reservation/admin copy

### Navigation standard (desktop + mobile)
1. Accueil → `index.html`
2. Le Domaine → `le-domaine-viticole.html`
3. Restaurant → `restaurant.html`
4. Bar à Tapas → `bar-a-tapas.html`
5. Œnotourisme → `oenotourisme.html`
6. Événements → `evenements.html`
7. Le Moulin → `le-moulin.html`
8. Réserver → `contact-reservation.html` (desktop CTA button + mobile link)

### CSS fixes
- Scoped hero-mode selectors with `nav.hero-mode:not(.scrolled)` for transparent navbar
- Added `nav.scrolled` overrides so active/hover links use magenta on light navbar
- Fixed broken comma selectors (e.g. `nav.hero-mode .nav-links a:hover,.nav-links a.active`)
- Added `:focus-visible` outlines for keyboard navigation
- `nav-reserve` readable in hero, scrolled, active, and hover states

### Other changes
- Homepage logo `href` → `index.html` (was `#`)
- Per-page `.active` class on correct nav item
- Footer links standardized; public admin links removed
- Reservation confirmation copy clarifies frontend demo (no backend persistence)
- Admin login subtitle clarifies prototype/dashboard foundation
- Œnotourisme breadcrumb label aligned with nav (`Œnotourisme`)

### Files changed
- `index.html`
- `le-domaine-viticole.html`
- `restaurant.html`
- `bar-a-tapas.html`
- `oenotourisme.html`
- `evenements.html`
- `le-moulin.html`
- `contact-reservation.html`
- `mentions-legales.html`
- `politique-confidentialite.html`
- `admin/index.html`
- `PROJECT_LOG.md` (this file)

### Pending user approval
- Git push to GitHub
- Vercel deployment

---

## 2026-06-30 — Mobile overflow QA + Chai Mistral image fix

**Branch:** `cursor-nav-polish` (local only)

### 1. Chai Mistral image (`bar-a-tapas.html`)
- Broken CDN URL (`666c4c951854082a0a4594e0_4-2.avif`, AccessDenied) replaced
- Image saved locally: `assets/images/bar-a-tapas/chai-mistral.avif` (~84 KB)
- Alt text: `Le Chai Mistral — club de dégustation Terre de Mistral`

### 2. Mobile horizontal scroll fixes (all 10 public pages)
Root causes addressed:
- **Reveal animations**: `.reveal-left` / `.reveal-right` used `translateX(±36px)` off-screen before `.active`; switched to `translateY(24px)` below 768px
- **Slide-out mobile menu** (`contact-reservation`, legal pages): `transform: translateX(100%)` on full-viewport `.mobile-nav` pushed document width; replaced with `clip-path` + `visibility` (no layout overflow)
- **Tickers**: strengthened clipping with `contain: paint` and `isolation: isolate` on `.ticker` / `.ticker-wrap`
- **Global guard**: `html, body { width/max-width: 100%; overflow-x: hidden }`, media max-width rules, grid collapse at 768px, `overflow-wrap` on text

### Verification
- Playwright audit: `document.documentElement.scrollWidth <= window.innerWidth` passes on all 10 public pages at **375, 390, 414, 430px**
- Optional re-run: `node scripts/mobile-overflow-audit.mjs` (requires `playwright`)

### Files changed this pass
- `bar-a-tapas.html`
- `index.html`
- `le-domaine-viticole.html`
- `restaurant.html`
- `oenotourisme.html`
- `evenements.html`
- `le-moulin.html`
- `contact-reservation.html`
- `mentions-legales.html`
- `politique-confidentialite.html`
- `assets/images/bar-a-tapas/chai-mistral.avif` (new)
- `scripts/mobile-overflow-audit.mjs` (new, dev tool)
- `PROJECT_LOG.md`

### Deployment (2026-06-30)
- Commit: `81f7607` on `cursor-nav-polish`
- Vercel project: `mistral` (`hazore-outlookcoms-projects/mistral`)
- Production URL: https://mistral-ochre.vercel.app
- Admin: https://mistral-ochre.vercel.app/admin/
- Custom domain `mistral.leflow.fr` added in Vercel — **DNS pending** (see final report)

### Local preview
```bash
cd "c:\Users\h.bristolazore\Projects\mistral cursor"
python -m http.server 8080
```
Then open `http://localhost:8080/index.html`
