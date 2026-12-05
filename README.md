# Zion Care

A care request app for Zion Church. Members can ask the care team for a hospital visit, a meal, a counseling referral or prayer without creating an account, then check on it with a reference code. The care team signs in to review, assign and close requests.

Built for the Zion Church mobile take-home, Project 5 (Community Care Request System), with Expo SDK 58 (React Native 0.88), Expo Router and Supabase.

**Contents:** [Try it](#try-it) · [What it does](#what-it-does) · [Key decisions](#key-decisions) · [Run it locally](#run-it-locally) · [Project structure](#project-structure) · [What I'd do next](#what-id-do-next)

## Try it

| Phone | Link |
|---|---|
| iPhone (TestFlight) | https://testflight.apple.com/join/Ufe2kkyc |
| Android, option A (APK, no account needed) | https://github.com/Santix11/zion/releases/latest |
| Android, option B (Google Play test, invite needed) | https://play.google.com/apps/internaltest/4699866688159615038 |

### Open the app

**iPhone**

1. Install **TestFlight** from the App Store (free).
2. On the iPhone, open https://testflight.apple.com/join/Ufe2kkyc
3. Tap **Accept**, then **Install**.
4. Open **Zion** from the home screen.

**Android**

There are two ways to install it. Both give you the same app, so pick whichever suits you.

**Option A: download the APK (no account needed)**

1. On the Android phone, open https://github.com/Santix11/zion/releases/latest in Chrome.
2. Scroll down to **Assets** and tap the file ending in **`.apk`** (not "Source code").
3. If Chrome warns that the file might be harmful, tap **Download anyway**.
4. When the download finishes, tap **Open**.
5. If Android says installs from this source aren't allowed, tap **Settings**, turn on **Allow from this source**, then go back.
6. Tap **Install**. If Google Play Protect shows a warning, tap **More details**, then **Install anyway**.
7. Open **Zion** from the app drawer.

**Option B: install from Google Play (needs an invite first)**

1. Email me the Google account you use on the Android phone and I'll add it to the testers list. It can take a little while to go through.
2. On the Android phone, signed in to the Play Store with that account, open https://play.google.com/apps/internaltest/4699866688159615038
3. Tap **Accept invite**, then **Download it on Google Play**.
4. Tap **Install**, then open **Zion**.

If you already installed it with option A, uninstall that copy first.

### Tested on

- Real devices: iPhone 12, iPhone 13, Samsung Galaxy S9
- iOS Simulator: iPhone 17 Pro Max
- Android emulator

Portrait only, from a smaller screen (Galaxy S9) up to a large one (iPhone 17 Pro Max).

### Test accounts (care team)

| Name | Email | Password |
|---|---|---|
| Dana Ellis | dana.ellis@example.org | 123456 |
| Chris Moreno | chris.moreno@example.org | 123456 |
| Avery Thompson | avery.thompson@example.org | 123456 |

Members don't need an account. To sign in as staff, tap **Care team sign in** at the bottom of the Home screen.

### Seeded reference codes

Enter one in **Check a request** to see what a member sees.

| Code | Type | Urgency | Status |
|---|---|---|---|
| ZC-7K4M-Q2X9 | Hospital Visit | Urgent | Assigned to Dana, with notes |
| ZC-9QW2-HT4M | Hospital Visit | Urgent | Received |
| ZC-M8EV-3KDP | Meal Delivery | Soon | In review |
| ZC-R6DN-5JPC | Prayer Support | Soon | Received |
| ZC-4TJN-W7RA | Counseling Referral | Routine | Received |
| ZC-P3RT-8HWN | Prayer Support | Routine | Completed |
| ZC-2BXA-6NQE | Meal Delivery | Soon | Completed |
| ZC-H5RK-9VCT | Other | Routine | Completed |

All names, contact details and notes in the seed data are made up.

## What it does

### Members (no login)

- **Request care in 3 short steps:** type and urgency, then details (name optional), then how to be contacted, including "No contact, I'll check with my code". There's a review screen before sending.
- **Get a reference code** like `ZC-7K4M-Q2X9`. The server creates it and leaves out characters that are easy to mix up (0/O, 1/I). The app saves it on the phone automatically, and it can be copied or shared.
- **Check a request** with the code: status, dates and any notes the care team chose to share. Internal staff notes never reach members.
- **Request updates (optional):** a push notification when the care team changes the status. The text is generic, so nothing private shows on the lock screen.
- **Works offline:** the form saves as you type. Sending waits for a connection, and Home shows "Continue your request". Unsent drafts delete themselves after 7 days.
- **English and Spanish:** follows the phone's language, or pick one in Settings. Light and dark mode.

### Care team (signed in)

- **Open:** counts by urgency, search by code, and sort by urgency, newest or oldest. By urgency means Urgent first, then Soon, then Routine, oldest first within each.
- **Request detail:** contact the member, change the status, assign a teammate, and add notes for the member or internal notes.
- **Archive:** completed requests. They're never deleted and can be reopened.
- **Notify Log:** every status change and what the member would be told (see [the notification stub](#the-notification-stub)).
- **Settings → Care team:** the switch for the Home Scripture Carousel feature flag.

## Key decisions

- **No member accounts.** Asking for care should be private and quick, so the reference code is the only key. There's no login to recover a lost code, so the app saves it on the phone as soon as the server accepts the request.
- **The rules live in the database, not just the app.** Supabase Row Level Security and Postgres functions enforce them, so they hold even if someone calls the API directly:
  - Members can't read or change request data directly. They can call a few narrow functions (send a request, look up a status, turn updates on or off) and read the feature flag list. That's it.
  - The status lookup returns only status, dates and member-facing notes. An unknown code gets the same answer as a mistyped one.
  - Internal notes live in a separate staff-only table.
  - The server validates every field: description 10–500 characters, name up to 60, and a valid phone or email when the contact method needs one.
  - Each draft carries a submission ID, so a retry after a dropped connection returns the same code instead of creating a duplicate.
  - Completed requests are archived, never deleted.
- **Private on the phone.** Saved codes, drafts and cached statuses are stored in encrypted MMKV, with the key kept in the iOS Keychain / Android Keystore through `expo-secure-store`.
- **Navigation only through on-screen buttons.** iOS swipe-back and Android's back gesture are off on every screen, and every screen except Home has a visible Back or ✕. Nobody leaves a half-filled form by accident.
- **Accessibility:** screen reader labels, Dynamic Type, 44-point touch targets, AA contrast, status shown as text as well as color, and Reduce Motion respected.

### The notification stub

When a status changes, a database trigger writes what the member would be told to `notification_log`. Staff can read it in the **Notify Log** tab, so you don't need database access to see it working.

Members who turn on updates also get a real push notification. A second trigger calls a Supabase Edge Function, which sends it through Expo's push service. The message is always the same: "Your care request has an update. Tap to see the latest." No names, details or contact info.

### Feature flag: Home Scripture Carousel

Bible verses rotate at the bottom of the member Home. Staff turn them on or off in Settings → Care team.

- The flag is a row in Supabase (`app_flags`). Anyone can read it, only staff can change it, and each change records who made it and when.
- Phones pick up the change live through Supabase Realtime, usually within a second. They also re-check when the app opens or comes back to the foreground, and keep the last value for offline use.

### Testing tradeoff

With a fixed deadline, I spent most of the time on how the app behaves and tested the screens by hand on iOS and Android. The unit tests cover the logic most likely to break without anyone noticing:

- reference code formatting
- form validation, matched to the server limits
- the draft, saved codes, push and feature flag stores
- English/Spanish translation parity

```bash
yarn test
```

## Run it locally

The app needs a development build, not Expo Go. Expo Go only includes Expo's own native modules, and these libraries need more than that:

- `react-native-mmkv` and `react-native-nitro-modules`: encrypted on-phone storage for drafts, saved codes and flags. Not included in Expo Go.
- `expo-notifications` with remote push: Expo Go doesn't support remote push notifications on Android.

1. Install dependencies:
   ```bash
   yarn
   ```
2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key. The publishable key is meant to ship in apps; Row Level Security is what protects the data.
3. Build and run:
   ```bash
   yarn ios
   ```
   ```bash
   yarn android
   ```

Other commands: `yarn lint`, `yarn test`, `npx tsc --noEmit`.

## Project structure

```
src/
  app/          Routes only (Expo Router). Each file re-exports a screen.
  screens/      One folder per screen, with its own sub-components.
  components/   Shared UI (Screen, Tile, Text, buttons).
  api/          Supabase calls.
  hooks/        React Query hooks and other shared hooks.
  stores/       Encrypted on-phone state (drafts, saved codes, push, flags).
  services/     Storage and push notifications.
  navigation/   Layouts (member stack, staff stack and tabs).
  i18n/         English and Spanish strings.
  theme/        Colors and fonts.
  utils/        Reference codes, validation, formatting.
```

## What I'd do next

- **Text or email the reference code** to the contact method the member chose, so a lost phone doesn't mean a lost request.
- **More staff roles,** such as a coordinator who assigns and volunteers who only see their own requests.
- **More tests:** component and end-to-end tests on top of the unit tests.
- **An optional member login** for members who want their requests on every device.
- **A/B testing** on features.
- **AI for members,** depending on privacy.
- **More services,** or at least information about them, for members.
- **Analytics.** Every app needs it: it shows what people use, where they drop off, and what's working.
- **Test on more devices,** such as a device farm.

---

The Zion logo is used for this interview demo only.
