# Build your field guide

## 1. Ship your first schedule change

Create a branch with `git switch -c your-name/stage-filter`. Run both apps before editing. Add a fourth fictional set to both schedule.json files. Read the root test, then deliberately duplicate an ID and run it again. Explain why two artists with the same ID could lead to the wrong detail screen. Restore the unique ID before committing.

**Done when** the new set is reachable on both platforms, the data tests pass, and the PR explains why the route uses an ID rather than an artist name.

## 2. Build an interactive React Native screen

Open mobile/app/index.tsx. A component renders a view from data. Props carry data into a component, while state remembers a choice between renders. Extract a SetRow component that receives one show. Give the parent a selected stage using useState. Render an All button and one Pressable per distinct stage. Derive the visible rows from the selected stage during render. Use NativeWind for spacing and a selected label that remains understandable without color.

**Try it** Select North Tent. Only Paper Moons should appear with the original fixtures. Select All to restore the list. Open a set and go back. Extract the filter into a pure function and test All, one stage and a stage with no matches.

## 3. Save a set across launches

Open mobile/app/event/[id].tsx. Add Save and Remove actions. Store a JSON array of set IDs under a training-specific AsyncStorage key. Read it on mount, wait for that read before enabling changes, and recover from a missing or malformed value. If multiple screens need the list, move ownership into a context above the Stack. Compare the structure with contexts/ and hooks/ in the Dillo repo.

**Try it** Save a set, close and reopen the app, then remove it. It should appear only once after repeated taps. A failed write should show a retry action. Use a Jest Expo test with mocked storage to cover a rejected write.

## 4. Load schedule changes with Firestore

Keep the fixture as a fallback. In a training-only Firebase project use the Firestore and Auth emulators. From mobile install the Firebase JS SDK version used by Dillo (`npm install firebase@11`). Initialize it in a separate module. Connect to the emulators before performing reads and use a simulator-reachable host. Seed a shows collection with the fixture IDs as document IDs. Subscribe to it from a hook and return the unsubscribe function from useEffect. Render loading, empty, data and error states separately.

For an auth exercise, sign in as one emulator user and store favorites under users/{uid}/favorites. Write rules allowing only the matching uid to read or write that user's favorites. Sign in as a second emulator user and show that the first user's favorites are inaccessible.

**Try it** Change a stage in the emulator. The screen should update without a reload. Stop the emulator and demonstrate the fallback. Never import the Dillo Firebase configuration or credentials.

## 5. Build the companion website

Follow one record from web/schedule.json through app/page.tsx, app/event/[id]/page.tsx and app/api/schedule/route.ts. The list is a server component. Extract a client component with a “use client” directive for the interactive filter. Pass in the shows as props. Keep the detail page server-rendered. Add a stage query parameter to the GET handler using the request URL. Return an empty array for an unknown stage.

**Try it** Open /event/lake directly, /event/missing for a 404 and /api/schedule?stage=North%20Tent for one stage. Tab through every link and filter without a mouse. Port a single style to Tailwind and compare it to the equivalent NativeWind class on mobile.

**Database extension** Replace the JSON read behind the route with a Drizzle select on a local Postgres or disposable Supabase database. Model id as the primary key, generate a migration, seed the fictional artists and verify the endpoint still returns the same fields. Keep DATABASE_URL server-only. Compare this boundary with Firestore client rules. For a sign-in extension, study the original learning app's NextAuth provider and protect a saved-sets page using a development account.

## 6. Review and release

Run typecheck in each app, the fixture tests at the root, and npm run build in web. Check the Dillo workflow linked in the README. Add a formatting check with Prettier and a lint check with ESLint to the training workflow in your PR. Demonstrate that a deliberately failing change is caught, then fix it. Have a teammate reproduce the README steps from a clean clone.

Read the Dillo EAS profiles. Identify the simulator build, the internal preview and the store release. Explain which one a reviewer should receive and why. Prepare an eas.json for a separate training project and a Vercel preview plan for the web app. No store submission or production deployment is part of this assignment.

**Optional festival features** Compare app/(tabs)/map.tsx and lib/notifications.ts in the Dillo app. Add a map pin for one fictional stage or a device-local set reminder. Handle denied permission and demonstrate that the schedule still works.
