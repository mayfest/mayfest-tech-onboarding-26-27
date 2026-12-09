# Mayfest Tech onboarding · 26–27

This repository hosts the onboarding instructions. Students make a private copy of the [Mayfest starter](https://github.com/mayfest/mayfest-tech-starter-26-27) and follow these lessons to build a pocket festival guide and its companion website. A visitor should be able to find a set on either platform and save it on their phone. The three artists in this repo are fictional. No Mayfest account, API key or production database is needed to start.

## First run

Use Node 20 and npm. Open this repository in VS Code. The two apps have separate lockfiles because their framework tooling differs.

| From this folder | Run | First check |
| --- | --- | --- |
| `mobile/` | `npm ci`, then `npm start` | Open a development client or simulator compatible with Expo SDK 52. Tap Lake Effect and use Back. If you need a native build, run `npm run ios` with Xcode or `npm run android` with Android Studio and an emulator. |
| `web/` | `npm ci`, then `npm run dev` | Visit http://localhost:3000 for the instructions or /demo for the example schedule. Open /api/schedule to inspect the JSON. |
| Repository root | `node --test tests/*.cjs` | Check that every set has a valid time, a unique ID and identical records on both platforms. |

Use the historical mobile versions for this course. A current Expo Go installation may require a newer SDK. Keep any framework upgrade in its own pull request.

## Your assignment

Start with [the guided labs](lessons/field-guide.md). The starter implements a schedule, detail routes and a read-only web endpoint. Filtering, saved sets and the backend are student assignments. Deliver one reviewed pull request per milestone. Include what you changed, how you tested it and one screenshot from each affected platform.

## Where the stack comes from

| Team source | What to look at | Where you practice |
| --- | --- | --- |
| [Dillo Day 2026](https://github.com/mayfest/dilloday-app-2026) | package.json pins React Native 0.76.9 and React 18.3.1 and selects Expo Router. The app directory contains tabs, map and detail screens. Babel and Metro configure NativeWind. | Mobile schedule and detail screens, labs 1–3 |
| [Dillo backend initialization](https://github.com/mayfest/dilloday-app-2026/blob/main/lib/app.ts) | Firebase Auth, Firestore and AsyncStorage for native auth persistence | Lab 4, with emulator data only |
| [Dillo CI](https://github.com/mayfest/dilloday-app-2026/blob/main/.github/workflows/lint.yml) and [EAS profiles](https://github.com/mayfest/dilloday-app-2026/blob/main/eas.json) | Node 20, npm ci, Prettier and ESLint on PRs. Development, simulator, internal preview and store builds have different audiences. The manifest also configures Jest Expo. | Lab 6 and release walkthrough |
| [Mayfest learning app](https://github.com/mayfest/mayfest-learning-app) | Next.js App Router, TypeScript, Tailwind, Drizzle/Postgres, Supabase and NextAuth with Spotify | Web starter and lab 5 |

NativeWind is configured in the mobile starter. The web starter uses ordinary CSS so that the Tailwind migration is a discrete exercise. Firebase, maps, notifications and production deployment are follow-on exercises. Nothing here links to the festival’s live services.

## Design and testing walkthrough

Open /instructions/getting-started/design-and-testing for the worked example. The website begins with course instructions; /demo opens the interactive schedule. From the repository root, run `node --test tests/*.cjs` for the fixture and behavior tests. With Next.js running, run `MAYFEST_BASE_URL=http://localhost:3000 node --test tests/http.mjs` to check the routes. Change the port when your dev server uses another one.

## Mobile app workshop

Start at /instructions/mobile-workshop/xcode for the iPhone simulator lab. Continue to /instructions/mobile-workshop/css for the interactive box model. The final three lessons walk through tab navigation, a venue map and announcements using the Dillo Day 2026 code as a reference. The starter remains small so students implement those features themselves.

## Grade student work

Open /autograder to grade two independent milestones. The server calls a student-owned Vercel preview for the ten-point schedule and search rubric. For the six-point test-design exercise, it executes submitted input/expected-output examples against the reference stage filter and six deliberately faulty implementations. The optional local report is diagnostic only. Reviewers should rerun the submitted examples or the exact deployment URL before recording a grade. No grades or student identities are stored.
