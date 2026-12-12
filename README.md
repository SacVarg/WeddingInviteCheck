# Merin & Gheevar — Wedding Invitation Tracker

A shared, family-friendly guest list built with React, Vite, TypeScript, Material UI, Firebase Anonymous Authentication, and Cloud Firestore. Family members use one shared six-digit PIN; no email, password, or personal account is required.

## Project structure

```text
.
├── .github/workflows/deploy.yml  # Build and publish to GitHub Pages on pushes to main
├── public/                       # Static assets
├── src/
│   ├── components/               # Dashboard, list, dialogs, header, settings
│   ├── hooks/                    # Anonymous auth and Firestore real-time listeners
│   ├── pages/                    # Landing / create / join flow
│   ├── services/                 # Firebase, wedding data, CSV export
│   ├── theme/                    # Minimal warm light and dark MUI themes
│   ├── types/                    # Shared Firestore model types
│   ├── utils/                    # Guest totals and progress calculations
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── .env.example
├── firestore.rules
├── index.html
├── package.json
└── vite.config.ts
```

## Firebase setup

The repository contains no Firebase project values. The app reads all six values from `VITE_FIREBASE_*` environment variables and does not use Firebase Analytics.

1. In the [Firebase console](https://console.firebase.google.com/), open the Firebase project you want to use (or create one).
2. In **Project settings → General → Your apps**, register a Web app and copy its configuration values.
3. In **Build → Authentication → Get started → Sign-in method**, enable **Anonymous** sign-in. The app signs in anonymously in the background; family members never see an account or password screen.
4. In **Build → Firestore Database**, create a database if you have not already. The app uses `weddings/{code}/meta/settings`, `weddings/{code}/guests/{guestId}`, and `weddings/{code}/categories/{categoryId}`.
5. The `firestore.rules` file is included for reference. The project rules already published in your Firebase project can remain as they are. The rules in this repository require an authenticated session for documents under a wedding code and explicitly deny listing the top-level `weddings` collection.

### Local environment file (optional)

No local installation is needed to use the deployed site. For local development, copy `.env.example` to `.env.local` and fill in the six values. `.env.local` is ignored by Git.

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Vite embeds `VITE_` values into the client bundle at build time. They are configuration, not a place for service-account private keys. Firestore security rules are the access control boundary.

## GitHub Pages deployment

The workflow at `.github/workflows/deploy.yml` builds on every push to `main` and deploys the `dist` folder using the official GitHub Pages actions. The Vite base path and hash-based router are already configured for:

<https://sacvarg.github.io/WeddingInviteCheck/>

### Add the six GitHub Actions secrets

1. Open the repository on GitHub: **SacVarg / WeddingInviteCheck**.
2. Select **Settings**.
3. In the left sidebar, open **Secrets and variables → Actions**.
4. Under **Repository secrets**, click **New repository secret**.
5. Create each secret below, using the exact name. Paste the matching value from **Firebase project settings → General → Your apps → SDK setup and configuration**.

| Secret name | Firebase configuration field |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

6. Repeat **New repository secret** until all six have been added. Do not commit `.env.local` or paste Firebase values into source files.

### Enable GitHub Pages

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Save if GitHub presents a Save button.
4. Open the **Actions** tab. The workflow will run on the next push to `main`; you can also run **Deploy to GitHub Pages** from **Run workflow**.
5. When the deployment job succeeds, visit <https://sacvarg.github.io/WeddingInviteCheck/>.

The workflow grants `contents: read`, `pages: write`, and `id-token: write`, installs dependencies, runs `npm run build` with the six repository secrets in its build environment, and deploys with `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages`.

### Add the Firebase authorized domain

1. In Firebase console, open **Build → Authentication → Settings** (the settings tab within Authentication).
2. Find **Authorized domains** and click **Add domain**.
3. Enter `sacvarg.github.io` and save.
4. Confirm that `sacvarg.github.io` appears in the authorized domains list.

## Using the wedding space

1. Open the site and choose **Create a wedding space**. Set the wedding title, then create the space.
2. Choose a six-digit PIN and enter it twice to confirm. Avoid easy PINs such as repeated digits or counting sequences. Share this PIN with your family; there are no accounts or roles.
3. On each device, choose **Join with PIN** and enter the same six digits. The app opens the space as soon as all six digits are entered.
4. The first time on each device, enter a display name such as Bride, Sister, or Mom. The name is saved in that browser and appears as the added-by label. It can be changed in **Settings**.
5. Add guests or households, update invitation status and headcounts, and use the overview and list filters to coordinate together. Changes sync live through Firestore listeners.
6. Use **Export guest list to CSV** from the header menu or Settings to keep a spreadsheet copy.

The PIN is intentionally the shared capability: **anyone with the PIN has full read and write access to that wedding space**. A six-digit PIN is a convenience lock, not strong security. Share it only with people you trust. If the PIN leaks, create a new wedding space with a different PIN, export the old list to CSV, and use that export to rebuild the list in the new space. Leaving a space only clears its saved space ID on the current device; it does not delete the shared data. When “Remember me on this device” is on (the default), only the SHA-256-derived space ID is saved in local storage, never the PIN.

## Data and security notes

- Anonymous Firebase Authentication provides a signed-in session for Firestore rules. It is not a user identity system.
- Data is scoped below `weddings/{code}`. The rules do not grant listing access to the top-level `weddings` collection.
- Do not put sensitive personal information in guest notes. Anyone with the wedding code can read and change the list.
- The app does not initialize Firebase Analytics.

## Development commands

With Node.js 22 or later:

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

Use `.env.local` with the six Firebase values when running locally. The production base path is `/WeddingInviteCheck/` to match the GitHub Pages project URL.