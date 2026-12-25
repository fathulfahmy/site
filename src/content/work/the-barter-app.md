<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Not everyone has cash to hire help, and not everyone has the right skill to offer in return. A barter marketplace lets people trade services directly, but it still needs the trust features of a normal marketplace: profiles, chat, payments, reviews and records.

## What it is

The Barter App is an Expo React Native app for exchanging services through barter. Users offer and browse services by category, set up barter or cash deals, chat in real time, pay invoices through Stripe, and leave reviews, remarks and reports. The app also includes profile statistics and schedule views.

## How to use it

```bash
npm install
cp .env.example .env.local
npm start
```

Fill in your Stripe and Stream Chat keys in `.env.local` before starting. Use `npm run android` or `npm run ios` for a native build; `npm test` runs the Jest suite.

## Stack and implementation

The app uses Expo with Expo Router (`app/` holds the auth and tab routes), React Query for data fetching, React Hook Form with Zod for forms, Stream Chat for messaging and Stripe for payments. Local SQLite storage and network awareness (`@react-native-community/netinfo`) keep the app usable on unreliable connections. Feature code is grouped under `features/` (auth, category, chat, invoice, profile, remark, report, review).

## Links

- [Source on GitHub](https://github.com/fathulfahmy/the-barter-app)
- [Backend API](https://github.com/fathulfahmy/the-barter-app-backend)
