# VibeTrip

**Plan outings that match your mood.** VibeTrip is a React web app for tourism and entertainment in Saudi Arabia. It suggests real
places based on your **mood, city, available time and budget**, shows the **live weather**, and lets you **create or join small
groups** that meet in public places.

- **Live website:** https://vipe-trip.netlify.app
- **Source code:** https://github.com/mawadda11/VibeTrip.git
- **Demo video:** 

University group project by Tarafh Al-Akor, Amal Al-Juhani, Mawaddah Al-Subhi and Ghaida Hadi.

![VibeTrip home page](docs/screenshots/desktop-home.jpg)

---

## The problem and our solution

Choosing where to go takes time, especially with a limited budget or without friends who like the same activities. VibeTrip starts
with how you feel (**Relax, Adventure, Fun or Culture**), finds suitable places, tells you whether it is a good day to be
outdoors, and helps you go alone or with a small group.

## Features

| Feature | What you can do |
|---|---|
| **Accounts** | Register, log in and log out. You stay signed in after a reload. Private pages send visitors to Login and back again. |
| **Explore places** | Search real places in 8 Saudi cities by mood, budget, available time, category, or English/Arabic name. |
| **Live weather** | See current weather with indoor or outdoor advice and the reason. On an "indoor day", indoor places come first. |
| **Saved plans** | Save a place, then add a date and a private note. |
| **Mood groups** | Create a group for 2–10 people with a date, time and public meeting place. Search and filter groups. |
| **Join requests** | Ask to join or withdraw. Only the organizer can accept or decline, edit or cancel. A group can never be overfilled. |
| **Profile and privacy** | Edit your profile and see your plans, groups and requests. Profiles are private. You choose whether organizers see your city and favourite moods. |

**What makes it different:** searching by mood, weather-aware suggestions, small groups that meet only in public places, and honest
information. Estimates are labelled "Est.", and a place without a verified photo gets a drawing labelled "not a photo".

## Screenshots

Taken on the live website on 13 December 2026 with temporary demo accounts. Netlify's "Powered by Netlify" badge, which appears on
the live site, was hidden so that it does not cover the pages. All pictures are in [docs/screenshots](docs/screenshots).

| Explore: filters and live weather | Explore: places |
|---|---|
| ![Explore filters and weather](docs/screenshots/desktop-explore.jpg) | ![Explore results](docs/screenshots/desktop-explore-results.jpg) |
| **Groups** | **Join requests (organizer only)** |
| ![Groups page](docs/screenshots/desktop-groups.jpg) | ![Join requests](docs/screenshots/desktop-group-join-requests.jpg) |
| **Create a group: public meeting places** | **Profile, saved plans and privacy** |
| ![Meeting place suggestions](docs/screenshots/desktop-create-group-meeting-place.jpg) | ![Profile page](docs/screenshots/desktop-profile.jpg) |

| Home (phone) | Explore (phone) | Places (phone) | Group (phone) | Profile (phone) |
|---|---|---|---|---|
| ![Home on a phone](docs/screenshots/mobile-home.jpg) | ![Explore on a phone](docs/screenshots/mobile-explore.jpg) | ![Places on a phone](docs/screenshots/mobile-explore-results.jpg) | ![Group on a phone](docs/screenshots/mobile-group-details.jpg) | ![Profile on a phone](docs/screenshots/mobile-profile.jpg) |

## Technology

| Part | Used for |
|---|---|
| React 19 + Vite 8 | User interface and build (JavaScript) |
| React Router 7 | Pages, protected routes |
| React Hooks + Context API | State, signed-in user |
| CSS3 | Responsive design, no CSS framework |
| `fetch()` | All API requests, in `src/services/` |
| Firebase Authentication | Accounts and passwords |
| Cloud Firestore | Profiles, saved plans, groups and join requests, protected by `firestore.rules` |
| Geoapify API | City positions and places (OpenStreetMap data) |
| OpenWeather API | Current weather |
| Wikidata and Wikimedia Commons | Place photos with author and licence |
| Netlify | Hosting |

---

## Installation

