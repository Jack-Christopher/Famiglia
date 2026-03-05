# Blueprint: Esencia del Proyecto para Replicar

Síntesis densa de arquitectura, capas, configuración, Docker y deploy. Adaptable a cualquier dominio (ej. árbol genealógico, tienda, etc.).

---

## 1. Estructura de Carpetas

```
proyecto/
├── backend/
│   ├── src/
│   │   ├── app.ts                    # Express app, rutas, middlewares
│   │   ├── server.ts                 # Entry: connect DB + listen
│   │   ├── config/
│   │   │   ├── env.ts                # PORT, DB_URL, JWT_SECRET
│   │   │   └── db.ts                 # mongoose.connect
│   │   ├── database/
│   │   │   ├── models/               # Mongoose schemas
│   │   │   └── migrations/           # migrate-mongo
│   │   ├── modules/
│   │   │   └── <entidad>/
│   │   │       ├── <entidad>.controller.ts
│   │   │       ├── <entidad>.service.ts
│   │   │       ├── <entidad>.repository.ts  # opcional
│   │   │       ├── <entidad>.routes.ts
│   │   │       ├── <entidad>.types.ts
│   │   │       └── <entidad>.errors.ts
│   │   └── shared/
│   │       ├── middlewares/
│   │       │   ├── authGuard.ts
│   │       │   ├── requireRole.ts
│   │       │   ├── errorHandler.ts
│   │       │   └── audit.ts
│   │       └── utils/
│   │           ├── response.ts       # ok, fail
│   │           ├── object.ts         # toSnakeCase
│   │           └── mongoErrorHandler.ts
│   ├── migrate-mongo-config.js
│   ├── mongod.conf
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── routes/
│   │   │   ├── AppRoutes.tsx
│   │   │   ├── PrivateRoute.tsx
│   │   │   └── PublicRoutes.tsx
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── components/
│   │   ├── store/                    # Zustand stores
│   │   ├── services/
│   │   │   ├── api/                  # auth.ts, <entidad>.ts
│   │   │   └── lib/axios.ts          # instance + interceptors
│   │   └── utils/
│   ├── nginx.conf
│   ├── nginx-main.conf
│   ├── Dockerfile
│   └── package.json
├── scripts/
│   └── create-self-signed-ssl.sh
├── ssl-certs/                        # fullchain.pem, privkey.pem
├── docker-compose.yml
├── docker-compose.dev.yml
└── .env
```

---

## 2. Backend Core

### 2.1 Config

**config/env.ts**
```ts
const dotenv = require("dotenv");
dotenv.config();
module.exports = {
  port: process.env.PORT || 4000,
  dbUrl: process.env.MONGO_URI || "mongodb://localhost:27017/appdb",
  jwtSecret: process.env.JWT_SECRET || "default_secret"
};
```

**config/db.ts**
```ts
const mongoose = require("mongoose");
const { dbUrl } = require("./env");
module.exports = async function connectDB() {
  await mongoose.connect(dbUrl);
};
```

### 2.2 Response Utils

**shared/utils/response.ts**
```ts
function ok(res: Res, data: unknown) {
  return res.json({ success: true, data });
}
function fail(res: Res, message: string, code: string, status = 400) {
  return res.status(status).json({ success: false, message, code });
}
module.exports = { ok, fail };
```

### 2.3 Auth Middleware

**shared/middlewares/authGuard.ts**
```ts
const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../../config/env");

module.exports = function (req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch (e) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
```

**shared/middlewares/requireRole.ts**
```ts
const User = require("../../database/models/User");

module.exports = function requireRole(allowedRoles: string[]) {
  return async function (req, res, next) {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const user = await User.findById(userId);
    if (!user || !user.is_active) return res.status(403).json({ message: "Forbidden" });
    if (!allowedRoles.includes(user.role)) return res.status(403).json({ message: "Forbidden" });
    req.user.role = user.role;
    req.user.tenant_id = user.tenant_id;
    next();
  };
};
```

### 2.4 Error Handler

