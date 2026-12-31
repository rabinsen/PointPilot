# PointPilot

PointPilot is a flight and hotel rewards deal directory. It searches authorized provider APIs and links users to external airline, loyalty-program, or hotel pages to verify and book. It never books, purchases tickets, or transfers points.

## Live flight search

The flight search page can query:

- **Amadeus Flight Offers Search** for priced cash itineraries.
- **Seats.aero Partner API** for cached award listings from loyalty programs.

Departure and destination fields autocomplete airport names, cities, and IATA codes from a bundled airport catalog. An exact city or airport-name match automatically selects the IATA code when it identifies one airport; ambiguous multi-airport cities show suggestions for the user to choose from. This lookup is local and does not require provider credentials.

The app does not scrape airline websites. Award listings may be stale and must be rechecked with the loyalty program. Fare offers are not guaranteed prices or tickets. The Seats.aero miles remain denominated in the program returned by the provider; PointPilot does not guess a Chase transfer ratio.

### Provider access

1. The Amadeus for Developers self-service portal has been decommissioned. Contact Amadeus through its [developer portal](https://developers.amadeus.com/) to request current API access, and confirm that Flight Offers Search is included.
2. Obtain authorized Seats.aero Partner API access and an API key.
3. Copy `.env.example` to `.env.local`.
4. Add provider credentials:

```env
AMADEUS_ENV="test"
AMADEUS_CLIENT_ID="your-amadeus-client-id"
AMADEUS_CLIENT_SECRET="your-amadeus-client-secret"
SEATS_AERO_API_KEY="your-seats-aero-partner-api-key"
```

5. Restart the dev server after changing environment variables.

Amadeus `test` environment returns sandbox/test data, not live fares. Set `AMADEUS_ENV="production"` only after Amadeus production access has been enabled. Without active Amadeus access, cash-fare search is unavailable; PointPilot does not fabricate fallback results. Do not commit `.env.local`, expose provider keys in client code, or paste credentials into chat.

Provider keys are optional individually. If only one provider is configured, the UI will show results from it and explain which source is unavailable. With neither configured, the live search returns setup instructions instead of sample results.

## Run locally

Prerequisites: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The live flight-search API is `POST /api/search/flights`.

PostgreSQL is not required to run the current demo/live search pages. The Prisma schema is included for the planned profile, saved-search, and persisted-deal features. When configuring the database, set `DATABASE_URL`, then run:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

## Other commands

```bash
npm run lint
npm test
npm run build
```

## Create the Jira extension ticket

The one-time ticket script creates the itinerary-matching and Chase-equivalent-value task in the configured project. It reads credentials from the git-ignored `.env.local`, sends them only to the configured Atlassian site, and prints the created issue key and link.

1. Create an Atlassian API token for your account and ensure your account has permission to create issues in the project.
2. Set `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN`, and `JIRA_PROJECT_KEY` in `.env.local`. Never commit or paste the token into chat.
3. Run the script once:

```bash
npm run jira:create-extension-ticket
```

Do not rerun it after it succeeds, or Jira will create a duplicate issue.

## Current scope

- Dashboard with clearly identified sample recommendations
- Live flight search UI and server API
- Local airport/city autocomplete with IATA code selection
- Amadeus cash-fare provider
- Seats.aero award-listing provider
- Provider error and missing-credential states
- Booking links that leave PointPilot
- Demo hotel UI; live hotel search is not yet connected
- Prisma schema and seed configuration for future persistent user data

## Known limitations

- Amadeus sandbox results are test data. Live prices require production provider access.
- Seats.aero is a cached award-search source, not a guarantee of current inventory.
- Round-trip cash fares can be queried; award search currently searches the outbound date only.
- Cash fares and award listings are displayed separately. The app does not claim to compare different itineraries as an exact CPP match.
- Chase-equivalent points are not shown unless the actual transfer ratio is configured and applicable to that specific loyalty program.
- User authentication, saved deals, hotel live search, and partner-ratio administration are not yet implemented.
