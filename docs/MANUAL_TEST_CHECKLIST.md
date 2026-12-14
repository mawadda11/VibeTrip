# VibeTrip — Manual Test Checklist

Use this to test the app by hand: before the demo, and again on the live site after deploying.

**Prepare:**
- Open http://localhost:5173 (after `npm run dev`) or the live address.
- You need **two accounts** for the group tests: one in a normal window (A) and one in a private window (B).
- Use made-up names and `@example.com` emails. Delete nothing that belongs to a teammate.

| Tester | Date | Browser / device | Result |
|---|---|---|---|
| | | | |

## 1. Accounts and protected pages
- [ ] Signed out, open `/profile`. You are sent to Login.
- [ ] Press **Log in** with empty fields. Errors appear and the cursor jumps to the email field.
- [ ] Register with password `abc`. It is refused with an explanation.
- [ ] Register correctly. Explore opens and your name is in the top bar.
- [ ] Reload the page. You are still signed in.
- [ ] Open `/login` while signed in. You are sent to Explore.
- [ ] Log out. Home opens and **Log in** is back.
- [ ] Log in with a wrong password. You see "Incorrect email or password."
- [ ] Signed out, click the **Fun** card on Home, then log in. Explore opens with **Fun** selected.
- [ ] Register again with the same email. You see "already exists".

## 2. Explore
- [ ] Places and the weather card load for Riyadh.
- [ ] Try each mood: Relax, Adventure, Fun, Culture. Each shows only its own places.
- [ ] Try all 8 cities. Places and weather change each time.
- [ ] Search by an English name, then by an Arabic name.
- [ ] Search for `zzzz`. An empty message with **Reset filters** appears, and the button works.
- [ ] Budget **Free only** shows only "Est. Free" places.
- [ ] Time **Up to 2 hours** shows only visits of 2 hours or less.
- [ ] Choose a category chip. Only that category is shown.
- [ ] **Open map** opens the right place on OpenStreetMap.
- [ ] Jeddah + Culture shows real photos, each with an author and licence.
- [ ] Places without a photo show a drawing labelled "… illustration · not a photo", with an icon that fits the category.
- [ ] Turn off the internet and change the city. A friendly error appears. Turn it on and choose the city again: it works.

## 3. Saved plans
- [ ] Save a place with the bookmark. The icon fills in.
- [ ] It appears in Profile. Add a date and a note, then reload: both are still there.
- [ ] Edit, type something and press **Cancel**. Edit again: the old text is back.
- [ ] Remove the plan. It disappears from Profile, and its bookmark is empty in Explore.

## 4. Profile and privacy
- [ ] Edit name, city, bio and favourite moods. Everything is kept after a reload, and the top bar shows the new name.
- [ ] An empty name is refused.
- [ ] Both privacy switches are off for a new account.
- [ ] Turn one on and reload. It is still on.

## 5. Groups (accounts A and B)
- [ ] A: press **Create Group** and publish the empty form. Every required field shows an error.
- [ ] A: a past date, 1 participant and 11 participants are refused.
- [ ] A: choose a mood and city. Public meeting places appear, each with a map link.
- [ ] A: create a group for **2 participants**. It opens, and A is the first participant with **no** join button.
- [ ] B: find the group with search, mood, city, date and availability filters.
- [ ] B: the group has no edit, cancel or accept buttons.
- [ ] B: send a request. It shows **Pending**. **Withdraw** it, then send it again.
- [ ] A: the request is on the group page, and Profile shows "1 pending request".
- [ ] A: sees B's city and moods only if B turned on the privacy switches.
- [ ] A: **Accept**. B becomes a participant and the group is **Full**.
- [ ] A third person sees that a full group cannot be joined.
- [ ] A: edit the group. The maximum cannot go below the current participants.
- [ ] A: raise the maximum and **Decline** another person's request. They see **Declined**.
- [ ] B: the group is under **Joined groups** in Profile.
- [ ] A: cancel the group. It asks first, then the group leaves the Groups page.

## 6. Phone, tablet and desktop
Check Home, Login, Register, Explore, Groups, Create Group, Group Details and Profile at about 390, 768 and 1366 px
(F12 → device toolbar), and on one real phone.
- [ ] Nothing scrolls sideways, and no text or button is cut off or overlapping.
- [ ] The menu button opens the menu, and choosing a page closes it.
- [ ] Forms are easy to fill in on a phone.

## 7. Keyboard and accessibility
- [ ] Press Tab on Home. "Skip to content" appears first, and Enter jumps past the menu.
- [ ] Tab through Explore and Create Group. You always see where the focus is.
- [ ] Every control works with Enter, Space or the arrow keys.
- [ ] Escape closes the phone menu.
- [ ] Zoom to 200%. Everything can still be read and used.

## Problems found
| What happened | Steps | Page / device | Fixed? |
|---|---|---|---|
| | | | |
