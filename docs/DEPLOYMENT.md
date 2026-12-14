# Deploying VibeTrip

VibeTrip is online on **Netlify**. This page describes the live deployment, how to update it, and how to deploy again from the start.

## The live deployment

| | |
|---|---|
| **Live website** | https://vipe-trip.netlify.app |
| **Host** | Netlify, free plan |
| **Repository** | https://github.com/ghaidaAlhady/Vipe-Trip, branch `main` |
| **Deployed** | 13 December 2026, the build of commit `7c1794f` |
| **Build** | `npm run build`, published folder `dist` |
| **Routing and headers** | `public/_redirects` and `public/_headers` |
| **Environment variables** | The 8 `VITE_` values (names in step 3) |
| **Netlify project owner** | _Team: add the name_ |
| **Update method** | _Team: confirm. Automatic after each push to `main`, or a manual upload of `dist`?_ |

**Checked on the live site (13 December 2026):**
- The built JavaScript and CSS files are identical to a local production build of the same commit.
- Opening `/explore` directly works, and signed-out visitors go to Login.
- Registering, logging in and out, places, weather, saved plans and the full group workflow work.
- The security headers are sent, and built files are cached for a year.
- Test results are in `IMPLEMENTATION_PLAN.md` → Phase 5.

**Not checked:** whether the Geoapify key is limited to our website, and whether the live domain is in Firebase's authorized domains
(email and password login works on the live site). See step 4.

### Update the live site
1. Run `npm run lint`, `npm run test:unit` and `npm run build`.
2. Commit and push to `main`. If Netlify is connected to GitHub, it builds and publishes the new version. If not, upload the new `dist`
   folder on the project's **Deploys** page.
3. After changing an environment variable in Netlify, start a new deploy. The values are built into the app.
4. Go through step 5 below.

---

## Deploy again from the start

Use these steps for a new site, or if the current one must be replaced.

**Before you start, you need:**
- the project in its own GitHub repository (step 1),
- the 8 values from your local `.env` file,
- access to the team's Firebase console, Geoapify project and OpenWeather account.

---

## 1. Put the project in its own repository

Run this inside the project folder (the one with `package.json`):

```bash
git rev-parse --show-toplevel
```

It must print **the project folder**. If it prints a parent folder, such as `C:/Users/<name>`, then your whole home
folder is a Git repository. **Do not run `git add` or `git push` there**: it could upload private files, saved
passwords and other projects. Use the team's shared repository instead:

1. Clone the team's GitHub repository into a new folder outside the old one.
2. Copy the project files into it. Leave out `node_modules`, `dist`, `test-results` and `.env`.
3. Run `git rev-parse --show-toplevel` again in the new folder.

Then check that no secrets will be committed:

```bash
git check-ignore .env dist node_modules test-results   # all four names must be printed
git status --short                                      # .env must NOT be listed
```

---

## 2. Check the build locally

```bash
npm ci
npm run lint
npm run test:unit
npm run build
npm run preview     # open the address it prints and click through the app
```

Use Node.js **22.12 or newer**.

---

## 3. Deploy to Netlify

1. Sign in at [netlify.com](https://www.netlify.com) with GitHub, add a new project and import the repository.
2. Set the build command to `npm run build` and the publish directory to `dist`.
3. Add these 8 environment variables with the values from your `.env`:

   | Name | Where the value comes from |
   |---|---|
   | `VITE_FIREBASE_API_KEY` | Firebase console → Project settings → Your apps |
   | `VITE_FIREBASE_AUTH_DOMAIN` | same |
   | `VITE_FIREBASE_PROJECT_ID` | same |
   | `VITE_FIREBASE_STORAGE_BUCKET` | same |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | same |
   | `VITE_FIREBASE_APP_ID` | same |
   | `VITE_GEOAPIFY_API_KEY` | Geoapify project → API keys |
   | `VITE_OPENWEATHER_API_KEY` | OpenWeather → API keys |

4. Deploy, and copy the address.

Values are built into the app, so after changing a variable you must **redeploy**.

`public/_redirects` (routing) and `public/_headers` (caching, security) are used automatically.

### Vercel instead (not used)
Import the repository at [vercel.com](https://vercel.com) and add the same 8 variables. `vercel.json` already sets the build command,
output folder, routing and headers.

---

## 4. Connect Firebase and the API keys

1. **Firebase → Authentication → Settings → Authorized domains:** add your live domain (without `https://`).
2. **Firestore rules:** the published rules are the ones in `firestore.rules`. Phase 4 did not change them, so there is
   nothing to publish.
3. **Limit the keys to your website.** Every `VITE_` value can be seen by visitors in the browser. That is normal for
   a web app, so protect the keys like this:

   | Key | How to protect it |
   |---|---|
   | Firebase | User data is protected by `firestore.rules`. You can also restrict the key to your domains in Google Cloud console → APIs & Services → Credentials → HTTP referrers. Include `http://localhost:5173/*`. |
   | Geoapify | Geoapify project → API key → allowed origins: your live domain and `http://localhost:5173` |
   | OpenWeather | Has no website restriction on the free plan. Watch its usage page, and create a new key if it is misused. |

   The automated tests call Firebase from Node, which sends no website address. **If you restrict the Firebase key,
   `npm run test:rules` and `npm run test:e2e` stop working** until you remove the restriction or use a second,
   unrestricted key locally.

---

## 5. Check the live site

- [ ] Home opens, with photos and live temperatures.
- [ ] Opening `/explore` directly in a new tab goes to Login, not to a 404 page.
- [ ] Registering, logging out and logging in work.
- [ ] Reloading on `/profile` keeps you signed in.
- [ ] Explore shows places and weather.
- [ ] Creating and cancelling a test group works.
- [ ] It works on a real phone.

Then run the full [MANUAL_TEST_CHECKLIST.md](MANUAL_TEST_CHECKLIST.md) and put the live link in `README.md`.

---

## What the hosting files do

| File | Purpose |
|---|---|
| `public/_redirects` (Netlify) | Every address that is not a file loads `index.html`, so React Router can show the page. A missing `/assets` or `/images` file also returns this page instead of a 404. |
| `public/_headers` (Netlify) | Built files are cached for a year (their names change with every build) and images for a week. Basic security headers are added. |
| `vercel.json` | The same for Vercel, except that missing `/assets` and `/images` files return a real 404. Not used by the live site. |

---

## Problems

| What you see | Reason and fix |
|---|---|
| "Firebase is not configured yet" on the live site | The variables are missing or misspelled. Add them and redeploy. |
| "The API key is missing or invalid" in Explore | Wrong Geoapify/OpenWeather key, or your domain is not in the allowed origins. New OpenWeather keys need up to 2 hours. |
| "Too many requests" | The free daily limit was reached. Wait, or check the usage page. |
| "This page could not be loaded" after a new deployment | The tab was open during the update. Press **Reload page**. |
| 404 when opening `/explore` directly | `_redirects` is missing from the published folder. It is copied from `public/` into `dist/` by `npm run build`. |
| A new version is broken | Netlify → **Deploys** → open the last good one and publish it again. |
| A "Powered by Netlify" badge covers a button on a phone | Netlify adds the badge; it is not in our code. Scroll, or look in the Netlify project settings for a way to hide it. |
