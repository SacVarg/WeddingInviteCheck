# Merin & Gheevar — Wedding Invitation Tracker

A shared, family-friendly guest list built with React, Vite, TypeScript, Material UI, Firebase Anonymous Authentication, and Cloud Firestore. Family members use one shared six-digit PIN; the app supports exactly one shared family space. No email, password, or personal account is required.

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
4. In **Build → Firestore Database**, create a database if you have not already. The app uses the global `meta/setup` marker plus `weddings/{hashedSpaceId}/meta/settings`, `weddings/{hashedSpaceId}/guests/{guestId}`, and `weddings/{hashedSpaceId}/categories/{categoryId}`.
5. Publish the updated `firestore.rules` from this repository in **Firestore Database → Rules**. The global `meta/setup` marker can be read and created once, but cannot be updated or deleted from the client. The top-level `weddings` collection cannot be listed, and space root documents cannot be read directly.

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

1. The first person opens the site and sees **Create your family space**. Set the wedding title and choose a six-digit PIN. Only one family space can be created while the setup marker exists; everyone else sees **Enter your PIN**.
2. Enter the PIN twice to confirm. Avoid easy PINs such as repeated digits or counting sequences. Share this PIN with your family; there are no accounts or roles.
3. On every other device, enter the same six digits on the **Enter your PIN** screen. The app opens the space as soon as all six digits are entered.
4. After entering the PIN, everyone goes straight to the same guest list. There is no first-time identity or role prompt; anyone in the family can add, edit, or remove entries.
5. When adding a guest, choose an existing guest category (such as Relatives or Colleagues). You can also optionally choose a custom **List label** such as “Bride’s list” or “Dad’s guests”. Create your own labels in Settings or while adding a guest. List labels are organisational only and never control who can edit entries.
6. Before saving a name, the app checks for exact and likely spelling duplicates and shows possible matches. This is a warning, not a hard block: confirm **Add anyway** if similar names belong to different people.
7. Update invitation status and headcounts, and use the overview and list filters to coordinate together. Changes sync live through Firestore listeners. Use **Export guest list to CSV** from the header menu or Settings to keep a spreadsheet copy.

The app has **one shared family space only**. The PIN is intentionally the shared capability: **anyone with the PIN has full access to the space**, including reading and changing the guest list. A six-digit PIN is a convenience lock, not strong security. Share it only with people you trust. Leaving a space only clears its saved space ID on the current device; it does not delete the shared data. When “Remember me on this device” is on (the default), only the SHA-256-derived space ID is saved in local storage, never the PIN.

## Existing-space migration and reset

The existing family space was created before the global setup marker was introduced. Add the marker once by hand in the Firebase console so the updated app recognises it and does not offer a second creation flow:

- Collection: `meta`
- Document ID: `setup`
- Fields: `created` (boolean) = `true`; `createdAt` (timestamp) = the current date/time

Do not add a PIN or hashed space ID to this marker. Adding this marker does not alter or delete the existing wedding data.

To intentionally reset the space: export the guest list to CSV, then in the Firebase console delete the `meta/setup` marker and the existing space document tree under `weddings/{hashedSpaceId}` (including its subcollections). Only then can a new space be created with a new PIN. Keep the CSV export so you can restore the list.

## Data and security notes

- Anonymous Firebase Authentication provides a signed-in session for Firestore rules. It is not a user identity system.
- Data is scoped below `weddings/{hashedSpaceId}`. Space IDs are SHA-256-derived from the PIN; the app never displays or lists them. Firestore rules deny listing the top-level `weddings` collection and deny direct reads of space root documents.
- Do not put sensitive personal information in guest notes. Anyone with the family PIN can read and change the list.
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