**shared/middlewares/errorHandler.ts**
```ts
module.exports = function (err, req, res, next) {
  console.error(err);
  const statusCode = (err as any).statusCode || 500;
  const message = (err as any).message || "Internal server error";
  res.status(statusCode).json({ message });
};
```

### 2.5 App & Server

**app.ts**
```ts
const express = require("express");
const cors = require("cors");
const body = require("body-parser");

const authRoutes = require("./modules/auth/auth.routes");
const <entidad>Routes = require("./modules/<entidad>/<entidad>.routes");
const errorHandler = require("./shared/middlewares/errorHandler");

const expressApp = express();
expressApp.use(cors());
expressApp.use(body.json());

expressApp.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

const apiRouter = express.Router();
apiRouter.use("/auth", authRoutes);
apiRouter.use("/<entidad>", <entidad>Routes);

expressApp.use("/api", apiRouter);
expressApp.use(errorHandler);
module.exports = expressApp;
```

**server.ts**
```ts
const app = require("./app");
const { port } = require("./config/env");
const connect = require("./config/db");
connect();
app.listen(port, () => console.log(`Server running on port ${port}`));
```

---

## 3. Auth Flow Completo

### 3.1 Auth Service

```ts
const User = require("../../database/models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../../config/env");

module.exports = {
  async login({ email, password }) {
    const user = await User.findOne({ email });
    if (!user) return { ok: false, code: "EMAIL_NOT_FOUND", status: 404 };
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return { ok: false, code: "INVALID_PASSWORD", status: 401 };
    const token = jwt.sign({ id: user.id, role: user.role, tenant_id: user.tenant_id }, jwtSecret, { expiresIn: "1d" });
    return { ok: true, data: { id: user.id, tenantId: user.tenant_id, role: user.role, fullname: user.full_name, email: user.email, token } };
  },
  async register({ fullname, email, password }) {
    if (await User.findOne({ email })) return { ok: false, code: "EMAIL_ALREADY_EXISTS", status: 400 };
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ tenant_id: "orphan", full_name: fullname, email, password: hashed });
    const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: "1d" });
    return { ok: true, data: { id: user._id, email: user.email, token } };
  },
  async profile(userId) {
    const user = await User.findById(userId);
    if (!user) return { ok: false, code: "UNAUTHORIZED", status: 401 };
    return { ok: true, data: { id: user._id, tenantId: user.tenant_id, role: user.role, fullname: user.full_name, email: user.email } };
  }
};
```

### 3.2 Auth Controller

```ts
const service = require("./auth.service");
const { ok, fail } = require("../../shared/utils/response");

async function login(req, res) {
  const result = await service.login(req.body);
  if (!result.ok) return fail(res, result.code, result.code, result.status);
  return ok(res, { user: result.data, token: result.data.token });
}
async function getProfile(req, res) {
  const result = await service.profile(req.user?.id);
  if (!result.ok) return fail(res, result.code, result.code, result.status);
  return ok(res, { user: result.data, token: req.headers.authorization?.split(" ")[1] });
}
module.exports = { login, register: async (req,res)=>{ const r=await service.register(req.body); if(!r.ok) return fail(res,r.code,r.code,r.status); return ok(res,r.data); }, getProfile };
```

### 3.3 Auth Routes

```ts
const express = require("express");
const ctrl = require("./auth.controller");
const authGuard = require("../../shared/middlewares/authGuard");

const router = express.Router();
router.post("/login", ctrl.login);
router.post("/logout", authGuard, ctrl.logout);
router.get("/profile", authGuard, ctrl.getProfile);
module.exports = router;
```

### 3.4 User Model (Mongoose)

```ts
const { Schema, model } = require("mongoose");

const UserSchema = new Schema({
  tenant_id: { type: String, required: true, index: true },
  password: { type: String, required: true },
  email: { type: String, required: true },
  full_name: { type: String },
  role: { type: String, enum: ['admin', 'manager', 'clerk'], default: 'clerk' },
  is_active: { type: Boolean, default: true },
  created_at: Date, updated_at: Date
}, { collection: 'users', timestamps: true });
UserSchema.index({ email: 1 }, { sparse: true });
module.exports = model('User', UserSchema);
```

