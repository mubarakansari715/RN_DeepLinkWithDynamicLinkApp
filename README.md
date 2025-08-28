## DeepLinkWithDynamicLinkApp – Native Deep Linking (FDL Alternative)

This project demonstrates a simple, production-friendly alternative to Firebase Dynamic Links using:

- Custom URL scheme fallback: `myapp://`
- Android App Links with HTTPS: `https://mubarakbacancy.github.io`
- iOS Universal Links (Associated Domains)
- React Navigation linking for in-app routing
- Two buttons to open and copy deep links

The goal is minimal code and no vendor lock-in while keeping a path to full production hardening.

---

## What’s implemented

- React Navigation linking maps URLs to screens
- Custom scheme `myapp://profile/:id` (works on Android and iOS builds)
- HTTPS deep links `https://mubarakbacancy.github.io/profile/:id` (Android App Links ready; iOS Universal Links configured in app, AASA hosting required)
- Buttons on Home screen:
  - Open deep link (navigates to `Profile`)
  - Copy deep link to clipboard

---

## Deep link formats

- Scheme (fallback):
  - `myapp://profile/123`
- HTTPS (preferred):
  - `https://mubarakbacancy.github.io/profile/123`

These map to the `profile` route with optional `id`.

---

## Key files and changes

### app.json

- Custom scheme and Android App Links intent filter for GitHub Pages host
- iOS bundle identifier and Associated Domains for Universal Links

```json
{
  "expo": {
    "scheme": "myapp",
    "ios": {
      "bundleIdentifier": "com.mubarakbacancy.DeepLinkWithFirebaseDynamicLinkApp",
      "associatedDomains": ["applinks:mubarakbacancy.github.io"],
      "supportsTablet": true
    },
    "android": {
      "package": "com.mubarakbacancy.DeepLinkWithFirebaseDynamicLinkApp",
      "intentFilters": [
        {
          "action": "VIEW",
          "category": ["BROWSABLE", "DEFAULT"],
          "data": [
            { "scheme": "myapp" },
            { "scheme": "https", "host": "mubarakbacancy.github.io" }
          ]
        }
      ],
      "sha256_cert_fingerprints": [
        "DB:8F:67:77:1A:20:A8:55:C2:62:2C:72:DA:3B:00:36:89:3B:E9:3E:D6:F7:26:B9:9B:D1:7E:F4:EF:8B:0D:A6"
      ]
    }
  }
}
```

### App.js (React Navigation linking)

```js
const linking = {
  prefixes: ["https://mubarakbacancy.github.io", "myapp://"],
  config: {
    screens: {
      home: "",
      profile: "profile/:id?",
    },
  },
};
```

### screens/HomeScreen.js (open + copy link)

```js
const deepLink = (id = "123") =>
  `https://mubarakbacancy.github.io/profile/${id}`;

async function openDeepLink() {
  const url = deepLink();
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) await Linking.openURL(url);
}

async function copyDeepLink() {
  const url = deepLink();
  await Clipboard.setStringAsync(url);
}
```

### screens/ProfileScreen.js (read `id` param)

```js
export default function ProfileScreen({ route }) {
  const id = route?.params?.id ?? "(none)";
  return <Text>ID: {String(id)}</Text>;
}
```

---

## Running the app

1. Install dependencies

```bash
npm install
npx expo install expo-clipboard
```

2. Apply native config

```bash
npx expo prebuild --platform android
# and/or
npx expo prebuild --platform ios
```

3. Run

```bash
npx expo run:android
# or
npx expo run:ios
```

---

## Android App Links (HTTPS)

Android requires a Digital Asset Links file at your HTTPS domain to verify ownership.

- Host at: `https://mubarakbacancy.github.io/.well-known/assetlinks.json`
- Use your app id and keystore SHA-256 (debug for testing, release for production)

