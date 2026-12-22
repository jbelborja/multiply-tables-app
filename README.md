# MultiTable Hero

A cross-platform multiplication tables practice app built with **React Native + Expo (TypeScript)**, **NativeWind**, **@jbelborja/expo-kit**, and **Firebase (Auth + Realtime Database)** targeting Android, iOS, and Web (GitHub Pages).

## Features

- Practice multiplication tables (`1`–`9`) in **choice** or **typed** mode
- Targeted review mode for recent mistakes
- Authentication via **Email/Password**, **Google Sign-In**, or **Anonymous / Guest** mode
- Per-user practice history synced to **Firebase Realtime Database**
- In-app Android self-update modal checking GitHub Releases (`latest-build/version.json`)

## Tech Stack

- **Framework:** Expo (`~54.0.0`), React Native (`0.81.5`), React (`19.1.0`), TypeScript
- **Shared Kit:** [`@jbelborja/expo-kit`](https://github.com/jbelborja/expo-kit) (Babel, Metro, Tailwind preset, Firebase initializer, and prebuild config plugin)
- **Styling:** NativeWind + Tailwind CSS
- **Backend:** Firebase Auth + Firebase Realtime Database (Spark free tier)
- **Navigation:** `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/drawer`
- **CI/CD:** [`jbelborja/shared-workflows`](https://github.com/jbelborja/shared-workflows)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your Firebase and Google OAuth values:

```bash
cp .env.example .env
```

Required variables:

- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
- `EXPO_PUBLIC_FIREBASE_DATABASE_URL` (optional; defaults to `https://<projectId>-default-rtdb.firebaseio.com`)
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `EXPO_PUBLIC_FIREBASE_APP_ID`
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`

For native Android/iOS builds, place `google-services.json` and `GoogleService-Info.plist` in the project root (both are gitignored).

### 3. Firebase Realtime Database rules

Security rules are defined in [database.rules.json](database.rules.json) and referenced by [firebase.json](firebase.json). Deploy them to your Firebase project with:

```bash
firebase deploy --only database --project <your-project-id>
```

## Available Scripts

- `npm start` — Start the Expo development server
- `npm run web` — Start the web target
- `npm run android` — Build and run on Android
- `npm run ios` — Build and run on iOS
- `npm run prebuild` — Run `expo prebuild`
- `npm run export:web` — Export the static web bundle to `dist/`

## CI/CD & Releases

- **Web deployment:** [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) calls `jbelborja/shared-workflows/.github/workflows/deploy-expo-pages.yml@main` on pushes to `main` and publishes to GitHub Pages (`/multiply-tables-app`).
- **Mobile builds:** [.github/workflows/build-mobile.yml](.github/workflows/build-mobile.yml) bumps the version in `package.json` and `app.config.ts`, delegates Android (`arm64-v8a`, R8 minification + resource shrinking, legacy `.so` packaging) and iOS builds to `jbelborja/shared-workflows/.github/workflows/build-mobile.yml@main`, and publishes `MultiTableHero.apk`, `MultiTableHero.ipa`, and `version.json` to the `latest-build` GitHub Release.
