# Student Services

A React app written in TypeScript and built with Vite and PrimeReact 10.

The app first shows a username/password sign-in screen. It posts credentials to `/api/v1/auth/login`
and keeps the returned JWT only in memory. Every subsequent API call adds `Authorization: Bearer <token>`.
Reloading, signing out, token expiration, or a 401 response clears the session and shows sign-in again.
The backend requires the `admin` role for student/course endpoints; the plain `user` account can sign in but receives 403 there.

Use `admin` / `AdminTest!2026` or `user` / `UserTest!2026` after running the backend's development seed command
(see `../BE/README.md`). Passwords are test credentials only.

The landing page has a sidebar with one menu item, **Add Student**. Selecting it navigates to the **Add Student** page at `/students/new`, which contains a form with first name, last name, department, and a date-of-birth calendar picker. **OK** posts the form as JSON to `http://localhost:3000/api/v1/students`. The body contains `firstName`, `lastName`, `department`, and `dateOfBirth` (a `YYYY-MM-DD` string, or `null` if no date is selected). Any non-2xx response or connection error shows a failure toast. The form stays open after submission. **Cancel** returns to the landing page and discards the entered values; revisiting starts with a blank form.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
```

To preview the production build, run `npm run preview` after building.

The production build runs strict TypeScript checking before bundling.

The API must allow cross-origin requests from the frontend origin, including JSON POST and Authorization header preflights.
Set `VITE_API_URL` to override the default API URL.

Browser tests (`npm run test:e2e`) start the backend and frontend and require the backend database to be migrated
and the two development test accounts seeded. Existing student-form tests authenticate as admin.