**You need:** Node.js 22.12 or newer, and free accounts at [Firebase](https://console.firebase.google.com),
[Geoapify](https://myprojects.geoapify.com) and [OpenWeather](https://home.openweathermap.org).

**1. Download the project**

```bash
git clone https://github.com/mawadda11/VibeTrip.git VibeTrip
cd VibeTrip
npm ci
```

**2. Add your keys.** Copy `.env.example` to `.env` and fill in the 8 values:
```bash
cp .env.example .env
```
- **Firebase:** create a project, add a Web app and copy its config values. Turn on **Authentication → Email/Password**, create a
  **Firestore Database**, and publish the contents of `firestore.rules` under **Firestore → Rules**.
- **Geoapify:** create a project and copy its API key.
- **OpenWeather:** copy your API key. A new key can take up to 2 hours to work.

Never commit `.env`. Git already ignores it.

**3. Start the app**
```bash
npm run dev        # http://localhost:5173
```

| Other commands | |
|---|---|
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Open the production build locally |
| `npm run lint` | Check the code |

To put it online, see [DEPLOYMENT.md](docs/DEPLOYMENT.md).

## How to use it

1. **Sign up** with a password of at least 8 characters, with letters and numbers.
2. **Explore:** choose a mood and a city. Narrow the list by budget, time, category or name. Read the weather card before you decide.
3. **Save** a place with the bookmark button. On **Profile**, add a date and a note.
4. **Create a group** on **Groups → Create Group**. Choose the mood, city, date, Saudi time, group size and a suggested public meeting
   place.
5. **Join a group:** open it and press **Request to Join**. The organizer accepts or declines. Follow the answer on the group page or
   on your Profile; reload to see a new status.
6. **Privacy:** on Profile, choose whether organizers can see your city and favourite moods.

---

## Test results

Reported results from 13 December 2026, in Microsoft Edge. Every suite removed its temporary accounts and data afterwards.

### Full run before deployment: 297 of 297 checks passed

| Suite | Passed |
|---|---|
| Firestore rules: profiles and saved plans | 39/39 |
| Firestore rules: groups and join requests | 66/66 |
| Accounts and protected pages | 18/18 |
| Explore (8 cities × 4 moods) | 27/27 |
| Profile and saved plans | 17/17 |
| Groups, with 5 accounts | 51/51 |
| Responsive design and accessibility (10 pages × 5 screen widths) | 34/34 |
| Edge cases: privacy, offline, broken photos | 11/11 |
| Unit tests | 34/34 |
| **Total** | **297/297** |

### Repeated on the live website

| Suite | Passed |
|---|---|
| Accounts, Explore, Profile, Responsive and accessibility, Edge cases | 107/107 |
| Firestore rules (the same database the live site uses) | 105/105 |
| Groups: create, find, request, accept, see on Profile, cancel (separate check with 2 accounts) | 11/11 |

The 51-check Groups suite cannot finish on a deployed site. Its first 24 checks passed there; the next one loads a source file that
only the development server provides. The complete suite passed before deployment.

Lint is clean and the production build has no warnings. The JavaScript and CSS on the live site are identical to that build.

**Not tested yet:** a real screen reader, a real phone, and browsers other than Edge.

### Performance

| Production build | Before | After | Change |
|---|---|---|---|
| Main JavaScript file (gzip) | 291 KB | 128 KB | −56% |
| Home on a phone: total download | 1,853 KB | 808 KB | −56% |
| Home on a phone: images | 1,299 KB | 413 KB | −68% |
| Home on a phone: main content visible (LCP) | 12.7 s | 5.1 s | −60% |
| Home on desktop: total download | 2,170 KB | 707 KB | −67% |
| Home on desktop: LCP | 14.1 s | 4.9 s | −65% |
| Login on a phone: LCP | 7.5 s | 3.8 s | −49% |
| API requests in the same Explore session | 16 | 7 | −56% |

Measured before deployment on a simulated slow 4G connection with a 4x slower processor (median of 3 runs). Use the numbers to
compare versions; they are not the loading times of the live site.

### Run the tests yourself
The tests read your `.env` and use temporary `@example.com` accounts. Browser tests use the Edge (Windows) or Chrome already on your
computer.
```bash
npm run test:unit    # fast, no internet needed
npm run test:rules   # database rules (publish firestore.rules first)
npm run dev          # keep this running in another terminal, then:
npm run test:e2e     # all browser and rules suites; set E2E_FULL=1 for all 8 cities x 4 moods
npm run build        # then:
npm run measure      # performance
```
To test by hand, follow [MANUAL_TEST_CHECKLIST.md](docs/MANUAL_TEST_CHECKLIST.md).

---

## Known limits

- Cost and visit time are estimates by type of place, not real prices. Map data comes from OpenStreetMap and can be out of date.
- Only about 4% of places have a linked photo. The others show a labelled drawing.
- No live updates or notifications: reload to see a request's new status.
- Members cannot leave a group, and organizers cannot remove an accepted member.
- Eight cities: Riyadh, Jeddah, Makkah, Madinah, Dammam, Abha, Taif and AlUla.

## Team and contributions

VibeTrip was developed as a collaborative group project. The workload across the five development phases was distributed equally among the four team members. Responsibilities were shared throughout the project, rather than assigning one fixed role to each member.

### Team members

- Tarafh Al-Akor
- Amal Al-Juhani
- Mawaddah Al-Subhi
- Ghaida Hadi

### Development phases

| Phase | Scope of work |
|---|---|
| Phase 1 | Project foundation and API integration |
| Phase 2 | UI/UX and core features |
| Phase 3 | Social groups and membership management |
| Phase 4 | Testing, performance optimization and deployment |
| Phase 5 | Final documentation and delivery preparation |

The phases were divided collaboratively to maintain an equal distribution of work among team members.

## Project structure

```
src/pages/        one file per page
src/components/   reusable parts, grouped by feature
src/services/     all Firebase and API requests
src/context/      signed-in user (Context API)
src/hooks/        shared logic (saved plans, groups, weather)
src/utils/        validation, filters, dates, weather advice
src/styles/       colours, spacing and shared styles
firestore.rules   database security rules
tests/            unit, browser, rules and performance tests
public/           static assets and deployment configuration
docs/             technical documentation, requirements, screenshots and original photos
```

| Document | Content |
|---|---|
| [REQUIREMENTS.md](docs/REQUIREMENTS.md) | Every requirement and its status |
| [IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) | Phases, decisions and bugs fixed |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | The Netlify deployment |
| [HANDOVER.md](docs/HANDOVER.md) | Guide for team members |
| [MANUAL_TEST_CHECKLIST.md](docs/MANUAL_TEST_CHECKLIST.md) | Manual testing procedures |

## Credits

Initial UI mockups were created using Google Stitch; AI-assisted development tools supported implementation, testing and documentation.

Photos are from Wikimedia Commons under free licences; authors and licences are on the app's
[Photo credits](https://vipe-trip.netlify.app/credits) page. Drawings on place cards are our own. Place data © OpenStreetMap
contributors, via Geoapify. Weather data from OpenWeather. Icons from Lucide.

