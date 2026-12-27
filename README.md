# June Bug Center Volunteer Scheduling

A web app that helps the June Bug Center, an afterschool program in Floyd, Virginia, schedule its volunteers. Staff post the shifts they need covered, and volunteers sign up for them online. Built at a GDG hackathon.

| Staff: post and manage shifts | Volunteers: find and join shifts |
| --- | --- |
| ![Staff dashboard with a new shift form and a list of posted shifts](docs/screenshots/staff-dashboard.png) | ![Volunteer dashboard listing available shifts with sign-up buttons](docs/screenshots/volunteer-dashboard.png) |

<sub>Screenshots use sample data.</sub>

## Features

- **Staff** can post, edit, and cancel shifts, and see how many spots are filled.
- **Volunteers** can create an account, sign up for shifts, and review the ones they've joined.
- **Google Calendar:** signing up can add the shift to the volunteer's calendar, with reminders.
- **Separate access:** staff and volunteers each have their own pages, based on their account's role.

## Tech stack

React 19, TypeScript, React Router, and Vite, with Supabase for the Postgres database and authentication, and the Google Calendar API.

## Running locally

You'll need Node.js 22.12 or newer, a Supabase project, and a Google OAuth client ID for the calendar feature.

1. Install dependencies with `npm install`.
2. Create a `.env` file in the project root:

   ```
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_ANON_KEY=your-publishable-key
   VITE_GOOGLE_CLIENT_ID=your-google-client-id
   ```

3. Start the app with `npm run dev`.

The Supabase project needs three tables: `profiles`, `shifts`, and `signups`.
