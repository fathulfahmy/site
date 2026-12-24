<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

When friends owe you money, the details live in chat threads and memory. A simple ledger on your phone keeps track of what is still outstanding and what has been settled.

## What it is

Debt Collector is an Android app for tracking money owed to you. You add debts, mark them as collected, and review ongoing and collected records in separate lists. Records are stored in Firebase Realtime Database, so entries persist across sessions.

## How to use it

1. Open the project in Android Studio.
2. Let Gradle sync, then run the `app` configuration on an Android device or emulator (minimum SDK 28).

## Stack and implementation

The app is written in Java with Gradle and uses Firebase Realtime Database for cloud sync. The Firebase configuration is wired through `google-services.json` in `app/`, and dependencies are declared in `app/build.gradle` and the version catalogue under `gradle/`.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/debt-collector)
