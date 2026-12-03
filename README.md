# SU Camp Housing

Vue 3 dashboard for camp housing. Attendees sign up and are placed in a house. Office staff sign in before they can add a house, edit the roster, or remove an empty house.

The API is [nanaabat/su_camp](https://github.com/nanaabat/su_camp). Its README is the contract this app follows.

![Home board in demo mode, with the sample-data banner and tonight’s houses](docs/screenshots/home.png)

## What you can do

- **Sign up.** Name, age, gender, education, and hobbies. The result is the assigned house and the match score.
- **Browse houses and occupants.** Occupancy, gender, and the people in each house are public.
- **Office login, then new house.** `POST /house` and every other house or roster edit send `Authorization: Bearer <token>` from `POST /admin/login`. Signup stays public.

![Afia Mensah’s receipt, assigned to the sample Baobab Lodge with a match score](docs/screenshots/signup.png)

![Mango Cabin is full, with the occupant list](docs/screenshots/occupants.png)

![Office sign-in. The sample username and password are labeled and are not a real account](docs/screenshots/office-login.png)

![A house with campers cannot be removed](docs/screenshots/office.png)

![The same board on a narrow screen](docs/screenshots/mobile.png)

## Demo mode

Leave `VITE_API_BASE_URL` empty. The app then keeps a fictional roster in this browser and does not call a server. A gold banner says so, seeded names start with `[SAMPLE]`, and those houses carry a Sample chip.

The sample office login works only in demo mode. It is not a real account.

| | |
| --- | --- |
| Username | `camp-admin` |
| Password | `lodge-demo` |

**Restore sample roster** puts the original fictional roster back.

GitHub Pages and Netlify stay in demo mode when that variable is unset. To point a deploy at a live API, set `VITE_API_BASE_URL` to the API origin (a GitHub Actions variable of that name is read by the Pages workflow).

## Live API

```bash
cp .env.example .env.local
# VITE_API_BASE_URL=http://localhost:3000
npm run dev
```

Sign in with the username and password configured on the API (`ADMIN_USERNAME` / `ADMIN_PASSWORD`). This repo does not contain that password.

`npm run mock-api` starts a local stand-in on port 3000 that speaks the same routes. Its office login is the sample pair above and is only for that process.

### Routes this app calls

| Action | Request | Auth |
| --- | --- | --- |
| List houses | `GET /houses` | Public |
| One house and its occupants | `GET /house?house_id=` | Public |
| Sign up | `POST /attendees` | Public |
| Saved registration | `GET /attendees/:id` | Public |
| Office login | `POST /admin/login` | Public |
| Create a house | `POST /house` | Bearer token |
| Edit a house | `PATCH /house/:id` | Bearer token |
| Remove an empty house | `DELETE /house/:id` | Bearer token |
| Roster | `GET /attendees` | Bearer token |
| Place someone again | `POST /attendees/:id/reassign` | Bearer token |

Login sends `{ "username", "password" }` and expects `{ "token", "token_type", "expires_in", "admin" }`. The token is sent as `Authorization: Bearer <token>` and is dropped when `expires_in` elapses.

Signup expects `201` with the attendee, a nested house, and `assignment` (`score`, `age`, `education`, `hobbies`). `409` with `{ "error": "No house has room for this attendee" }` means nothing was saved. Other errors are `{ "error", "details"? }`.

A new house is `{ "name", "gender", "max_capacity" }`. Gender is `["f", "female"]` or `["m", "male"]`, with the short code first. `max_capacity` is an integer from 1 to 500. A house that still has occupants cannot be removed, and its gender cannot be changed.

`POST /user` and `GET /user?user_id=` remain on the API for older clients. New screens call `/attendees`.

## Assignment

Gender and an open bed are required. Among the houses that qualify, age counts for half the score, education for 30, and shared hobbies for 20. An empty house scores 50. The higher score wins. Ties go to the house with fewer occupants.

## Develop

Node 20 or newer.

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm test
npm run build
npm run mock-api
```

## Deploy

`.github/workflows/pages.yml` tests, builds, and deploys the static site to GitHub Pages on pushes to `master`. The project-site base path is `/su-camp-front-end/`. `dist/404.html` is a copy of `index.html`, so deep links work on Pages.

Pages is not turned on for this repository yet, and the workflow is not on `master` until this change is merged. After merge, set **Settings → Pages → Build and deployment → GitHub Actions**. The first green run of **Deploy GitHub Pages** is the live demo. Until `VITE_API_BASE_URL` is set on the repository, that demo is the sample roster.

`netlify.toml` publishes `dist` and rewrites every path to `index.html`. Leave the API URL empty there for the same demo. Local dev and Netlify use a base path of `/`.

`.github/workflows/ci.yml` runs the tests and the production build on pull requests.
