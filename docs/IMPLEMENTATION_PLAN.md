# VibeTrip — Implementation Plan

Phases follow the proposal timeline (Weeks 11–15). Update the status column as work progresses.

| Phase | Week | Focus | Status |
|---|---|---|---|
| 1. Foundation | 11 | Project setup, routing, auth, API services | ✅ Done — all integrations verified (2026-12-11) |
| 2. Design system, places & profile | 12 | Approved Stitch design, filters, saved plans, profile | ✅ Done — approved (2026-12-11) |
| 3. Social groups | 13 | Groups, join requests, meeting places, profile groups | ✅ Done (2026-12-12) |
| 4. Quality & deployment | 14 | Responsive/a11y audit, performance, deploy | ✅ Done — deployed to Netlify (2026-12-13): https://vipe-trip.netlify.app |
| 5. Delivery | 15 | README, video, presentation, final fixes | 🔄 Documents ready; video, presentation and contributions are left for the team |

## Phase 1 — Foundation ✅
- [x] Analyse proposal + instructor requirements; write CLAUDE.md, REQUIREMENTS.md, this plan
- [x] Vite + React (JavaScript) project; dependencies: react-router-dom, firebase
- [x] Folder structure (components/pages/services/context/hooks/utils/config/styles)
- [x] React Router with shared Layout, Navbar (responsive), Footer, 404
- [x] ProtectedRoute + GuestRoute navigation guards with redirect-back
- [x] AuthProvider (Context API) + `useAuth` hook; Firebase config guarded when keys are missing
- [x] Register / Login / Logout with validation, loading and friendly errors
- [x] Firestore `users` profile document created on sign-up (private by default)
- [x] Geoapify + OpenWeather services with shared `fetchJson` error handling
- [x] Basic Explore page (mood + city → places + weather) to prove integration
- [x] `.env.example`, `.gitignore`, `firestore.rules`, `vercel.json`, `public/_redirects`
- [x] Git initialised; lint + build + dev server verified
- [x] Firebase project, Email/Password auth, Firestore (production mode) + rules — verified with a 21-check browser test (2026-12-11)
- [x] Geoapify key added; mood categories tuned and verified across 8 Saudi cities (2026-12-11)
- [x] OpenWeather key added; weather by coordinates verified live for all 8 cities (2026-12-11)
- [x] Indoor/outdoor advice (`utils/weatherAdvice.js`) — 19 rule tests incl. boundaries; indoor card verified in UI
- [x] Explore end-to-end: 4 moods × 8 cities with places + weather; loading states; error handling
      (network, 400, 401, 429, geocode failure, one API failing alone); 390px mobile layout

### Phase 1 verification summary (2026-12-11)
| Suite | Result |
|---|---|
| Auth + Firestore browser test (register, login, logout, session, guards, profile doc, rules) | 21/21 |
| Explore browser test (places + weather, loading, errors, mobile) | 14/14 |
| Weather advice rule tests | 19/19 |
| `npm run lint` / `npm run build` | clean / passes (bundle-size warning only) |

## Phase 2 — Design system, personalized suggestions, saved plans & profile (Week 12)
Goal: apply the approved Google Stitch design and complete "personalized outing suggestions"
(mood + city + **time + budget**), saved plans and the instructor's **profile management** requirement.
- [x] Stitch designs organised in `designs/` (9 screenshots + exported HTML); design direction recorded in CLAUDE.md
- [x] Design system in `global.css`: brand + mood tokens, type scale, radii, buttons, chips, badges, forms,
      Plus Jakarta Sans / Spline Sans Mono / Noto Sans Arabic, Lucide icons (`lucide-react`) instead of emojis
- [x] Shared components: BrandLogo, Button, MoodIcon, MoodBadge, FormField (icon + hint), Alert, Toggle, PhotoCredit, ComingSoon
- [x] Auth-aware Navbar (avatar + logout when signed in, Log in / Get started for guests) and Footer with photo credits
- [x] Redesigned Home, Login, Register (split layout with photo), Explore, Profile, 404; new `/credits` page
- [x] Licensed Saudi photos (Wikimedia Commons, CC BY / CC0) with on-image credit + credits page;
      place photos only from the place's own Wikidata image, otherwise a labelled generic illustration
- [x] **Profile management**: edit name (also updates Firebase Auth), city, bio, favorite moods; privacy toggles;
      validation; profile doc created/normalised for older accounts