---

## 4. Patrón Controller → Service → Repository

### 4.1 Controller (validación, orquestación, respuesta)

```ts
const service = require("./<entidad>.service");
const { ok, fail } = require("../../shared/utils/response");

async function getAll(req, res) {
  try {
    const data = await service.getAll(req?.user?.id);
    return ok(res, data);
  } catch (e) {
    return fail(res, "Failed to fetch", "INTERNAL_ERROR", 500);
  }
}
async function getOne(req, res) {
  const item = await service.getOne(req.params.id);
  if (!item) return fail(res, "Not found", "NOT_FOUND", 404);
  return ok(res, item);
}
async function create(req, res) {
  try {
    const item = await service.create(req.body);
    return ok(res, item);
  } catch (e) {
    return fail(res, e.message || "Create failed", "CREATE_ERROR", 409);
  }
}
async function update(req, res) {
  const item = await service.update(req.params.id, req.body);
  if (!item) return fail(res, "Not found", "NOT_FOUND", 404);
  return ok(res, item);
}
async function remove(req, res) {
  const result = await service.remove(req.params.id);
  return ok(res, result);
}
module.exports = { getAll, getOne, create, update, remove };
```

### 4.2 Service (lógica de negocio)

```ts
const repo = require("./<entidad>.repository");
const User = require("../../database/models/User");

async function getTenantId(userId) {
  const user = await User.findById(userId).lean();
  return user?.tenant_id || "orphan";
}

async function getAll(userId) {
  const tenantId = await getTenantId(userId);
  return repo.findAll(tenantId);
}
async function getOne(id) { return repo.findById(id); }
async function create(dto) { return repo.create(dto); }
async function update(id, dto) { return repo.update(id, dto); }
async function remove(id) { return repo.delete(id); }

module.exports = { getAll, getOne, create, update, remove };
```

### 4.3 Repository (acceso a datos)

```ts
const Model = require("../../database/models/<Entidad>");

module.exports = {
  findAll(tenantId) { return Model.find({ tenant_id: tenantId }).lean(); },
  findById(id) { return Model.findById(id).lean(); },
  create(data) { return Model.create(data); },
  update(id, data) { return Model.findByIdAndUpdate(id, data, { new: true }).lean(); },
  delete(id) { return Model.findByIdAndDelete(id); }
};
```

### 4.4 Routes

```ts
const express = require("express");
const controller = require("./<entidad>.controller");
const authGuard = require("../../shared/middlewares/authGuard");

const router = express.Router();
router.get("/", authGuard, controller.getAll);
router.get("/:id", authGuard, controller.getOne);
router.post("/", authGuard, controller.create);
router.put("/:id", authGuard, controller.update);
router.delete("/:id", authGuard, controller.remove);
module.exports = router;
```

---

## 5. Migraciones (migrate-mongo)

**migrate-mongo-config.js**
```js
module.exports = {
  mongodb: { url: process.env.MONGO_URI || "mongodb://localhost:27017", databaseName: "appdb" },
  migrationsDir: "./src/database/migrations",
  changelogCollectionName: "changelog",
  migrationFileExtension: ".js",
  moduleSystem: 'commonjs'
};
```

**migrations/YYYYMMDDHHMMSS-create-<coleccion>.js**
```js
module.exports = {
  async up(db) {
    await db.createCollection("<coleccion>", {
      validator: { $jsonSchema: { bsonType: "object", required: ["tenant_id"], properties: { tenant_id: { bsonType: "string" } } } },
      validationLevel: "strict", validationAction: "error"
    });
    await db.collection("<coleccion>").createIndex({ tenant_id: 1 });
  },
  async down(db) { await db.collection("<coleccion>").drop(); }
};
```

---

## 6. Frontend Core

### 6.1 Axios + Interceptors

