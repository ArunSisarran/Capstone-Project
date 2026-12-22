# Recipe Recommender

Take a photo of your fridge and get recipes you can cook with what is already in it.

**Live site: [reciperecommender.tech](https://reciperecommender.tech)** · **Final report: [Recipe_Recommender_Final_Report.pdf](Recipe_Recommender_Final_Report.pdf)**

A capstone project by Arun Sisarran, Irene He He and Ryan Whitehead, Department of Computer Science, CUNY Hunter College.

## Motivation

Deciding what to cook is harder than it sounds. Someone with food allergies or dietary restrictions often has to read through long recipe pages, or stack up a list of filters, just to find out whether a dish is safe. People with only a few items left in the fridge have the opposite problem. Most recipes assume a full pantry, so they end up scrolling through results they can't make, buying groceries they didn't need, or throwing food away. For busy people, people with allergies and people on a tight budget, this is a daily frustration.

## Background

Existing recipe websites and apps mostly work by browsing and keyword search. You look up a dish name or cuisine, then narrow the results with filters such as vegetarian or gluten-free. Some platforms offer search by ingredient, but you usually have to type each ingredient in by hand. Dietary filters tend to be separate from the ingredient search, and they are often tag-based, so their accuracy depends on how each recipe was labeled. Few tools combine recognizing ingredients from a photo, dietary filtering and matching against what you already own. This project fills that gap.

## Goal

Recipe sites make you start from a dish you already have in mind and then shop for it. This project works the other way round: it starts from what you already have. You photograph your fridge, filter by your dietary needs, and get recipes that fit both.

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
- Detected ingredients are kept for your session only and are never stored on the server.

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
- A **History** of recipes you opened, kept in your browser.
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
- **Backend (`backend/`).** FastAPI with SQLAlchemy and Alembic migrations, on a Supabase-hosted PostgreSQL database. The schema covers users, recipes, ingredients, dietary tags and saved recipes. `/scan` forwards the photo to the vision service and maps every detected name to an ingredient in the database. `/recipes/match` scores and ranks recipes in SQL and only returns recipes inside the supported ingredient set. Recipes also have create, edit and delete endpoints, and only a recipe's owner can change it. CORS origins and the vision service address come from environment variables.
- **Recipe library.** A seed pipeline imported recipes from [TheMealDB](https://www.themealdb.com), mapped their ingredients onto the 173-item vocabulary and screened them for safety. Recipes that used unsupported ingredients were dropped: 268 of the 790 recipes were kept.
- **Frontend (`frontend/`).** React 19, React Router and MUI, built with Vite. The theme lives in CSS custom properties (`src/tokens.css`), which MUI reads through `src/theme.js`, so one set of colour and type tokens drives both the custom CSS and the MUI components.
- **Deployment.** All services run in Docker containers on a single VPS behind Caddy, which serves HTTPS at [reciperecommender.tech](https://reciperecommender.tech).

## Vision model

The vision service runs two models on every photo: our own YOLO11s detector and Google's Gemini (`gemini-3.6-flash`).

### Training

- We fine-tuned YOLO11s, pretrained on COCO, on merged Roboflow food datasets.
- We replaced its 80-class output layer with a 68-class one and reused the COCO weights for the classes COCO already had: apple, banana, broccoli, carrot and orange.
- We wrote our own training loop and trained all layers with AdamW (learning rate 0.001) for 50 epochs at 640 px with batch size 32. Mosaic augmentation was turned off for the last 10 epochs.
- The saved model is the epoch with the highest validation mAP50. Training runs and their weights are in `VisionModel/runs/` (`merged-v2` is the deployed one), and `VisionModel/colab_train.ipynb` runs training on Colab.

### Serving

- YOLO detections with a confidence of at least 0.40 count as found. Classes seen only between 0.25 and 0.40 are returned as suggestions in the API; the website does not show them yet.
- Gemini receives the photo and the list of 173 allowed ingredient names, and returns names and counts.
- The service merges both answers, discards any name outside the list and records which model found each item (`model`, `vlm` or `both`). Bulk items are always counted as one.

### Failure handling

- Gemini calls are limited to 5 per minute and time out after 15 seconds.
- If Gemini is unavailable, the scan returns YOLO's results alone and the app warns that some items may be missing.

## Results

The finished web app is live at [reciperecommender.tech](https://reciperecommender.tech) and takes a user from a fridge photo to ranked recipes: scan, check the ingredient list, pick a recipe, cook. A scan usually takes about 15 seconds. YOLO supplies counts for the foods it knows, Gemini extends coverage to the longer ingredient list, and because detection is imperfect, users can correct the list before choosing a recipe.

As an example, we ran the deployed YOLO weights on the project's demo fridge photo (`VisionModel/demo pics/`), outside the website and without Gemini:

| Detected | Count | Highest confidence |
|---|---|---|
| Apple | 1 | 0.86 |
| Avocado | 3 | 0.86 |
| Cheese | 2 | 0.92 |
| Tomato | 2 | 0.83 |

The apple, three avocados and two tomatoes match what is visible. The model did not report the leafy greens on the top shelf or identify what was in the lidded containers. A single photo illustrates behaviour; it is not a measure of accuracy.

## Evaluation

The deployed detector reached **0.810 mAP50** on its validation set, with 0.838 precision and 0.756 recall. In plain terms, about 84% of the boxes it predicted were correct, and it found about 76% of the labeled items. These figures are at the validation tool's chosen confidence threshold, not the 0.40 used on the site.

mAP50 summarizes precision and recall across classes, counting a box as correct when it overlaps the true box by at least 50%. mAP50-95 averages over stricter overlaps, so it also rewards tight boxes.

| Run | Classes | Image size | Val. images | Precision | Recall | mAP50 | mAP50-95 |
|---|---|---|---|---|---|---|---|
| Baseline | 73 | 640 | 7,402 | 0.696 | 0.568 | 0.589 | 0.434 |
| **V2 (deployed)** | 68 | 640 | 4,967 | **0.838** | **0.756** | **0.810** | **0.598** |
| V3 | 68 | 800 | 4,938 | 0.822 | 0.762 | 0.812 | 0.598 |

Each row is the run's best epoch by mAP50. V2 scored far higher than the baseline after the dataset was revised. V3 used larger images and ran for 40 epochs instead of 50, and its scores were nearly the same, so V2 stayed deployed. The runs use different validation sets, so the comparison is indicative rather than exact.

## Limitations

1. The scores come from validation data, which was also used to pick the best epoch. No held-out test score was recorded.
2. They measure YOLO alone. The combined YOLO and Gemini pipeline has not been scored.
3. Validation images come from the same merged datasets as training, so accuracy on users' own fridge photos may be lower. The model needs more training on real fridge photos.
4. Recognition is not perfect. If the detector misses an ingredient, the user has to add it by hand.
5. Only the 173 ingredients on the list are supported. An ingredient outside the list may not be recognized or matched.
6. Recipes come from TheMealDB. The website does not yet let users add their own recipes, so it relies on the current recipe database.
7. Gemini runs on every scan but is limited to five requests per minute across all users.
8. The system runs on a single VPS with no backup server.

## Future work

- Train the detector on more real-world fridge photos.
- Let users create and share their own recipes.
- Add more recipe sources beyond TheMealDB.
- Expand the ingredient vocabulary.

## Tech stack

| Part | Built with |
|---|---|
| Frontend | React 19, React Router 7, MUI 9, React Hook Form, Vite |
| Backend | Python, FastAPI, SQLAlchemy 2, Alembic, Pydantic, python-jose (JWT), passlib with bcrypt, SlowAPI rate limiting |
| Database | PostgreSQL, hosted on Supabase |
| Vision | Ultralytics YOLO11s on PyTorch, Google Gemini (`gemini-3.6-flash`) |
| Deployment | Docker images for the backend and the vision service, Docker Compose, a VPS behind Caddy for HTTPS |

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
  colab_train.ipynb  training notebook for Google Colab
  ingredients.csv  the 173 allowed ingredients, with category and YOLO class
  runs/            training runs with their weights (merged-v2 is the one in use)
docker-compose.yml
```

## Running it locally

### Requirements

| Need | Version or note |
|---|---|
| Python | 3.12 or newer (the Docker images use 3.12) |
| Node.js | 20.19+ or 22.12+ (required by Vite 8), with npm |
| PostgreSQL | Any recent version, local or hosted (the live site uses Supabase) |
| Gemini API key | From [Google AI Studio](https://aistudio.google.com/apikey). Optional: without one, start the vision service with `--vlm off` and scans use YOLO alone |
| Hardware | Any recent laptop runs the app; the vision model runs on CPU. |
| OS | Developed on macOS and Linux. On Windows, use WSL or Docker |

### Dependencies

All dependencies are pinned in the project's own files, and the setup commands below install them:

- `backend/requirements.txt`: FastAPI, Uvicorn, SQLAlchemy, Alembic, Pydantic, psycopg2, python-jose, passlib and bcrypt, SlowAPI.
- `VisionModel/requirements.txt`: PyTorch and Ultralytics.
- `frontend/package.json`: React, React Router, MUI, React Hook Form, Vite and ESLint.

### Setup

One-time install, from the repo root:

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

### Running

Start the three services, each in its own terminal, from the repo root:

```sh
(cd VisionModel && SSL_CERT_FILE=$(../venv/bin/python -m certifi) ../venv/bin/python serve.py --port 8001)
(cd backend && ../venv/bin/uvicorn app.main:app --port 8000)
(cd frontend && npm run dev)
```

Open http://localhost:5173, take or upload a fridge photo (or use `VisionModel/demo pics/fridge.jpg`), check the ingredient list and pick a recipe. See [What the website does](#what-the-website-does) for the full flow.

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
| `POST /recipes`, `PATCH` and `DELETE /recipes/{id}` | Create, edit and delete recipes (owner only) |
| `GET /ingredients` | The ingredient list |
| `GET /dietary-tags` | Diet tags used by the filters |
| `POST /auth/signup`, `POST /auth/login` | Create an account, log in |
| `POST /auth/forgot-password`, `POST /auth/reset-password` | Password reset by email |
| `GET /users/me`, `PATCH /users/me`, `PUT /users/me/password` | Your account |
| `GET /saved-recipes`, `PUT` and `DELETE /saved-recipes/{favorite or saved}/{recipe_id}` | Favorites and saved-for-later lists |

The full schema is at `/docs` on a running backend.

## Tests

The backend has a pytest suite of 204 tests. The vision service has its own self-checks, and the frontend is linted with ESLint.

```sh
cd backend && ../venv/bin/python -m pytest -q
cd frontend && npm run lint
cd VisionModel && ../venv/bin/python serve.py check
```

## Team

Built as a capstone project at CUNY Hunter College by:

| Name | Role |
|---|---|
| Arun Sisarran | Vision model and frontend |
| Ryan Whitehead | Backend |
| Irene He He | Frontend |

## License

Apache License 2.0. See [LICENSE](LICENSE).
