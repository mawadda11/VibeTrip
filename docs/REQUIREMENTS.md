# VibeTrip — Requirements Checklist

Legend: `[x]` done and verified · `[~]` foundation in place, needs completion · `[ ]` not started.
Sources: instructor project guidelines (screenshots) and the VibeTrip proposal (`docs/requirements/`).

## 1. Instructor core requirements (mandatory)

### User Authentication
- [x] User registration (Firebase email/password) with validation — verified end-to-end
- [x] Login system (friendly errors, redirect back to requested page) — verified
- [x] Secure password handling (delegated to Firebase Auth; never stored by the app)
- [x] Session management (session survives page reload) — verified
- [x] User profile management (view + edit name, city, bio, favorite moods, privacy toggles) — verified (profile E2E 17/17)
- [x] Logout — verified

### Protected Routes
- [x] Route protection based on authentication (`ProtectedRoute`)
- [x] Redirect unauthenticated users to `/login` (and back after login)
- [x] Role-based access control: only the organizer can accept/decline requests, edit or cancel the group;
      enforced in `firestore.rules` and verified with 4–5 separate accounts (Phase 3)
- [x] Proper navigation guards (`GuestRoute` keeps signed-in users away from login/register)

### External API Integration
- [x] Geoapify Places + Geocoding API — verified live for 4 moods × 8 Saudi cities (all return results)
- [x] OpenWeather Current Weather API (by coordinates) — verified live for all 8 Saudi cities
- [x] Error handling for API calls — verified: network failure, 400, 401 invalid key, 429 rate limit, city not found; one API failing does not hide the other
- [x] Loading states and user feedback — verified (spinner, disabled "Searching..." button)
- [x] Data processing and display (places → cards with English/local name + matched category; weather → temp, feels-like, humidity, wind, indoor/outdoor advice)

## 2. Instructor technical specifications
- [x] React (latest), React Router, CSS3, Hooks + Context API, fetch()
- [x] Well-organized component hierarchy and folder structure
- [x] Separate files for components, styles and utilities
- [x] Clear naming conventions, modular reusable components
- [x] Clean, readable, well-commented code — every source file has explanatory comments; lint is clean
- [x] Proper error handling — API, Firebase, offline, broken photos and failed page downloads; verified
- [x] Responsive design — all 10 pages verified at 320, 390, 768, 1024 and 1366px without horizontal overflow
- [x] Performance optimization — pages load on demand, main JavaScript 291 → 128 KB (gzip), WebP photos in several sizes,
      request cache; results in IMPLEMENTATION_PLAN.md
- [x] Accessibility considerations — no problems found by axe-core (WCAG 2.1 A/AA) on any page; keyboard, focus, skip link,
      page titles and reduced motion checked; repeated on the live site. Not yet tested with a real screen reader
- [x] Form validation (auth, profile, saved-plan and create/edit group forms; inline errors + focus on first error)
- [x] Loading indicators
- [x] Error messages and user feedback
- [x] Search and filtering capabilities — place text search (English/Arabic), mood, city, budget, time, category; verified
- [x] Data persistence (Firestore): profiles, saved plans, groups and join requests verified.
      Published rules verified again on 2026-12-13: **105/105** (39 for profiles and plans, 66 for groups and join requests)

## 3. Proposal features (VibeTrip-specific)
- [x] User accounts: register, log in, log out, profile editing — verified
- [x] Mood selection: Relax, Adventure, Fun, Culture (Home → Explore preselects mood)
- [x] Personalized outing suggestions by **mood, city, available time and budget** — time sets the search radius and max visit length;
      budget uses estimated cost tiers per category (labelled "Est.", not real prices) — verified
- [x] Social mood groups: create group with mood, city, date + time (Saudi time), max participants (2–10), description — verified
- [x] Find and join groups: browse, search, filter by mood/city/date/availability, see spots left, request to join
      (one request per group, withdraw while pending) — verified
- [x] Organizer accepts or declines join requests; accepting adds the member atomically (transaction), never beyond
      capacity, even with concurrent approvals for the last spot — verified
- [x] Group meeting suggestions: public venues from Geoapify per city + mood (8 cities × 4 moods checked), map link,
      private/restricted places and playgrounds excluded, no guarantee claimed — verified
- [x] Saved plans: save/unsave from Explore; view, set date, add note and remove on Profile — verified
- [x] View groups the user created (with pending counts), joined, and their join requests with status — verified
- [x] Weather information with indoor/outdoor recommendation and reason (heat, cold, wind, dust, sand, rain…) — verified
- [x] Search and filters for places and groups — verified
- [x] Privacy: profiles/plans private (owner-only rules, `isPublic` forced false), email shown only to its owner,
      no live location used; public meeting places only; join requests private to requester + organizer;
      city/favourite moods shared with organizers only when the user opts in — verified

## 4. Pages (proposal §7)
- [x] Home — hero, mood cards, featured destinations (licensed photos + live weather), how it works, groups teaser (no fake groups)
- [x] Explore — search, mood/city/budget/time/category filters, weather card, place cards with estimates, map link, save
- [x] Groups — real groups, search, filters, status (Open/Full), spots left, organizer, Create Group
- [x] Create Group — validated form with public meeting place picker
- [x] Group Details — role-based panel (organizer / participant / requester / visitor), participants, meeting place,
      organizer-only requests, edit and cancel
- [x] Profile — details, edit form, saved plans, privacy settings, created groups, joined groups, my join requests
- [x] Login / Register / 404 / Photo credits (redesigned in Phase 2)

## 5. Final deliverables (Week 15)
- [~] GitHub repository with complete source code and README — public at https://github.com/ghaidaAlhady/Vipe-Trip;
      the Phase 5 README and documents still have to be committed and pushed
- [x] Live demo deployed on Netlify: https://vipe-trip.netlify.app — checked on 2026-12-13 (107/107 browser checks,
      and the group workflow 11/11; details in IMPLEMENTATION_PLAN.md → Phase 5)
- [x] Documentation: installation and usage instructions, screenshots and test results in `README.md`
- [ ] Video demo (5–10 minutes) — script ready: `DEMO_VIDEO_SCRIPT.md`
- [ ] Live presentation in class — outline and practice questions ready: `PRESENTATION_OUTLINE.md`, `INSTRUCTOR_QA.md`
- [ ] Individual contributions documented — the team fills in the table in `README.md`

## 6. Points to confirm with the instructor
- [ ] **Team size:** the guidelines say 2–3 students; our proposal lists four members.
- [ ] **Roles:** the guidelines ask for team roles in the proposal; ours lists only names. The README has a table for them.

Small differences from the proposal: mockups were made in Google Stitch instead of Figma (the guidelines allow both), and
matching groups are found on the Groups page with its own filters, not next to the places on Explore.
