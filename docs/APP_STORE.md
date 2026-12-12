# App Store and Google Play: listing and checklist

Everything below is ready to paste. Replace the name if "Tokende" changes.

## Listing

- **App name:** Tokende
- **Subtitle (iOS, 30 characters max):** Visas, group trips, retreats
- **Short description (Google, 80 max):** Plan trips and company retreats: visas for your passport, group plans and your map.
- **Category:** Travel (secondary: Productivity)
- **Age rating:** 4+ / Everyone. The community allows user posts, so answer "yes" to user-generated content and describe moderation: anyone can report a post or reply and block its author, posts reported by 3 people are hidden automatically, and reports are reviewed within 24 hours (Supabase → Table Editor → reports).
- **Price:** Free. The Aviora pass is sold on the website only (Paystack, priced in USD: cards and Apple Pay). The phone apps never show or link to it, because Apple and Google require their own in-app purchase for anything bought inside an app. A pass bought on the website works in the apps, which both stores allow. To sell it inside the apps later, add it as an in-app purchase (for example with RevenueCat).
- **Support URL:** https://travel-app-seven-lake.vercel.app/about
- **Privacy policy URL:** https://travel-app-seven-lake.vercel.app/privacy
- **Terms URL:** https://travel-app-seven-lake.vercel.app/terms

### Description

Plan trips that actually happen, built for African passports.

KNOW WHERE YOU CAN GO
See every country your passport opens: visa-free, visa on arrival, eVisa or embassy. Pick a destination and get a clear answer, the documents to bring and a checklist you can tick off.

PLAN IT WITH YOUR PEOPLE
Describe a trip in one sentence and Aviora, our assistant, builds the plan. Share a code and friends join. Vote on plans, track the group pot, split costs and add flights and stays in one place.

BEFORE YOU FLY
Everyone gets a dated plan for their own passport: visa appointments, eVisas, insurance, yellow fever, check-in and more, with countdown reminders before you go.

A LITTLE NUDGE
Bored on a Wednesday? Turn on travel nudges and Aviora sends a playful trip idea about once a week, a new-month and payday idea every month, holiday ideas through the year (a Valentine's baecation, a girls' trip, Easter, Christmas, New Year's Eve), the holidays you celebrate (Eid, Diwali, Holi, Lunar New Year, Vesak, Hanukkah, Passover, Orthodox Christmas, Nowruz, Songkran and more), and countdowns before your trips. They come in your language: English, Mandarin Chinese, Hindi, Spanish, Arabic, French, Bengali, Portuguese, Indonesian, Urdu, or Swahili in Tanzania. A week before a trip, you also get a nudge to learn a few words of the local language, and every country guide has a "Say it like a local" list with how to say each one. Nudges are made on your phone, so nothing about you is sent anywhere.

TRAVEL SAFE
One-tap police and ambulance numbers, check-ins with someone back home, and tips from women who travel solo.

COLLECT THE WORLD
Your profile is a travel passport. Every country becomes a stamp, every trip becomes a page with your photos and your friends' signatures, and your map shows how much of the world you've seen.

FOR TEAMS
Running a company retreat? Switch to Teams to manage attendees, visas for every passport, rooms, the budget, announcements and duty of care, then export everything for HR and finance.

### Keywords (iOS, 100 characters max)
visa,passport,travel,trip planner,group trip,retreat,africa,kenya,itinerary,evisa,offsite,travel map

## Privacy answers

### Apple "App Privacy" (data linked to the user, not used for tracking)
- Contact info: email address, phone number (account sign-in)
- User content: photos, other user content (trip plans, messages, posts)
- Identifiers: user ID
- Purchases: purchase history (Aviora pass, bought on the website)
- Diagnostics: crash data (once crash reporting is added)
- Tracking: **No**

### Google "Data safety"
- Collected: email or phone, name, photos, app activity (in-app content), crash logs
- Shared with third parties: no (service providers don't count as sharing)
- Encrypted in transit: yes
- Users can delete their account: yes, in the app (Profile → Account → Delete my account) and on the website (Profile → Account). Google also asks for a web link where people can ask for deletion: use the website's /profile page.

## Screenshots to make (6.7" iPhone and Android phone)
1. Home (evening artwork, "Where are we going next?")
2. Passport control with a stamp (Kenya to France)
3. Explore departures board and postcards
4. A trip's boarding pass and the Before you fly timeline
5. The trip passport page with signatures
6. Teams: the retreat dashboard

## Build and submit (once accounts exist)
1. Create the Apple Developer ($99/year), Google Play ($25 once) and Expo (free) accounts.
2. In `mobile/`: `npx eas-cli@latest login`, then `npx eas-cli@latest build --profile preview --platform all` for test builds you can install.
3. Production: `npx eas-cli@latest build --profile production --platform all`, then `npx eas-cli@latest submit --platform all`.
4. iOS: TestFlight first with friends, then App Review (usually 1–3 days).
