# Famiglia

**Famiglia** es una aplicación web full-stack para crear, organizar y compartir árboles genealógicos de forma visual y colaborativa. Convierte la historia de una familia en un mapa interactivo: personas, fechas, relaciones de pareja y parentesco, permisos por rol, propuestas de cambios con revisión y importación/exportación segura en JSON.

- **Producción:** https://famiglia-519004.web.app
- **Arquitectura:** Firebase Hosting (SPA + rewrite `/api/**`) → Cloud Run `famiglia-api` → MongoDB Atlas M0.

---

## Qué incluye

- **Canvas interactivo** con React Flow: arrastrar, conectar, hacer zoom, minimap y ajustar vista.
- **Layouts deterministas**: jerárquico (con parejas agrupadas por generación), radial y de fuerza.
- **Personas y relaciones**: creación, edición y borrado con validación de fechas, ciclos y relaciones duplicadas.
- **Colaboración por roles**: `owner`, `admin`, `editor`, `suggester` y `viewer`.
- **Sugerencias**: los colaboradores proponen crear, editar o eliminar; owner/admin/editor aprueban o rechazan con transición atómica.
- **Import/export JSON** (`famiglia-tree` v1): validación completa, remapeo de IDs/posiciones y rollback si falla la importación.
- **Sesión segura con cookie**: JWT en cookie `HttpOnly`, `Secure` en producción y `SameSite=Lax`; protección CSRF por `Origin`/`Referer`, rate limiting en login/registro y revocación de sesión al cerrar sesión.
- **UI/UX**: landing pública, guía de uso, login/registro, dashboard con búsqueda y filtros, editor responsive con menú móvil y diálogos de confirmación propios.
- **Páginas públicas**: `/` (landing), `/guide` (guía), `/login`, `/register`, `404`; privadas: `/dashboard`, `/tree/:treeId`.

---

## Stack

| Capa | Tecnología |
|---|---|
| **Backend** | Node.js 22, Express 5, TypeScript, Mongoose 9, MongoDB, JWT, bcryptjs, Joi, Helmet, express-rate-limit, migrate-mongo |
| **Frontend** | React 19, Vite 5, TypeScript, MUI 7, React Flow (`@xyflow/react`), Zustand 5, Axios, date-fns |
| **Infra local** | Docker Compose, Nginx (proxy `/api` hacia el backend) |
| **Infra GCP** | Firebase Hosting, Cloud Run, Cloud Build, Artifact Registry, Secret Manager, MongoDB Atlas M0 |
| **CI/CD** | GitHub Actions con Workload Identity Federation (OIDC) → Cloud Build |

```
Navegador
   │  https://famiglia-519004.web.app
   ▼
Firebase Hosting (SPA estática + rewrite /api/**)
   │
   ▼
Cloud Run · famiglia-api (Express 5)
   │  cookie HttpOnly / API JSON
   ▼
MongoDB Atlas M0 (famiglia)
```

En local el contrato es idéntico: el navegador solo habla con `/api/...` en el mismo origen (Vite proxy o Nginx). No se usa `VITE_API_URL`.

---

## Seguridad

