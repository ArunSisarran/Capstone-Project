# Recipe Recommender

Take a photo of your fridge and get recipes you can cook with what is already in it.

**Live site: [reciperecommender.tech](https://reciperecommender.tech)**

## Goal

Most people open the fridge, see a mix of half-used ingredients, and either order takeout or let food go to waste. Recipe sites make you start from a dish you already have in mind and then shop for it. This project works the other way round: it starts from what you already have.

The aim of this capstone is to make the path from "what's in my fridge?" to "what can I cook tonight?" as short as possible:

**Scan, check the ingredients, pick a recipe, cook.**

To get there, the project combines three parts that each do one job:

- A **vision service** that looks at a photo and names the ingredients in it, with rough counts.
- A **backend API** that keeps the recipe library, user accounts and saved recipes, and ranks recipes by how well they match what you have.
- A **web app** built for a phone held in one hand at an open fridge, that ties the two together.

## What the website does

1. **Scan.** On the home page you take a photo with your phone's camera or upload one (drag and drop works on desktop). The photo is resized and re-encoded in the browser before upload, which also lets Safari open iPhone HEIC photos.
2. **Check the ingredients.** The results page lists everything that was found as ingredient chips, with counts such as "Tomato ×2". Detection is never perfect, so the list is editable. Remove anything that is wrong, and use **Did we miss something?** to add what the scan did not catch. Each change re-ranks the recipes straight away.
3. **Pick a recipe.** Recipes are ranked best match first. Each card shows how many of its ingredients you have ("5 of 7") and either "You have everything" or exactly what is missing.
4. **Cook.** The recipe page shows the photo, prep time, diet tags, the measured ingredient list and numbered steps.

You can also skip the photo entirely with **Type ingredients instead**, or browse the whole recipe library without scanning.

## Features

### Scanning
- Camera capture on phones, file picker or drag and drop on desktop.
- Client-side image preparation: photos are re-encoded to a JPEG of at most 2048 px, unreadable files are rejected immediately, and iPhone HEIC photos open in Safari.
- A visible scanning state, with a progress line sweeping across the photo and a status message announced to screen readers.
- Scans can be cancelled and time out after 35 seconds. Each kind of failure has its own message: not a photo, too large, too many scans, scanner unavailable, or offline.
- Rate limited to 5 scans per minute by default, so the vision model is not overloaded.

### Ingredients
- Detected items are mapped onto a fixed vocabulary of 173 ingredients, so names like "Sliced Cheese" still match the recipes that use cheese.
- Pantry staples such as salt and oil are ignored for matching, so they never count against a recipe.
- Add ingredients from a type-ahead search of every ingredient the recipe library knows about. Items already in your list are left out of the search.
- Remove any ingredient, scanned or added, with one tap.
- The edited list survives a page refresh.

### Recipes
- Recipes are ranked by coverage (the share of a recipe's ingredients you have), then by fewest missing, then by most matched.
- Results load 24 at a time with a **Show more recipes** button.
- Filter by diet (vegetarian, vegan, dairy-free) and leave out common allergens (egg, dairy, nuts, soy, wheat, shellfish, fish).
- On phones, filters open in a bottom sheet; on desktop they stay in a sticky sidebar.
- Clear empty states for each dead end: nothing detected, no recipe matches, or filters that hide everything.

### Accounts
- Sign up and log in with email and password (12 characters minimum). Passwords are hashed with bcrypt and sessions use JWTs.
- **Favorites** and **Saved for later** lists, stored on the server so they follow you between devices.
- A **History** of recipes you opened.
- Change your email (your current password is required) and change your password.
- **Forgot password:** request a reset link by email. The link works once and expires after 30 minutes, and the form never reveals whether an email address has an account.

### Design and accessibility
- An original printed-label look: butter-cream paper, brown-black ink, a single vermilion spot colour, the Ultra slab serif for headings and Chivo for text.
- Built mobile first, with a bottom navigation bar on phones and a top bar on larger screens.
- Every colour pair used for text meets WCAG AA contrast. All controls have visible keyboard focus and tap targets of at least 44 px.
- Animations are turned off when the system asks for reduced motion.

## How it works

```
Browser (React)
   |  photo (JPEG)                      recipes, accounts, saved lists
   v                                                ^
Backend API (FastAPI, port 8000)  ------------------+
   |  POST /scan forwards the photo                 |
   v                                                |
Vision service (port 8001)                          |
   YOLO11s detector  +  Gemini vision model         |
   results merged, mapped to the ingredient list    |
   |                                                |
   +---- ingredient names and counts ---------------+
         matched against the recipe database (PostgreSQL)
```

- **Vision service (`VisionModel/`).** Every photo goes to two models. A YOLO11s object detector, fine-tuned on merged Roboflow food datasets (68 classes), is fast and gives counts for items it knows well. Google's Gemini vision model covers the long tail of the 173-item ingredient list. The service merges both answers, keeps only names on the allowed list, and returns each item with a count and its source. If Gemini is busy or unavailable, the scan still returns YOLO's results, and the app warns that some items may be missing.
- **Backend (`backend/`).** FastAPI with SQLAlchemy and Alembic migrations. `/scan` forwards the photo to the vision service and maps every detected name to an ingredient in the database. `/recipes/match` scores and ranks recipes in SQL. The recipe library is imported from [TheMealDB](https://www.themealdb.com) and matched against the ingredient vocabulary.
- **Frontend (`frontend/`).** React 19, React Router and MUI, built with Vite. The theme lives in CSS custom properties (`src/tokens.css`), which MUI reads through `src/theme.js`.

## Tech stack

| Part | Built with |
|---|---|
| Frontend | React 19, React Router 7, MUI 9, React Hook Form, Vite |
| Backend | Python, FastAPI, SQLAlchemy 2, Alembic, Pydantic, python-jose (JWT), passlib with bcrypt, SlowAPI rate limiting |
| Database | PostgreSQL |
| Vision | Ultralytics YOLO11s on PyTorch, Google Gemini (`gemini-3.6-flash`) |
| Deployment | Docker images for the backend and the vision service, with Docker Compose |

## Repository layout

```
frontend/        React web app
  src/pages/       one file per route (home, results, recipe, auth, account)
  src/components/  shared pieces: recipe card, ingredient chip, navbar, ingredient picker
  src/css/         page styles; tokens.css and base.css hold the design system
backend/         FastAPI app
  app/routers/     auth, users, recipes, ingredients, dietary tags, saved recipes, scan
  app/services/    email sending, ingredient vocabulary and name matching
  app/data/        ingredient vocabulary and staples lists
  alembic/         database migrations
  scripts/         TheMealDB import and database seeding
  tests/           pytest suite
VisionModel/     ingredient detection
  serve.py         HTTP service: POST /detect takes a photo, returns ingredients
  model.py         training, inspection and self-checks for the YOLO model
  ingredients.csv  the 173 allowed ingredients, with category and YOLO class
  runs/            training runs with their weights (merged-v2 is the one in use)
docker-compose.yml
```

## Running it locally

You need Python 3, Node.js, a PostgreSQL database and a Gemini API key.

One-time setup, from the repo root:

```sh
python3 -m venv venv
venv/bin/pip install -r backend/requirements.txt -r VisionModel/requirements.txt certifi
(cd frontend && npm ci)
```

Create two environment files (both are git-ignored):

- `backend/.env`: `DATABASE_URL=postgresql://user:password@localhost:5432/reciperecommender`, a random `SECRET_KEY`, `FRONTEND_URL=http://localhost:5173` and `VISION_URL=http://localhost:8001`
- `VisionModel/.env`: `GEMINI_API_KEY=...`

`backend/.env.example` lists every other setting, including SMTP for real password-reset emails. Without SMTP settings, reset emails are printed in the backend log instead of being sent.

Create the tables and import the recipe library (run from `backend/`):

```sh
../venv/bin/alembic upgrade head
SSL_CERT_FILE=$(../venv/bin/python -m certifi) ../venv/bin/python -m scripts.import_themealdb --commit --yes
```

Then start the three services, each in its own terminal, from the repo root:

```sh
(cd VisionModel && SSL_CERT_FILE=$(../venv/bin/python -m certifi) ../venv/bin/python serve.py --port 8001)
(cd backend && ../venv/bin/uvicorn app.main:app --port 8000)
(cd frontend && npm run dev)
```

Open http://localhost:5173.

| Service | Address |
|---|---|
| Web app | http://localhost:5173 |
| Backend API | http://localhost:8000 (interactive docs at `/docs`) |
| Vision service | http://localhost:8001 |

### With Docker

`docker-compose.yml` builds and runs the vision service and the backend. Copy `.env.example` to `.env` for the Gemini key and `backend/.env.example` to `backend/.env`, then:

```sh
docker compose up --build
```

The frontend reads the API address from `VITE_API_URL` (see `frontend/.env.example`).

## API overview

| Method and path | What it does |
|---|---|
| `POST /scan` | Detect ingredients in a photo (raw JPEG or PNG body) |
| `GET /recipes` | Browse recipes, with paging |
| `GET /recipes/match` | Rank recipes by the `ingredient_ids` you have |
| `GET /recipes/{id}` | One recipe |
| `GET /ingredients` | The ingredient list |
| `GET /dietary-tags` | Diet tags used by the filters |
| `POST /auth/signup`, `POST /auth/login` | Create an account, log in |
| `POST /auth/forgot-password`, `POST /auth/reset-password` | Password reset by email |
| `GET /users/me`, `PATCH /users/me`, `PUT /users/me/password` | Your account |
| `GET /saved-recipes`, `PUT` and `DELETE /saved-recipes/{favorite or saved}/{recipe_id}` | Favorites and saved-for-later lists |

The full schema is at `/docs` on a running backend.

## Tests

```sh
cd backend && ../venv/bin/python -m pytest -q
cd frontend && npm run lint
cd VisionModel && ../venv/bin/python serve.py check
```

## Team

Built as a capstone project by:

| Name | Role |
|---|---|
| Arun Sisarran | Vision model and frontend |
| Ryan Whitehead | Backend |
| Irene He He | Frontend |

## License

Apache License 2.0. See [LICENSE](LICENSE).
