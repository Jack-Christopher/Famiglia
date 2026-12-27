# Famiglia

Full-stack genealogical tree designer: visual canvas, JWT auth, and role-based collaboration.

**Production:** https://famiglia-519004.web.app  
Architecture: Firebase Hosting (SPA + `/api/**` rewrite) → Cloud Run `famiglia-api` → MongoDB Atlas M0.

## Tech stack

- **Backend:** Node.js 20, Express, TypeScript, Mongoose, JWT, migrate-mongo
- **Frontend:** React 19, Vite, React Flow, MUI, Zustand, Axios (relative `/api`)
- **Local:** Docker Compose (Nginx proxies `/api` like Hosting rewrites)
- **GCP:** Cloud Build → Artifact Registry → Cloud Run + Firebase Hosting

## Local setup (parity with GCP)

Same contract as production: browser talks only to `/api/...` on the current origin. No `VITE_API_URL`.

### Prerequisites

- Node.js 20+
- Docker / Docker Compose (recommended)
- Copy env: `cp .env.example .env` and set a long `JWT_SECRET` (≥ 32 chars)

### Docker Compose (closest to production)

```bash
cp .env.example .env
# edit JWT_SECRET and MONGO_INITDB_ROOT_PASSWORD
docker compose build
docker compose up -d
docker compose exec api npm run migrate:up

curl -fsS http://localhost:5002/health
curl -fsS http://localhost:3002/api/health
# App: http://localhost:3002
```

Optional: point `MONGO_URI` in `.env` at Atlas `famiglia_test` to use the same DB engine as GCP.

### Native dev (Vite proxy)

```bash
# terminal 1
cd backend && npm ci && npm run migrate:up && npm run dev

# terminal 2
cd frontend && npm ci
VITE_PROXY_TARGET=http://localhost:4000 npm run dev
# App: http://localhost:3000 — Network tab should show /api/... same-origin
```

Preview (build + proxy, like Hosting):

```bash
cd frontend && npm run build
VITE_PROXY_TARGET=http://localhost:4000 npm run preview
```

## Production (GCP)

- **URL:** https://famiglia-519004.web.app
- **Deploy:** push to `main` (GitHub Actions → Cloud Build) or `gcloud builds submit --config cloudbuild.yaml .`
- **Migrations:** `gcloud run jobs execute famiglia-migrate --region=us-central1 --wait`
- **Secrets:** `MONGO_URI`, `JWT_SECRET` in Secret Manager only
- **Always Free knobs:** Cloud Run `min=0` / `max=2`, 512Mi; Artifact Registry cleanup keep 3

After deploy, confirm:

```bash
curl -fsS https://famiglia-519004.web.app/
curl -fsS https://famiglia-519004.web.app/api/health
```

## API (all under `/api`)

| Area | Examples |
|---|---|
| Auth | `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/profile` |
| Trees | `GET/POST /api/trees`, `GET/PUT/DELETE /api/trees/:id` |
| Persons | `GET/POST /api/persons`, `PUT/DELETE /api/persons/:id` |
| Relationships | `GET/POST /api/relationships`, `PUT/DELETE /api/relationships/:id` |
| Members | `GET /api/tree-members/tree/:tree_id`, invite / role / remove |
| Suggestions | create / approve / reject |
| Health | `GET /health`, `GET /api/health` |

## License

MIT