- [x] **Available time filter**: any / ≤2 h / half day / full day → search radius + max estimated visit length
- [x] **Budget filter** (any / free / ≤50 SAR / ≤150 SAR) using per-category cost **estimates** (`utils/placeInfo.js`)
- [x] **Weather-aware suggestions**: on "Indoor day" indoor places are listed first and an alert explains why
- [x] **Search & filter within results**: name search (English/Arabic, diacritics ignored), category chips;
      results keep Geoapify's nearest-first order
- [x] **Place details**: indoor/outdoor, est. cost, est. visit time, distance from city centre, OpenStreetMap link
- [x] **Saved plans** in Firestore `plans` (id `<uid>_<placeId>`): save/unsave on Explore; date, note, remove on Profile
- [x] `firestore.rules` tightened (field types/lengths, allowed keys, private profiles, plan edits limited to date + note)
- [x] Rules published and verified with two accounts: **31/31** (2026-12-11)
- [x] Hardening after review: timestamps must be server time (`request.time`), legacy `favoriteMood` limited,
      groups/requests locked (`allow read, write: if false`) until Phase 3 — 8 new checks added
- [x] Hardened rules republished and verified: **39/39** (2026-12-11)
- [x] Bug found by the rules regression: profile auto-create raced with itself (React dev double effect / two tabs)
      and was denied under the new rules → `getOrCreateUserProfile` now uses a Firestore transaction
- [x] Test cleanup is self-verifying: every suite prints `CLEANUP OK` only when the account, profile and plans are gone
- [x] **Data-quality fixes**: holy-mosque zones, religious sites, roundabouts/hospitals/toilets excluded; duplicates removed
- [ ] Free-text city search — deferred (preset list of 8 cities is reliable; revisit in Phase 4 if time allows)
- [x] Tests saved in `tests/` (no credentials; .env read at runtime): auth, explore, profile, rules, unit, screenshots

### Phase 2 verification summary (2026-12-11, Edge, desktop 1366px + mobile 390px)
| Suite | Result |
|---|---|
| Auth regression (register, validation, login, logout, session, guards, auth-aware navbar, mobile) | 18/18 |
| Explore (`E2E_FULL=1`: 4 moods × 8 cities, search, budget/time/category filters, weather, save, mobile) | 27/27 |
| Profile (edit + validation, Auth name sync, privacy toggles, saved plan date/note/remove, Firestore checks, mobile) | 17/17 |
| Unit tests (validators, weather advice, place estimates/filters) | 16/16 |
| Firestore rules, two accounts (`npm run test:rules`) | **39/39** with the hardened rules published |
| Test-data cleanup (every suite) | `CLEANUP OK` for every account in every suite; leftover `groups/rules-test-group` (from the old open group rules) deleted in the console |
| `npm run lint` / `npm run build` | clean / passes (bundle-size warning only) |

## Phase 3 — Social mood groups (Week 13)
- [x] `groupService.js`: create, list, get, edit, cancel groups; join requests in a top-level `joinRequests`
      collection (id `<groupId>_<uid>` = no duplicates, no index needed); accept runs in a Firestore transaction
- [x] Create Group form (title, description, mood, city, date + time in Saudi time, 2–10 participants,
      public meeting place) with validation mirrored in the rules; organizer = first participant
- [x] Groups page: real Firestore groups, search (title/description), mood/city/date/availability filters,
      Open/Full status, spots left, organizer name, loading/empty/error states with retry
- [x] Group Details: role-based panel (organizer / participant / requester / visitor), participants (display names
      only), public meeting place + map link + disclaimer, organizer-only requests with Accept/Decline,
      edit (capacity ≥ members) and cancel (with confirmation)