**services/lib/axios.ts**
```ts
import axios from "axios"
import { useAuthStore } from "@/store/authStore"

const instance = axios.create({ baseURL: import.meta.env.VITE_API_URL })

instance.interceptors.request.use((config: any) => {
  const token = useAuthStore.getState().authUser?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

instance.interceptors.response.use(r => r, err => Promise.reject(err))
export default instance
```

### 6.2 Auth API

**services/api/auth.ts**
```ts
import api from "@/services/lib/axios"

export async function login(payload: { email: string; password: string }) {
  const res = await api.post("/api/auth/login", payload);
  return res.data;
}
export async function getProfile() {
  const res = await api.get("/api/auth/profile");
  return res.data;
}
```

### 6.3 Auth Store (Zustand + persist)

**store/authStore.ts**
```ts
import { create } from "zustand"
import { persist } from "zustand/middleware"
import { login, getProfile } from "@/services/api/auth"

export const useAuthStore = create(
  persist(
    (set) => ({
      authUser: null,
      loginUser: async (payload) => {
        const res = await login(payload);
        if (res.success && res.data) set({ authUser: res.data });
      },
      fetchProfile: async () => {
        try {
          const res = await getProfile();
          if (res.success && res.data) set({ authUser: res.data });
        } catch { set({ authUser: null }); }
      },
      logout: () => set({ authUser: null })
    }),
    { name: "auth-storage" }
  )
)
```

### 6.4 Routes + Guards

**PrivateRoute.tsx**
```tsx
import { Navigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"

export const PrivateRoute = ({ children }) => {
  const user = useAuthStore((s) => s.authUser)
  if (!useAuthStore.persist?.hasHydrated?.()) return null
  if (!user) return <Navigate to="/login" />
  return children
}
```

**PublicRoutes.tsx**
```tsx
export const PublicRoute = ({ children }) => {
  const user = useAuthStore((s) => s.authUser)
  if (!useAuthStore.persist?.hasHydrated?.()) return null
  if (user) return <Navigate to="/" />
  return children
}
```

**AppRoutes.tsx**
```tsx
<Routes>
  <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
  <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
    <Route index element={<DashboardPage />} />
    <Route path="arbol" element={<ArbolGenealogicoPage />} />
  </Route>
  <Route path="*" element={<NotFoundPage />} />
</Routes>
```

---

## 7. Ejemplo: Página para Dibujar Árbol Genealógico

**pages/ArbolGenealogico/index.tsx**
```tsx
import { useState, useCallback } from "react"

interface Persona {
  id: string
  nombre: string
  padreId?: string
  madreId?: string
  x: number
  y: number
}

export default function ArbolGenealogicoPage() {
  const [personas, setPersonas] = useState<Persona[]>([])
  const [seleccionada, setSeleccionada] = useState<string | null>(null)
  const [modoAgregar, setModoAgregar] = useState<"padre" | "madre" | null>(null)

  const agregarPersona = useCallback((x: number, y: number, padreId?: string, madreId?: string) => {
    const id = crypto.randomUUID()
    setPersonas(prev => [...prev, { id, nombre: "Nuevo", x, y, padreId, madreId }])
    return id
  }, [])

  const conectarPadre = useCallback((hijoId: string, padreId: string) => {
    setPersonas(prev => prev.map(p => p.id === hijoId ? { ...p, padreId } : p))
  }, [])

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Árbol Genealógico</h1>
      <div className="flex gap-2 mb-4">
        <button onClick={() => setModoAgregar("padre")} className="px-4 py-2 bg-blue-600 text-white rounded">
          Agregar como Padre
        </button>
        <button onClick={() => setModoAgregar("madre")} className="px-4 py-2 bg-pink-600 text-white rounded">
          Agregar como Madre
        </button>
      </div>
      <div
        className="relative w-full h-[600px] border border-gray-300 rounded bg-gray-50 overflow-auto"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const x = e.clientX - rect.left
          const y = e.clientY - rect.top
          if (modoAgregar && seleccionada) {
            const nuevoId = agregarPersona(x, y, modoAgregar === "padre" ? seleccionada : undefined, modoAgregar === "madre" ? seleccionada : undefined)
            setModoAgregar(null)
            setSeleccionada(nuevoId)
          } else if (!modoAgregar) {
            agregarPersona(x, y)
          }
        }}
      >
        {personas.map((p) => (
          <div
            key={p.id}
            onClick={(e) => { e.stopPropagation(); setSeleccionada(p.id) }}
            className={`absolute w-24 h-12 -ml-12 -mt-6 flex items-center justify-center rounded border-2 cursor-pointer ${
              seleccionada === p.id ? "border-blue-600 bg-blue-100" : "border-gray-400 bg-white"
            }`}
            style={{ left: p.x, top: p.y }}
          >
            {p.nombre}
          </div>
        ))}
      </div>
    </div>
  )
}
```

