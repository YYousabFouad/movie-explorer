# Movie Explorer Community

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Accessibility](https://img.shields.io/badge/A11y-WCAG_AA_%2F_ARIA-10B981?style=flat-square)

A dark, cinema-inspired single-page application for **Movie Explorer Community**, built with **React 19**, **Vite 8**, and **Tailwind CSS v4**. Catalog search and genre filtering, spotlight switching, live 1–10 ratings, reviews, community submissions, favorites, scroll-spy navigation, and demo authentication all run locally without a backend API.

> [!IMPORTANT]
> **Architectural Scope:** The presentation layer now lives in React components under `src/js/` rendered through `src/main.jsx`, while the pure domain models (`src/js/models.js`) and validation schemas (`src/js/validation.js`) remain framework-independent ES modules reused unchanged.

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Architecture & Design System](#2-architecture--design-system)
3. [Repository Structure](#3-repository-structure)
4. [Getting Started & Build Pipeline](#4-getting-started--build-pipeline)
5. [Application Contract](#5-application-contract)
6. [Engineering & Accessibility Standards](#6-engineering--accessibility-standards)

---

## 1. System Overview

**Movie Explorer Community** is organized around six functional domains:

- **Catalog Search & Filtering:** Live query input paired with genre filters (`Sci-Fi`, `Drama`, `Mystery`, `Thriller`, `Adventure`) and responsive `2:3` poster cards.
- **Title Spotlight & Rating:** Interactive film inspector (year, genre, runtime, director, plot synopsis, score badge, vote count) with a live 1–10 radio rating fieldset and quick-reaction handoff.
- **Audience Reviews:** Validated review form with live prepending cards, accessible error/success banners, and initial sample reviews.
- **Community Curation:** Validated forms for suggesting missing films and reporting metadata inaccuracies with live submission cards.
- **Personal Watchlist (Favorites):** Synchronized favorites grid, animated navigation badge (`#nav-favorites-count`), spotlight toggle button (`#details-favorite-btn`), and per-card removal.
- **Demo Authentication:** Accessible sign-in and registration forms wired to pure client-side validation, focus management, and a timed section hide.

### Feature & Implementation Status

| Domain | Status | Notes |
| :--- | :--- | :--- |
| **Navigation & Scroll-Spy** | Implemented | `Header.jsx`: click highlighting, `aria-current="location"`, 650ms click lock, and `IntersectionObserver` scroll-spy. |
| **Search & Genre Filter** | Implemented (Client) | `CatalogSection.jsx`: filters `AppState` movies with `Movie.matchesFilter`, updates summary and empty state. |
| **Title Spotlight & Rating** | Implemented (Client) | `MovieDetailsSection.jsx`: card-to-spotlight switching, weighted score/vote recalculation, quick-comment transfer, swap animation. |
| **Reviews & Community Forms** | Implemented (Client) | `ReviewsSection.jsx`, `CommunitySection.jsx`, and `useValidatedForm`: pure `FormValidator` rules, `Review`/`MovieSuggestion`/`ProblemReport` models, live cards. |
| **Favorites Watchlist** | Implemented (Client) | `FavoritesSection.jsx` + `AppState`: synchronized spotlight toggle, watchlist cards, empty state, and nav badge. |
| **Authentication Forms** | Implemented (Demo) | `AuthSection.jsx`: local validation, `aria-invalid` / `aria-describedby` focus linking, and 1000ms auto-hide timer. No network requests are sent. |

---

## 2. Architecture & Design System

### Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **UI Runtime** | React 19 (`react`, `react-dom`) | Component rendering, local UI state, context, refs, and effects |
| **Build & Dev Server** | Vite 8 + `@vitejs/plugin-react` | JSX transform, dev server, production bundling, and asset handling |
| **Styling & Tokens** | Tailwind CSS v4 (`@tailwindcss/vite`) | CSS-first `@theme` configuration, utility classes, motion keyframes, and component primitives |
| **Domain & Validation** | Pure ES Modules | Framework-agnostic `models.js` (entities, fixtures, observable `AppState`) and `validation.js` (`FormValidator`, rule schemas) |
| **Testing** | Vitest 5 + jsdom + Testing Library | Unit tests for pure modules and React integration tests for user flows |
| **Visual Assets** | Custom SVG + Data URI Fallbacks | Vector posters served from `public/assets/images/` plus archival placeholder artwork |

### State & Component Composition

- **`src/js/state.jsx`**: `AppStateProvider` owns one `AppState` instance, subscribes once, and bumps a reducer snapshot on every `movieSelected`, `movieRated`, and `favoritesChanged` event. `useAppState()` exposes `{ state, revision, lastEvent }`.
- **`src/js/App.jsx`**: Root shell shares cross-section UI state and refs (quick-comment transfer into the review textarea, auth reveal timer) while composing Header, feature sections, and Footer.
- **`src/js/hooks/useValidatedForm.js`**: Generic React hook that reads `FormData`, runs a pure validator, links the first invalid field with `aria-invalid` / `aria-describedby`, focuses it, shows status banners, and resets the form on success.
- **`src/js/components/`**: Feature components (`Header`, `CatalogSection`, `MovieDetailsSection`, `ReviewsSection`, `CommunitySection`, `FavoritesSection`, `AuthSection`, `Footer`) preserve the original semantic IDs, ARIA attributes, and Tailwind classes.
- **`src/js/models.js` & `src/js/validation.js`**: Unchanged pure domain and validation modules. `AppState` still returns defensive copies and emits events through `subscribe()`.

### Design Tokens & Component Primitives (`src/input.css`)

The visual system uses Tailwind CSS v4's CSS-first `@theme` directive and `@layer components` abstractions, with `@source` scanning `index.html`, `src/main.jsx`, and `src/js/`:

- **Surface Palette (`cinema-*`):** Deep slate-navy surfaces (`--color-cinema-950: #070a12` through `--color-cinema-700: #263352`).
- **Accent Palette (`gold-*` & Motion):** Warm cinema gold highlights (`--color-gold-400: #fbbf24` through `--color-gold-600: #d97706`) paired with `--ease-cinema: cubic-bezier(0.22, 1, 0.36, 1)` and `@media (prefers-reduced-motion: reduce)` fallbacks.
- **Reusable Classes:** `.cinema-card`, `.cinema-panel`, `.cinema-input`, `.cinema-label`, `.cinema-btn-primary`, `.cinema-btn-secondary`, `.cinema-btn-danger`, `.cinema-btn-favorite`, `.cinema-nav-link`, `.cinema-section-header`, `.cinema-alert-error`, `.cinema-alert-success`, `.cinema-badge`, `.cinema-rating-pill`, `.cinema-tabular`, `.cinema-animate-in`, `.cinema-spotlight-swap`, `.cinema-badge-pop`.

---

## 3. Repository Structure

```text
movie-explorer/
├── public/
│   └── assets/
│       └── images/                    # Local vector movie posters (2:3 aspect ratio)
│           ├── poster-dune-horizon.svg
│           ├── poster-midnight-sonata.svg
│           ├── poster-neon-odyssey.svg
│           └── poster-solaris-echo.svg
├── src/
│   ├── input.css                      # Tailwind CSS v4 entry point, @theme tokens & components
│   ├── main.jsx                       # React createRoot entry mounting <App /> + stylesheet import
│   └── js/
│       ├── App.jsx                    # Root shell, shared refs, auth reveal timer, section layout
│       ├── state.jsx                  # AppStateProvider context + useAppState subscription hook
│       ├── models.js                  # Movie, Review, CommunitySubmission hierarchy, observable AppState
│       ├── validation.js              # ValidationRule, FormValidator, bounds parsers, validator schemas
│       ├── hooks/
│       │   └── useValidatedForm.js    # Accessible React form validation, focus linking, banner state
│       └── components/
│           ├── AuthSection.jsx
│           ├── CatalogSection.jsx
│           ├── CommunitySection.jsx
│           ├── FavoritesSection.jsx
│           ├── Footer.jsx
│           ├── Header.jsx
│           ├── MovieDetailsSection.jsx
│           └── ReviewsSection.jsx
├── tests/
│   ├── setup.js                       # Vitest setup (jest-dom matchers, RTL cleanup)
│   └── main.test.jsx                  # Domain/validation unit tests + React integration flows
├── .gitignore                         # Ignores node_modules, dist, OS/editor artifacts
├── index.html                         # Vite HTML shell with production CSP meta and #root
├── package.json                       # Dev, build, preview, test, and check scripts
├── package-lock.json                  # Deterministic dependency lockfile
├── vite.config.js                     # React + Tailwind plugins, dev CSP relaxation, Vitest jsdom config
└── README.md                          # Project architecture and engineering documentation
```

---

## 4. Getting Started & Build Pipeline

### Prerequisites

- **Node.js:** `^20.19.0` or `>=22.12.0` (Vite 8 requirement; verified on `v22.23.1`)
- **npm:** `v9.0.0` or higher

### Installation

```bash
npm install
```

### Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| **`npm run dev`** | `vite` | Starts the Vite dev server with React Refresh, Tailwind CSS, and dev-relaxed CSP. |
| **`npm run build`** | `vite build` | Builds the production bundle into `dist/` with hashed JS/CSS and copied posters. |
| **`npm run preview`** | `vite preview` | Serves the production build locally. |
| **`npm test`** | `vitest run` | Runs the Vitest + jsdom + Testing Library suite once. |
| **`npm run test:watch`** | `vitest` | Runs the test suite in watch mode. |
| **`npm run check`** | `npm test && npm run build` | Verifies tests and the production build. |

### Running Locally

```bash
npm run dev
# production verification
npm run build
npm run preview
```

### Content Security Policy

- **Production (`index.html` / `dist/index.html`):** Strict same-origin policy — `default-src 'self'; base-uri 'self'; form-action 'self'; img-src 'self' data:; object-src 'none'; style-src 'self'; script-src 'self';`.
- **Development only:** `vite.config.js` applies a `serve`-only `transformIndexHtml` plugin adding `'unsafe-inline'` to `script-src`/`style-src` and `connect-src 'self' ws: wss:` so React Refresh's inline preamble, Vite's HMR style injection, and the dev WebSocket work.

---

## 5. Application Contract

React components preserve the semantic IDs, classes, and ARIA attributes used by styling and integration tests:

| Domain | Primary Containers & Forms | Controls & Inputs | Feedback & State Selectors |
| :--- | :--- | :--- | :--- |
| **Header & Navigation** | `#main-header`, `#brand-logo` | `#nav-search`, `#nav-details`, `#nav-community`, `#nav-favorites`, `#nav-signin-btn`, `#nav-register-btn` | `#nav-favorites-count`, `aria-current="location"` |
| **Search & Discovery** | `#search-section`, `#search-form`, `#search-results-section`, `#search-results` | `#search-input`, `#search-genre`, `#search-submit-btn`, `.movie-card`, `.view-details-btn` | `#search-results-summary`, `#search-loading`, `#search-error`, `#search-error-message`, `#search-no-results`, `[data-selected]` |
| **Movie Details & Rating** | `#movie-details-section`, `#movie-details`, `#rating-form` | `#details-favorite-btn`, `#details-quick-comment`, `#quick-comment-link`, `#rating-submit-btn`, `input[name="user-rating"]` | `#details-poster`, `#details-title`, `#details-year`, `#details-genre`, `#details-runtime`, `#details-director`, `#details-plot`, `#details-rating`, `#details-score-badge`, `#details-vote-count`, `#rating-feedback` |
| **Audience Reviews** | `#reviews-section`, `#review-form`, `#reviews-list` | `#review-username`, `#review-rating`, `#review-text`, `#review-submit-btn`, `.review-item` | `#review-target-movie`, `#review-error`, `#review-success`, `#reviews-empty-state` |
| **Community Curation** | `#community-section`, `#community-suggestion-form`, `#problem-report-form`, `#community-submissions-list` | `#suggest-title`, `#suggest-year`, `#suggest-description`, `#suggest-reason`, `#suggest-submit-btn`, `#report-movie-title`, `#report-problem-type`, `#report-description`, `#report-submit-btn`, `.submission-card` | `#suggestion-error`, `#suggestion-feedback`, `#report-error`, `#report-feedback`, `#community-empty-state` |
| **Favorites (Watchlist)** | `#favorites-section`, `#favorites-list` | `.favorite-card`, `.remove-favorite-btn` | `#favorites-empty-state` |
| **Authentication** | `#auth-section`, `#signin-card`, `#signin-form`, `#register-card`, `#register-form` | `#signin-email`, `#signin-password`, `#signin-submit-btn`, `#go-to-register-link`, `#register-username`, `#register-email`, `#register-password`, `#register-confirm-password`, `#register-submit-btn`, `#go-to-signin-link` | `#signin-error`, `#signin-success`, `#register-error`, `#register-success` |

---

## 6. Engineering & Accessibility Standards

- **Keyboard Navigation & Focus Management:** High-contrast skip link (`Skip to main content`), explicit `:focus-visible` rings, and automatic focus of the first invalid form field with `aria-invalid="true"` and `aria-describedby` linked to its alert banner.
- **Screen Reader Support:** Status containers use `role="status"`, `role="alert"`, and `aria-live="polite"` for catalog summaries and form feedback.
- **Semantic Form Grouping:** Rating controls use native `<fieldset>`/`<legend>` and associated labels; all inputs retain labels, constraints, and autocomplete hints.
- **Safe Rendering:** React escapes text content by default; poster URLs are sanitized in `Movie` and unsafe URLs fall back to generated archival SVG data URIs.
- **Reduced Motion:** Motion keyframes and hover transitions are disabled or shortened under `prefers-reduced-motion: reduce`.
- **Verification:** `npm run check` runs the Vitest unit/integration suite and the Vite production build.