- [x] Meeting place suggestions: Geoapify public venues per mood (parks, museums, malls, cinemas…) with cafés/malls
      as fallback; stricter exclusions (private/restricted access, children's playgrounds, holy-mosque zones…)
- [x] Profile: created groups (+ pending counts), joined groups, my join requests with status
- [x] Privacy toggles now apply: city and favourite moods are shared with the organizer only if switched on
- [x] `firestore.rules` for groups + join requests published (2026-12-12) and verified (66 checks)
- [x] Tests: `groups-rules.test.mjs` (4 accounts), `groups.test.mjs` (5 accounts, UI), `tests/unit/groups.test.mjs`;
      cleanup removes and verifies test groups/requests

### Phase 3 verification summary (2026-12-12, Edge, desktop 1366px + mobile 390px)
| Suite | Result |
|---|---|
| Firestore rules — profiles & plans (`rules.test.mjs`, 3 group-lock checks converted to Phase 3 checks) | 39/39 |
| Firestore rules — groups & join requests (`groups-rules.test.mjs`, 4 accounts) | 66/66 |
| Groups workflow in the browser (`groups.test.mjs`, 5 accounts) | 51/51 |
| Auth regression | 18/18 |
| Explore regression (`E2E_FULL=1`, 4 moods × 8 cities) | 27/27 |
| Profile & saved plans regression | 17/17 |
| Unit tests (validators, weather, places, groups) | 21/21 |
| Meeting-place suggestions, 8 cities × 4 moods (manual script) | 32/32 return 2–8 public venues |
| `npm run lint` / `npm run build` | clean / passes (bundle-size warning only) |
| Test-data cleanup (every account in every suite) | 15/15 accounts `CLEANUP OK`, 0 failures — accounts, profiles, plans, groups and requests removed and verified |
| Full run: `E2E_FULL=1 npm run test:e2e` (all 6 suites in one run) | 6/6 suites pass — 218/218 checks |

### Phase 3 issues found and fixed during testing
- Race for the last spot: the losing approval was rejected by the rules with a generic "permission" message →
  `acceptRequest` now re-reads the group and says "This group is full". (Capacity was never exceeded.)
- Meeting places: cafés crowded out museums/parks → mood venues first, cafés/malls only as fallback;
  duplicates (one venue mapped several times) are now removed before counting.
- Vite served an empty module after a page file was rewritten while the dev server was running → re-saved the file.

### Phase 3 known limitations
- No live updates or notifications: a requester sees a new status when they open the group or their Profile.
- Members cannot leave a group and organizers cannot remove an accepted member (not required; possible extension).
- Participant display names are visible to every signed-in user who opens the group (users are told this before
  requesting); emails, cities and other profile fields are never shown to other users.
- The organizer's name is saved when the group is created and does not change if they rename their profile later.
- Meeting places can only be chosen from the suggestions (by design, to keep them public); small cities (AlUla)
  have only 2–3 suggestions. Venue data comes from OpenStreetMap and may be outdated.
- The Groups page loads all active groups at once (fine for a class project; would need paging at scale).

## Phase 4 — Quality & deployment (Week 14)
- [x] Visual identity — done in Phase 2 from the approved Stitch designs
- [x] Pages load on demand (`React.lazy`); Firestore moved out of the main file and replaced by `firebase/firestore/lite`
- [x] Our photos served as WebP in several sizes (`ResponsivePhoto`); originals kept in `docs/photo-originals/`
- [x] Request cache for places, city positions, weather and photo data (`utils/requestCache.js`)
- [x] Place cards: distinct icon and drawing per category, clearly labelled "not a photo"; all images 2:1
- [x] Stricter photo checks (`utils/photoRules.js`) and more verified photos (Commons files linked on the map entry)
- [x] Responsive pass on all 10 pages at 320, 390, 768, 1024 and 1366 px
- [x] Accessibility audit: axe-core (WCAG 2.1 A/AA), keyboard, focus, page titles
- [x] `MANUAL_TEST_CHECKLIST.md`, `DEPLOYMENT.md`, caching and security headers for Vercel and Netlify
- [x] Deployed to Netlify with the environment variables: https://vipe-trip.netlify.app (2026-12-13)
- [ ] Team members run the manual checklist on the live site and sign it

### Phase 4 performance results (2026-12-13)
| Measured on the production build | Before | After | Change |
|---|---|---|---|
| Main JavaScript file (gzip) | 291 KB | 128 KB | −56% |
| Home on a phone: total download | 1,853 KB | 808 KB | −56% |
| Home on a phone: images | 1,299 KB | 413 KB | −68% |
| Home on a phone: main content visible (LCP) | 12.7 s | 5.1 s | −60% |
| Home on desktop: total download | 2,170 KB | 707 KB | −67% |
| Home on desktop: LCP | 14.1 s | 4.9 s | −65% |
| Login on a phone: LCP | 7.5 s | 3.8 s | −49% |
| API requests in the same Explore session | 16 | 7 | −56% |

Simulated slow 4G (1.6 Mbit/s, 150 ms) and a 4x slower processor; median of 3 runs; `npm run measure`.
Real connections are faster. Use the numbers to compare versions, not as real loading times.

### Phase 4 test results (2026-12-13, Edge)
| Suite | Result |
|---|---|
| Firestore rules: profiles and saved plans | 39/39 |
| Firestore rules: groups and join requests | 66/66 |
| Auth | 18/18 |
| Explore, all 8 cities × 4 moods (`E2E_FULL=1`) | 27/27 |
| Profile and saved plans | 17/17 |
| Groups workflow (5 accounts) | 51/51 |
| Responsive and accessibility (new, 10 pages × 5 widths, axe-core) | 34/34 |
| Edge cases (new: withdraw, privacy sharing, offline, broken photos) | 11/11 |
| Unit tests | 34/34 |
| **Total** | **297/297** |
| Auth, Profile, Explore, Responsive again on the production build | 95/95 |
| Lint / production build | clean / passes without warnings |

The baseline before Phase 4 was 238/239 on this computer (see the clock problem below). Every test account was
removed and verified (`CLEANUP OK`).

### Phase 4 bugs found and fixed
- **Wrong photos:** some map entries link to a Wikidata item that is not the place. The Uhud site could show a painting
  depicting the Prophet (peace be upon him), and aircraft exhibits showed another airline's plane.
- A mood or city chosen on Home was lost when the visitor had to log in first, and sign-up always opened Explore.
- New pages opened scrolled down, and the browser tab title never changed.
- Saved plans: **Cancel** kept the discarded text, and a plan with a past date could not get a new note.
- Sports pitches were labelled "Indoor"; gyms, public art, viewpoints and aircraft had vague labels.
- The focus outline was too faint on the cream background, and the "off" privacy switch was hard to see.
- Home on tablets showed one huge photo per row; on phones the photo credit covered the **Find Groups** button.
- If a page file could not be downloaded, the app would have been blank; now there is a message with **Reload page**.
- Small cities with duplicate results now get the extra fallback places they were missing.
- `npm run test:unit` failed on newer Node versions.
- The expired-group rules test used the computer's clock (17 s fast here) instead of the server's. The rule was correct.

## Phase 5 — Delivery (Week 15)
- [x] README: live link, overview, features, technology, screenshots, installation, usage, test results
- [x] `docs/screenshots/`: 13 desktop and 13 mobile screenshots of the live site, with temporary demo accounts only
- [x] `DEPLOYMENT.md`, `HANDOVER.md`, `REQUIREMENTS.md` updated for the Netlify deployment
- [x] `FINAL_SUBMISSION_CHECKLIST.md`, `DEMO_VIDEO_SCRIPT.md`, `PRESENTATION_OUTLINE.md`, `INSTRUCTOR_QA.md`
- [ ] Team roles and individual contributions in the README (only the team can write these)
- [ ] Record the 5–10 minute demo video and add its link to the README
- [ ] Make the slides, rehearse and present in class
- [ ] Confirm the team size with the instructor (guidelines: 2–3 students; proposal: 4)

No application code, Firestore rules, keys or deployment settings changed in Phase 5.

### Phase 5 checks on the live site (2026-12-13, Edge)
All files built into `dist/assets` are identical on the live site and in the local build of commit `7c1794f`.

| Suite, run on https://vipe-trip.netlify.app | Result |
|---|---|
| Auth | 18/18 |
| Explore, all 8 cities × 4 moods (`E2E_FULL=1`) | 27/27 |
| Profile and saved plans | 17/17 |
| Responsive and accessibility | 34/34 |
| Edge cases | 11/11 |
| **Website suites that can finish on a deployed site** | **107/107** |
| Firestore rules (same Firebase project as the live site) | 105/105 |
| Groups workflow suite | First 24 checks pass, then it stops (see below) |
| Separate group check through the pages only (2 accounts) | 11/11 |

- **Why the Groups suite stops:** from its 25th check it imports files such as `/src/services/groupService.js` to call the app's own
  functions. Only the development server provides `/src`. This is a limit of the test, not a fault in the app. The complete suite
  passed 51/51 before deployment.
- **The separate group check** covered: create, search, request, pending, privacy sharing, accept, participant view, Profile and cancel.
- Unit tests (34/34), lint and the production build were repeated locally and pass.
- Every temporary account was removed and verified.

### Found on the live site
- Netlify shows a "Powered by Netlify" badge in the bottom right corner. On phones it can cover buttons until the user scrolls. It is
  added by Netlify and is not in our code. Nothing was changed; the team can look for an option in the Netlify project settings.
- On Netlify, a missing file under `/assets` or `/images` returns the app page (status 200) instead of a 404, because
  `public/_redirects` covers every address. Normal use is not affected.

## Known data limitations (Geoapify / OpenStreetMap)
- Many place names exist only in Arabic; we show the English name when available plus the local name.
- **Fixed in Phase 2:** Safa/Marwa "peaks" and Prophet's Mosque "gates" — places inside the two holy-mosque
  zones are skipped (except museums); `religion.*` categories excluded; roundabouts, hospitals and toilets
  excluded by name; duplicates (e.g. two "Kudu") removed by name.
- Some restaurants/cafés still appear in Relax via fallback in small cities — users can hide them with category chips.
- Cost, opening hours and visit length are **category estimates**, not real data (Geoapify free tier has no prices);
  the UI labels them "Est.".
- Only about 4% of places have a linked photo (48 of 1,122 checked on 2026-12-13), and some of those are rejected by the
  photo rules. All others show a labelled category illustration.
- Small cities (AlUla) have few results for some moods (3–4); fallback categories top them up.
- OpenWeather may name a location by district/region (e.g. "Al Khālidīyah", "Tabuk"); we display the user's chosen city.
- OpenWeather city-name lookup is unreliable ("Makkah" → 404, "AlUla" → Somalia), so we always use coordinates.

## Decisions log
- 2026-12-11: Weather is fetched by coordinates from Geoapify geocoding; Explore geocodes once, then loads places and weather in parallel.
- 2026-12-11: Indoor/outdoor rule uses feels-like 12–35°C, wind ≤ 10 m/s, and bad conditions (dust, sand, rain…).
- 2026-12-11: Moods use main + fallback Geoapify categories, 20 km radius, `conditions=named`.
  Avoided `tourism.attraction` (mostly street artwork) and generic `tourism.sights` as main categories.
- 2026-12-11: Auth actions (register/login/logout) live in AuthProvider; sign-up publishes the user only after display name + Firestore profile are saved.
- 2026-12-11: JavaScript (not TypeScript), plain CSS3, no UI framework — matches proposal and student audience.
- 2026-12-11: Protected pages: Explore, Groups, Create Group, Group Details, Profile. Public: Home, Login, Register.
- 2026-12-11: ~~Visual styles are placeholders until Phase 4~~ → replaced: approved Stitch design applied in Phase 2.
- 2026-12-11 (Phase 2): Plain CSS + design tokens (no Tailwind/UI framework); `lucide-react` added for icons only.
- 2026-12-11 (Phase 2): No fake data — no invented users, groups, ratings, prices or temperatures; estimates are labelled.
- 2026-12-11 (Phase 2): Photos only from Wikimedia Commons with a free licence and credit; a real place never gets an unrelated photo.
- 2026-12-11 (Phase 2): Password rule is now 8+ characters with letters and numbers.
- 2026-12-12 (Phase 3): Join requests live in a top-level `joinRequests/{groupId}_{uid}` collection (not a subcollection)
  so the Profile can list "my requests" without a collection-group index; the id makes duplicates impossible.
- 2026-12-12 (Phase 3): Group membership is stored on the group (`memberIds` + `memberNames`); the rules only allow
  adding a member together with accepting their pending request (`getAfter`), so counts can't be forged.
- 2026-12-12 (Phase 3): "Expired" and "Full" are computed from date and members, not stored; cancelled is stored (one way).
- 2026-12-12 (Phase 3): All group times are Saudi time (UTC+3, `Asia/Riyadh`) regardless of the viewer's device.
- 2026-12-12 (Phase 3): Organizers can only pick a meeting place from public-venue suggestions (no free-text addresses).
- 2026-12-11 (Phase 2): Browser tests use `playwright-core` with the system Edge/Chrome (no browser download);
  setup/cleanup uses Firebase REST with throwaway `@example.com` accounts.
- 2026-12-13 (Phase 4): `firebase/firestore/lite` instead of the full Firestore package: same database and rules, much
  smaller. If live updates are added, switch the imports back (see `config/firestore.js`).
- 2026-12-13 (Phase 4): When a photo is doubtful we show an illustration. Accuracy matters more than the number of photos.
- 2026-12-13 (Phase 4): `axe-core` added as a development-only dependency for accessibility tests.