**Backend para árbol (opcional):**

**models/Persona.ts**
```ts
const { Schema, model } = require("mongoose");
const PersonaSchema = new Schema({
  tenant_id: String, nombre: String, padre_id: Schema.Types.ObjectId, madre_id: Schema.Types.ObjectId,
  x: Number, y: Number, metadata: Schema.Types.Mixed
}, { collection: 'personas', timestamps: true });
module.exports = model('Persona', PersonaSchema);
```

---

## 8. Docker

### 8.1 docker-compose.yml (producción)

```yaml
services:
  frontend:
    build:
      context: ./frontend
      args: [ VITE_API_URL=${VITE_API_URL:-} ]
    container_name: app_frontend
    ports: ["${FRONTEND_PORT:-80}:80", "443:443"]
    depends_on: [api]
    networks: [app-network]
    volumes: [./ssl-certs:/etc/nginx/ssl:ro]

  api:
    build: ./backend
    container_name: app_api
    ports: ["${BACKEND_PORT:-4000}:4000"]
    environment:
      PORT: 4000
      MONGO_URI: mongodb://${MONGO_INITDB_ROOT_USERNAME:-admin}:${MONGO_INITDB_ROOT_PASSWORD}@db:27017/${MONGO_INITDB_DATABASE:-appdb}?authSource=admin
      JWT_SECRET: ${JWT_SECRET}
      NODE_ENV: production
    depends_on: [db]
    networks: [app-network]

  db:
    image: mongo:7
    container_name: app_db
    volumes: [mongo_data:/data/db, ./backend/mongod.conf:/etc/mongod.conf]
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_INITDB_ROOT_USERNAME:-admin}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_INITDB_ROOT_PASSWORD}
      MONGO_INITDB_DATABASE: ${MONGO_INITDB_DATABASE:-appdb}
    command: [mongod, --config, /etc/mongod.conf]
    networks: [app-network]

networks:
  app-network: { driver: bridge }
volumes:
  mongo_data:
```

### 8.2 Backend Dockerfile (multi-stage)

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm ci
COPY . .
RUN npm run build || true

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && apk add --no-cache wget
COPY --from=builder /app/dist ./dist
COPY migrate-mongo-config.js ./
COPY --from=builder /app/src/database/migrations ./src/database/migrations
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
RUN chown -R nodejs:nodejs /app
USER nodejs
EXPOSE 4000
CMD ["node", "dist/server.js"]
```

### 8.3 Frontend Dockerfile (multi-stage + nginx)

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx vite build

FROM nginx:1.25-alpine
RUN apk add --no-cache wget
RUN rm -f /etc/nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY nginx-main.conf /etc/nginx/nginx.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80 443
CMD ["nginx", "-g", "daemon off;"]
```

### 8.4 nginx.conf (dentro del contenedor frontend)

```nginx
server {
  listen 80;
  server_name _;
  location / { return 301 https://$host$request_uri; }
}
server {
  listen 443 ssl http2;
  server_name _;
  ssl_certificate /etc/nginx/ssl/fullchain.pem;
  ssl_certificate_key /etc/nginx/ssl/privkey.pem;
  root /usr/share/nginx/html;
  index index.html;
  location /api { proxy_pass http://api:4000; proxy_http_version 1.1; proxy_set_header Host $host; proxy_set_header X-Real-IP $remote_addr; proxy_set_header X-Forwarded-Proto $scheme; }
  location / { try_files $uri $uri/ /index.html; }
}
```

