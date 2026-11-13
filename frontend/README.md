# Thomas Cook Hotel Portal

## Start

```sh
cd frontend
npm install
npm run dev
```

The UI uses local sample hotels and room data for browsing. Booking creation, booking lookup, and cancellation stay disabled until the Spring Boot API contract is supplied; the UI will show the integration message and will not claim a reservation succeeded.

## Backend integration

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL`. After the backend team confirms endpoint paths, configure the six `VITE_API_*_PATH` values there. Dynamic paths can contain `:id` or `:reference`. Update the request payload and response mapping in `src/services/api.js` and the booking pages to match the confirmed contract. No HTTP endpoint or schema is assumed in the starter.

Hotel listing and details currently use `src/data.js` mock content for the visual prototype. `src/services/api.js` exposes the Axios integration functions for search, details, availability, create, retrieve, and cancellation.
