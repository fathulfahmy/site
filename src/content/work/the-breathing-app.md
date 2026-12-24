<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Breathing exercises are a common way to wind down or refocus, but following a timer in your head is distracting. A simple guide on whatever device you already own is more useful.

## What it is

The Breathing App is a cross-platform .NET MAUI app that guides users through breathing exercises and tracks their progress. It includes box breathing, 4-7-8, alternate nostril breathing, humming bee and a breath test with instructions. Breath test records are stored in Firebase so users can revisit their history.

## How to use it

1. Install the .NET MAUI workload and open `TheBreathingApp.sln` in Visual Studio.
2. Pick a target platform: Android, iOS, Windows or Mac Catalyst.
3. Run the app and choose a breathing exercise from the home screen.

## Stack and implementation

The app is written in C# with .NET MAUI, with XAML pages under `TheBreathingApp/` and Firebase used for storing breath test records. The solution includes About and exercise pages alongside the main flow.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/the-breathing-app)
