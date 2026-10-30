# Student Services

A React app written in TypeScript and built with Vite and PrimeReact 10.

The landing page has a sidebar with one menu item, **Add Student**. Selecting it navigates to the **Add Student** page at `/students/new`, which contains a form with first name, last name, department, and a date-of-birth calendar picker. **OK** posts the form as JSON to `http://localhost:3000/api/v1/students`. The body contains `firstName`, `lastName`, `department`, and `dateOfBirth` (a `YYYY-MM-DD` string, or `null` if no date is selected). Any non-2xx response or connection error shows a failure toast. The form stays open after submission. **Cancel** returns to the landing page and discards the entered values; revisiting starts with a blank form.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Checks

```sh
npm run test
npm run typecheck
npm run lint
npm run build
```

To preview the production build, run `npm run preview` after building.

The production build runs strict TypeScript checking before bundling.

The API must allow cross-origin requests from the frontend origin, including the JSON POST preflight. Tests mock the API and do not create real students. Use Node.js 24 or newer to run the tests.
