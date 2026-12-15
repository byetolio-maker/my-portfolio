# Ali Creative Portfolio

Standalone local source code for Ali's portfolio and Firebase-backed admin panel.

All portfolio content is loaded **directly from Firebase Firestore** (document `portfolio/content`) — the app ships **no demo or placeholder content**. Until you fill in and save the content from the `/admin` editor, the public site renders an empty (dark) layout. Every field you see on the site is editable from the admin panel.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- A Firebase Web App configuration if you want the admin panel, Firestore content, authentication, and image uploads

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open the URL shown by Vite, normally `http://localhost:5173`.

The admin editor is available at:

```text
http://localhost:5173/admin
```

## Firebase configuration

Open `.env` and enter the six values from **Firebase Console → Project settings → Your apps → Firebase SDK snippet → Config**:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Enter only the value after each property. The `VITE_FIREBASE_PROJECT_ID` field must contain only the short project ID.

The same six values are also baked into `src/lib/firebase-config.ts` as a fallback, so deployments keep loading Firebase data even when the host has no environment variables set. Environment variables still win over the baked values, and a Firebase web config only identifies the project — real protection comes from `firestore.rules` / `storage.rules`.

In Firebase Console, enable:

1. Authentication → Sign-in method → Email/Password
2. Firestore Database
3. Storage

Then open **Authentication → Users → Add user** and create:

- Email: `mirzaali5152@gmail.com`
- Password: choose a secure password with at least 6 characters

Use that same email and password on the portfolio's `/admin` page.

The included `firestore.rules` and `storage.rules` restrict writes and uploads to the authorized admin email. To deploy them with the Firebase CLI:

```bash
npx firebase-tools login
npx firebase-tools use --add
npx firebase-tools deploy --only firestore:rules,storage
```

The app does not create admin accounts or contain a default password. Only the authorized Firebase user can access the editor, and its password can be changed from the admin panel after login.

## Build for production

```bash
npm run typecheck
npm run build
npm run preview
```

The production files are written to `dist/`.

## Deploying to Vercel

`vercel.json` in this project rewrites every path that is not a static file to
`index.html`, so the admin panel works on the deployed site:

```text
https://your-project.vercel.app/admin
```

Without that rewrite, Vercel returns its 404 page for `/admin` because the
static build has no `admin/index.html`. Because the Firebase config is baked
into `src/lib/firebase-config.ts`, the deployed site loads content straight
from Firestore even if you never set the `VITE_FIREBASE_*` environment
variables (`.env` is git-ignored). Setting them is still recommended so the
build uses the same source of truth as your local runs.

## Selected work grid

The **Selected work** section paginates the projects stored in Firebase:
3 per page with Prev/Next and numbered page buttons, plus a `01–03 / 04`
style counter. The bento layout is a wide (7/12) + narrow (5/12) card pair
on top of a full-width banner card; remainder pages adapt automatically
(2 cards split 7/5, a lone card takes the full width).

## AI agent swarm loader

On every visit — reloads included — the portfolio is rebuilt on screen by a
swarm of AI agent cursors (`public/swarm.js`, a tribute to Joel Califa's
"Swarm"), with live name tags such as *Designing*, *Typing* and *Building*.
When every layer is rebuilt the swarm stays on screen and the site does **not**
go live by itself: the real portfolio is revealed only when the visitor clicks
the **Go live** button shown by the swarm HUD.

- Plays on every page load, so reloading the site replays the build.
- **Go live** (click) is the only way the site is revealed — no auto-reveal.
- `Esc` and the close button remain available as manual exits.
- Skipped automatically for `prefers-reduced-motion` users and on `/admin`.
- The swarm never modifies the page; it only paints over it, so a failure can
  never leave the site broken.

## Contact form

The contact form submits with `POST` to:

```text
https://formsubmit.co/<your site email>
```

The destination email is the **Contact email** saved in Firebase via the admin panel (Site settings), so changing it there updates both the visible email link and the form destination. FormSubmit may ask you to confirm the destination email the first time a message is submitted.

## Project structure

- `src/App.tsx` — public portfolio page, work grid pagination, contact form
- `src/pages/admin.tsx` — visual content editor
- `src/lib/portfolio-content.ts` — Firebase authentication, Firestore persistence, and Storage uploads
- `src/lib/firebase-config.ts` — Firebase web config (env override + baked fallback)
- `public/assets/` — portfolio imagery
- `firestore.rules` and `storage.rules` — Firebase security rules