### 8.5 mongod.conf

```yaml
storage: { dbPath: /data/db }
systemLog: { destination: file; path: /var/log/mongodb/mongod.log; logAppend: true }
security: { authorization: enabled }
```

---

## 9. Scripts de Deploy

### 9.1 Crear SSL (self-signed)

**scripts/create-self-signed-ssl.sh**
```bash
#!/bin/bash
set -euo pipefail
SSL_DIR="${1:-./ssl-certs}"
mkdir -p "$SSL_DIR"
openssl genrsa -out "$SSL_DIR/privkey.pem" 2048
openssl req -new -x509 -key "$SSL_DIR/privkey.pem" -out "$SSL_DIR/fullchain.pem" -days 365 -subj "/CN=localhost"
chmod 644 "$SSL_DIR/fullchain.pem"
chmod 600 "$SSL_DIR/privkey.pem"
echo "Certificados en $SSL_DIR"
```

### 9.2 Deploy rápido

```bash
# 1. Variables
export JWT_SECRET="tu_secreto_fuerte"
export MONGO_INITDB_ROOT_PASSWORD="password_seguro"
export VITE_API_URL="https://tu-dominio.com"

# 2. SSL (si usas HTTPS)
./scripts/create-self-signed-ssl.sh

# 3. Build y up
docker compose build --no-cache
docker compose up -d

# 4. Migraciones (dentro del contenedor o local con MONGO_URI)
docker compose exec api node -e "
  require('dotenv').config();
  const mongoose = require('mongoose');
  mongoose.connect(process.env.MONGO_URI).then(() => {
    const { exec } = require('child_process');
    exec('npx migrate-mongo up', (err, out) => { console.log(out); process.exit(err ? 1 : 0); });
  });
"
# O: MONGO_URI=mongodb://admin:password@localhost:27017/appdb?authSource=admin npx migrate-mongo up
```

---

## 10. .env de ejemplo

```env
PORT=4000
MONGO_URI=mongodb://admin:password@db:27017/appdb?authSource=admin
JWT_SECRET=tu_jwt_secret_muy_largo_y_seguro
VITE_API_URL=https://tu-ip-o-dominio
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=password_seguro
MONGO_INITDB_DATABASE=appdb
FRONTEND_PORT=80
BACKEND_PORT=4000
```

---

## 11. Dependencias Clave

**Backend (package.json)**
```json
{
  "dependencies": {
    "express": "^5.x", "cors": "^2.x", "body-parser": "^1.x",
    "mongoose": "^8.x", "dotenv": "^16.x", "bcryptjs": "^3.x",
    "jsonwebtoken": "^9.x", "migrate-mongo": "^12.x"
  },
  "scripts": {
    "dev": "ts-node-dev -r tsconfig-paths/register src/server.ts",
    "build": "tsc; tsc-alias",
    "start": "node dist/server.js",
    "migrate:up": "migrate-mongo up"
  }
}
```

**Frontend (package.json)**
```json
{
  "dependencies": {
    "react": "^19.x", "react-dom": "^19.x", "react-router-dom": "^7.x",
    "axios": "^1.x", "zustand": "^5.x", "@mui/material": "^7.x"
  },
  "scripts": { "dev": "vite", "build": "vite build" }
}
```

---

## 12. Resumen de Flujos

| Acción | Flujo |
|--------|-------|
| Login | Frontend → POST /api/auth/login → Auth Controller → Auth Service → JWT → ok(res, { user, token }) |
| Request autenticado | Axios interceptor añade `Authorization: Bearer <token>` → authGuard verifica JWT → req.user |
| CRUD | Route (authGuard) → Controller (ok/fail) → Service (lógica) → Repository (Model.find/create/update/delete) |
| Deploy | .env + SSL script → docker compose build → docker compose up -d → migrate-mongo up |

Con esto puedes replicar un proyecto similar cambiando solo las entidades, modelos y páginas de UI.