- **Sesión**: JWT firmado con `JWT_SECRET` (mínimo 32 caracteres en producción), almacenado en cookie `famiglia_session` `HttpOnly`; el frontend nunca ve ni persiste el token en `localStorage`. En producción la cookie es `Secure`; en local se controla con `COOKIE_SECURE=false`.
- **Revocación**: cada usuario tiene `tokenVersion`; el guard valida usuario activo y versión en cada request. `POST /api/auth/logout` limpia la cookie e invalida las sesiones emitidas.
- **CSRF**: las peticiones mutantes (`POST`/`PUT`/`PATCH`/`DELETE`) con `Origin`/`Referer` deben coincidir con `CORS_ORIGINS`; se combina con `SameSite=Lax` y API JSON-only.
- **Anti-enumeración**: login devuelve siempre `401 INVALID_CREDENTIALS` (mismo mensaje/tiempo para email inexistente, contraseña incorrecta o usuario inactivo); registro no revela si el email existe.
- **Validación y permisos**: Joi con `stripUnknown`, ObjectIds validados, RBAC en todas las rutas de árbol y middleware de acceso por árbol; contraseñas con bcrypt y `select: false` por defecto.
- **Errores**: los 500 no exponen detalles internos; `CastError`, `ValidationError`, JSON inválido, payload grande y duplicados se mapean a 400/409/413 con códigos estables.
- **Rate limiting**: 30 intentos / 15 min por IP en `POST /api/auth/login` y `/register` (el perfil queda fuera del límite de intentos).
- **Headers**: Helmet en la API; CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` y HSTS en Firebase Hosting/Nginx.
- **Dependencias**: `npm audit --omit=dev` sin vulnerabilidades en backend y frontend (Mongoose 9 / driver MongoDB actualizado).
- **Secretos**: `MONGO_URI`, `JWT_SECRET` y credenciales locales solo en `.env` (ignorado por Git, Docker y Cloud Build) o Secret Manager; nunca se imprimen ni se commitean.

---

## Roles y permisos

| Rol | Ver árbol | Sugerir cambios | Editar personas/relaciones/layout | Importar | Gestionar miembros | Editar/eliminar árbol |
|---|---|---|---|---|---|---|
| `viewer` | Sí | No | No | No | No | No |
| `suggester` | Sí | Sí | No | No | No | No |
| `editor` | Sí | Sí | Sí | Sí | No | No |
| `admin` | Sí | Sí | Sí | Sí | Sí | No |
| `owner` | Sí | Sí | Sí | Sí | Sí | Sí |

---

## Desarrollo local

### Requisitos

- Node.js 22+ y npm
- Docker / Docker Compose (recomendado)
- Copiar entorno: `cp .env.example .env` y ajustar `JWT_SECRET` (≥ 32 caracteres), `MONGO_INITDB_ROOT_PASSWORD` y orígenes locales.

### Docker Compose (paridad con producción)

```bash
cp .env.example .env
# editar .env: JWT_SECRET, MONGO_INITDB_ROOT_PASSWORD
docker compose build
docker compose up -d
docker compose exec api npm run migrate:up

curl -fsS http://localhost:5002/health
curl -fsS http://localhost:3002/api/health
# App: http://localhost:3002
```

### Desarrollo nativo con Vite

```bash
# Terminal 1 — API
cd backend && npm ci && npm run migrate:up && npm run dev

# Terminal 2 — Frontend (proxy /api -> localhost:4000)
cd frontend && npm ci
VITE_PROXY_TARGET=http://localhost:4000 npm run dev
# App: http://localhost:3000
```

Build + preview (como Hosting, mismo origen):

```bash
cd frontend && npm run build
VITE_PROXY_TARGET=http://localhost:4000 npm run preview
# App: http://localhost:4173
```

### Tests y build

```bash
cd backend && npm test          # build + tests (node:test)
cd frontend && npm test         # vitest
cd frontend && npm run build    # tsc --noEmit + vite build
```

### Variables de entorno

| Variable | Uso | Notas |
|---|---|---|
| `NODE_ENV` | `development` / `production` | En producción valida variables obligatorias |
| `PORT` | Puerto HTTP del backend | `4000` local, `8080` en Cloud Run |
| `MONGO_URI` | Conexión MongoDB | Obligatoria en producción |
| `JWT_SECRET` | Firma del JWT | Obligatoria en producción, ≥ 32 caracteres |
| `CORS_ORIGINS` | Orígenes permitidos (CORS y CSRF) | Lista separada por comas |
| `AUTH_COOKIE_NAME` | Nombre de la cookie de sesión | Por defecto `famiglia_session` |
| `COOKIE_SECURE` | Fuerza cookies solo HTTPS | `true` por defecto en producción; `false` en local HTTP |
| `VITE_PROXY_TARGET` | Destino del proxy Vite | Solo desarrollo/preview |
| `MONGO_INITDB_*` | Credenciales MongoDB local | Solo Docker Compose |

---

## API (prefijo `/api`)

| Área | Endpoints principales |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/profile` |
| Árboles | `GET/POST /api/trees`, `GET/PUT/DELETE /api/trees/:id`, `GET/PUT /api/trees/:id/layout`, `POST /api/trees/:id/import` |
| Personas | `GET/POST /api/persons`, `GET /api/persons/search`, `GET/PUT/DELETE /api/persons/:id`, `PUT /api/persons/:id/position` |
| Relaciones | `GET/POST /api/relationships`, `GET/PUT/DELETE /api/relationships/:id`, `GET /api/relationships/person/:personId/...` |
| Miembros | `GET /api/tree-members/tree/:tree_id`, invitar, cambiar rol y eliminar |
| Sugerencias | `GET/POST /api/suggestions`, `POST /api/suggestions/:id/approve`, `POST /api/suggestions/:id/reject`, `DELETE /api/suggestions/:id` |
| Salud | `GET /health`, `GET /api/health` |

