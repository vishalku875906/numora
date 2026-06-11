# CalcVerse - Real Login / Signup + Database with Firebase

Your CalcVerse site already works **offline in demo mode** (accounts are stored only in the current browser). Follow these steps to switch ON a **real** login/signup system with a cloud database, working across all devices and users - **without your own server**. Firebase runs fully from the static site.

> After setup you get: real **Email/Password, Google, Apple, Facebook and phone-OTP** sign in, plus cloud-synced **favorites, history, reviews** and an **admin site config** (full control). No code changes needed - just paste your config.

---

## Step 1 - Create a Firebase project (free)
1. Go to <https://console.firebase.google.com> and click **Add project**.
2. Name it (e.g. `calcverse`), accept defaults, create.

## Step 2 - Add a Web App
1. In the project, click the **</> (Web)** icon -> register an app (nickname `CalcVerse Web`).
2. Firebase shows a `firebaseConfig` object. Copy the values.

## Step 3 - Paste your config
Open **`js/firebase-config.js`** and replace the placeholders:

```js
window.FIREBASE_CONFIG = {
  apiKey: "AIza....",
  authDomain: "calcverse.firebaseapp.com",
  projectId: "calcverse",
  storageBucket: "calcverse.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abc123"
};
window.CALCVERSE_ADMIN_EMAILS = ["you@example.com"]; // who gets admin
```

That's it - the moment a real `apiKey` + `projectId` are present, `js/firebase.js`
automatically takes over and the demo mode turns off.

## Step 4 - Enable sign-in methods
Firebase console -> **Build -> Authentication -> Get started -> Sign-in method**, enable:
- **Email/Password**
- **Google** (one click)
- **Facebook** (needs a Facebook App ID + secret from <https://developers.facebook.com>)
- **Apple** (needs an Apple Developer account)
- **Phone** (for OTP; add test numbers while developing)

Under **Authentication -> Settings -> Authorized domains**, add the domain where you host the site (and `localhost` for testing).

## Step 5 - Create the database (Cloud Firestore)
Console -> **Build -> Firestore Database -> Create database** -> start in **production mode** -> pick a region.

Then open the **Rules** tab and paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function isAdmin() {
      return request.auth != null &&
        request.auth.token.email in ["you@example.com"]; // <-- your admin email(s)
    }
    // Each user owns their data
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
      match /{sub=**} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
    }
    // Reviews: anyone signed-in can add; everyone can read
    match /reviews/{tool}/items/{item} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if isAdmin();
    }
    // Site config: public read, admin write (full control panel)
    match /config/{doc} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
```

## Step 6 - Deploy / run
Firebase needs the site served over http(s), not the `file://` protocol:

```
npx serve .            # local test, then open the shown URL
```

Host it anywhere static: **Firebase Hosting**, Netlify, Vercel, Cloudflare Pages, GitHub Pages, or S3+CloudFront. (Firebase Hosting: `npm i -g firebase-tools`, `firebase init hosting`, `firebase deploy`.)

---

## What becomes "real" after setup

| Feature | Demo (no config) | With Firebase |
|---|---|---|
| Email / Google / Apple / Facebook / Phone-OTP login | simulated (this browser) | **real, cloud** |
| Favorites / history / reviews | this browser only | **synced across devices** |
| Admin panel | local toggles | **full control synced to cloud** (announcement, ads ID, brand, maintenance, feature flags) |
| User management | local list | **real user list from Firestore** |

## Admin (full control)
The **Admin panel** (`admin.html`) gains a live **Site Config** editor (brand, tagline, currency, AdSense publisher ID, announcement banner, maintenance mode, feature flags, premium price, API base URL). With Firebase ON, changes save to `config/site` in Firestore and apply for **every visitor**. Admin access is granted to the emails in `CALCVERSE_ADMIN_EMAILS` (and enforced by the Firestore rules above). The local password (`admin123`) still works for the offline panel.

## Going further (optional, needs paid services / keys)
- **Payments** (premium, paid calculators): add Stripe/Razorpay + a Firebase **Cloud Function** webhook.
- **AI generators** (calculator/formula/article): call an LLM (OpenAI/Anthropic) from a Cloud Function so your key stays secret.
- **100k-1M programmatic SEO pages**: render with Next.js ISR (see `ARCHITECTURE.md`).