Example used in this demo (debug SHA-256 provided):

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.mubarakbacancy.DeepLinkWithFirebaseDynamicLinkApp",
      "sha256_cert_fingerprints": [
        "DB:8F:67:77:1A:20:A8:55:C2:62:2C:72:DA:3B:00:36:89:3B:E9:3E:D6:F7:26:B9:9B:D1:7E:F4:EF:8B:0D:A6"
      ]
    }
  }
]
```

Get SHA-256 (debug keystore) on Windows:

```powershell
keytool -list -v -alias androiddebugkey -keystore android/app/debug.keystore -storepass android -keypass android
```

Test on Android:

```powershell
adb shell am start -a android.intent.action.VIEW -d "https://mubarakbacancy.github.io/profile/123"
```

If Chrome opens instead of your app, verify `assetlinks.json` is publicly reachable and correct, then reinstall the app.

---

## iOS Universal Links (HTTPS)

Configured in `app.json` via `associatedDomains`. To fully enable:

1. Host an Apple App Site Association (AASA) file at:
   - `https://mubarakbacancy.github.io/apple-app-site-association`
   - Must be served with `application/json` content-type (no extension)

Example AASA (adjust `appID` to your Apple Team ID + bundle id):

```json
{
  "applinks": {
    "details": [
      {
        "appID": "YOUR_TEAM_ID.com.mubarakbacancy.DeepLinkWithFirebaseDynamicLinkApp",
        "paths": ["/profile/*", "/"]
      }
    ]
  }
}
```

2. Build and run on a device/simulator (dev client or standalone, not Expo Go).

3. Test in Safari:

```text
https://mubarakbacancy.github.io/profile/123
```

Note: GitHub Pages may not set the correct `application/json` content-type for AASA. If that happens, use Netlify/Vercel/custom hosting for the AASA file.

Scheme test on iOS (works in dev/standalone builds):

```bash
xcrun simctl openurl booted "myapp://profile/123"
```

---

## Production checklist

- Prefer sharing HTTPS links; keep `myapp://` as a fallback
- Replace the debug SHA-256 in `assetlinks.json` with your release keystore SHA-256 before publishing
- Host an AASA file on your real domain with correct content-type
- Keep URL paths stable (e.g., `/profile/:id`) to preserve compatibility
- Provide a web fallback page for users without the app

Android release build with Gradle wrapper:

```bash
cd android
./gradlew assembleRelease
```

---

## Troubleshooting

- Android “unable to resolve Intent”

  - Reinstall the app after changing `app.json`
  - Ensure you ran `npx expo prebuild --platform android`
  - Verify `assetlinks.json` is live and correct

- Link opens browser instead of app (Android)

  - Clear default app preferences for the browser
  - Confirm SHA-256 and packageName in `assetlinks.json`

- iOS Universal Link opens Safari
  - Check AASA content-type and JSON validity
  - Confirm `associatedDomains` contains your host

---

## Why not Firebase Dynamic Links?

Firebase Dynamic Links are deprecated. Native App/Universal Links are:

- First-party, reliable, and free
- No vendor lock-in
- Work well with simple React Navigation configs

If you need deferred deep linking and attribution, consider Branch or an MMP later.

---

## Alternatives to Firebase Dynamic Links

- **Branch.io (recommended)**

  - Full deep and deferred deep linking, robust iOS support, attribution.
  - React Native SDK: `react-native-branch`.

- **AppsFlyer OneLink**

  - Deep/deferred linking plus attribution/analytics.
  - React Native SDK: `react-native-appsflyer`.

- **Adjust (Deeplinks/Universal Links)**

  - Deep/deferred linking with strong attribution capabilities.
  - React Native SDK: `react-native-adjust`.

- **Kochava / Singular**

  - Similar MMP offerings with deep/deferred linking and attribution.
  - React Native SDKs available.

- **DIY (no third‑party)**
  - Use Android App Links + iOS Universal Links with your own redirect service.
  - Android can use Play Install Referrer for limited deferred params; iOS has no official equivalent.
  - Pair with a short-link service (Bitly/Rebrandly) or self-hosted (YOURLS/Shlink).

---

## References

- Android App Links: `https://developer.android.com/training/app-links`
- Digital Asset Links: `https://developers.google.com/digital-asset-links/v1/getting-started`
- iOS Associated Domains: `https://developer.apple.com/documentation/safariservices/supporting_associated_domains`
