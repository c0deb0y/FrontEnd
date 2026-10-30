# Student Services

A React app written in TypeScript and built with Vite and PrimeReact 10.

The landing page has a sidebar with one menu item, **Add Student**. Selecting it opens a form with first name, last name, department, and a date-of-birth calendar picker. **OK** has no action. **Cancel** closes the form and discards the entered values; reopening starts with a blank form. Student details are not saved or sent anywhere.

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