La sesión viaja en la cookie `famiglia_session`; las respuestas de login/registro/perfil devuelven solo `{ user }`, nunca el JWT. Se mantiene compatibilidad temporal con `Authorization: Bearer` para scripts/API, pero el navegador no lo usa.

---

## Despliegue en GCP

> Requisito: el proyecto necesita una cuenta de facturación activa vinculada (Cloud Run, Cloud Build, Artifact Registry y el rewrite `/api/**` de Firebase Hosting lo exigen). El plan Always Free mantiene el coste en $0 dentro de cuotas, pero el proyecto no funciona con la facturación deshabilitada.

- **URL:** https://famiglia-519004.web.app
- **Deploy automático:** push a `main` → GitHub Actions → Cloud Build.
- **Deploy manual:** `gcloud builds submit --config=cloudbuild.yaml . --project=famiglia-519004`
- **Migraciones:** `gcloud run jobs execute famiglia-migrate --region=us-central1 --wait`
- **Secretos:** `MONGO_URI` y `JWT_SECRET` en Secret Manager, referenciados por Cloud Run (`--set-secrets`).
- **Cookies en producción:** `NODE_ENV=production` + `COOKIE_SECURE=true`; el rewrite de Hosting conserva la cookie host-only en `famiglia-519004.web.app`.

Verificación rápida tras desplegar:

```bash
curl -fsS https://famiglia-519004.web.app/
curl -fsS https://famiglia-519004.web.app/api/health
# El login inválido debe responder 401 con código INVALID_CREDENTIALS y sin revelar si el email existe
curl -sS -X POST https://famiglia-519004.web.app/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"nadie@example.com","password":"WrongPassword123!"}'
```

---

## Estructura del proyecto

```
Famiglia/
├── backend/                 # API Express + TypeScript + Mongoose
│   ├── src/modules/         # auth, tree, person, relationship, treeMember, suggestion
│   ├── src/shared/          # middlewares (auth, RBAC, CSRF, errores), validación, utils
│   ├── src/database/        # modelos y migraciones migrate-mongo
│   └── tests/               # node:test (auth, RBAC, validación, errores)
├── frontend/                # React + Vite + MUI + React Flow
│   ├── src/pages/           # landing, guía, login/registro, dashboard, editor, 404
│   ├── src/components/      # canvas, sidebar, diálogos, landing, chrome público
│   └── src/store/           # auth (sin token en JS), tree store
├── cloudbuild.yaml          # build/push API, Cloud Run, migraciones, Frontend, Hosting
├── firebase.json            # rewrites /api/** → Cloud Run, headers/CSP/HSTS
├── docker-compose.yml       # paridad local producción
└── .github/workflows/       # deploy OIDC a GCP
```

> Nota: solo `README.md` está trackeado en Git como documentación; el resto de notas locales (`project.md`, `GCP_MIGRATION_PLAN.md`, `docs/`) está ignorado por `.gitignore` y excluido de Docker/GCloud.

## Licencia

MIT
