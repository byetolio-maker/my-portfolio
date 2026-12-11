# Ali Creative Portfolio

Standalone local source code for Ali's portfolio and Firebase-backed admin panel.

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

## Contact form

The contact form submits with `POST` to:

```text
https://formsubmit.co/mirzaali5152@gmail.com
```

FormSubmit may ask you to confirm the destination email the first time a message is submitted. After confirmation, messages arrive at `mirzaali5152@gmail.com`. The visible email link remains editable from the admin panel.

## Project structure

- `src/App.tsx` — public portfolio page and contact form
- `src/pages/admin.tsx` — visual content editor
- `src/lib/portfolio-content.ts` — Firebase authentication, Firestore persistence, and Storage uploads
- `public/assets/` — portfolio imagery
- `firestore.rules` and `storage.rules` — Firebase security rules"# my-portfolio" 
"# my-portfolio" 
"# my-portfolio" 
