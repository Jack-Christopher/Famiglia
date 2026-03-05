# Docker Development Setup - Pasos Exactos

## Paso 1: Construir y levantar los contenedores

```bash
cd /home/jack/Documentos/Famiglia
docker compose -f docker-compose.dev.yml up --build
```

**Qué hace esto:**
- Construye las imágenes de Docker para frontend, backend y MongoDB
- Levanta los 3 contenedores
- Monta los volúmenes para hot-reload (cambios en código se reflejan automáticamente)

**Espera a ver:**
```
✓ Container app_db          Started
✓ Container app_api         Started  
✓ Container app_frontend    Started
```

**Mantén esta terminal abierta** - verás los logs de todos los servicios.

---

## Paso 2: Ejecutar migraciones de base de datos

Abre una **NUEVA terminal** y ejecuta:

```bash
cd /home/jack/Documentos/Famiglia
docker compose -f docker-compose.dev.yml exec api npm run migrate:up
```

**Qué hace esto:**
- Ejecuta las migraciones dentro del contenedor del backend
- Crea todas las colecciones en MongoDB

**Deberías ver:**
```
MIGRATED UP: 20241201000000-create-users.js
MIGRATED UP: 20241201000001-create-trees.js
MIGRATED UP: 20241201000002-create-persons.js
MIGRATED UP: 20241201000003-create-relationships.js
MIGRATED UP: 20241201000004-create-tree-members.js
MIGRATED UP: 20241201000005-create-suggestions.js
MIGRATED UP: 20241201000006-create-events.js
```

---

## Paso 3: Verificar que todo está corriendo

### Verificar backend:
```bash
curl http://localhost:4000/health
```

**Debería devolver:** `{"status":"ok"}`

### Verificar frontend:
Abre tu navegador y ve a: `http://localhost:3000`

**Deberías ver:** La página de login

### Verificar MongoDB:
```bash
docker compose -f docker-compose.dev.yml exec db mongosh appdb --eval "db.getCollectionNames()"
```

**Deberías ver:** Lista de colecciones (users, trees, persons, etc.)

---

## Paso 4: Usar la aplicación

1. **Abre el navegador:** `http://localhost:3000`
2. **Crea una cuenta:**
   - Click en "Register"
   - Completa el formulario
   - Click "Register"
3. **Crea un árbol:**
   - Click "Create New Tree"
   - Ingresa un nombre
   - Click OK
4. **¡Empieza a construir tu árbol genealógico!**

---

## Comandos útiles

### Ver logs de todos los servicios:
```bash
docker compose -f docker-compose.dev.yml logs -f
```

### Ver logs de un servicio específico:
```bash
# Backend
docker compose -f docker-compose.dev.yml logs -f api

# Frontend
docker compose -f docker-compose.dev.yml logs -f frontend

# Database
docker compose -f docker-compose.dev.yml logs -f db
```

### Detener los contenedores:
```bash
docker compose -f docker-compose.dev.yml down
```

### Detener y eliminar volúmenes (resetea la base de datos):
```bash
docker compose -f docker-compose.dev.yml down -v
```

### Reiniciar un servicio específico:
```bash
docker compose -f docker-compose.dev.yml restart api
```

### Ejecutar comandos dentro de un contenedor:
```bash
# Backend shell
docker compose -f docker-compose.dev.yml exec api sh

# Database shell
docker compose -f docker-compose.dev.yml exec db mongosh appdb
```

---

## Troubleshooting

### Los contenedores no inician

**Error: "port already in use"**
```bash
# Ver qué está usando el puerto
sudo lsof -i :3000
sudo lsof -i :4000
sudo lsof -i :27017

# Matar el proceso
sudo kill -9 <PID>
```

**Error: "Cannot connect to Docker daemon"**
```bash
# Verificar Docker está corriendo
sudo systemctl status docker

# Iniciar Docker
sudo systemctl start docker
```

### Backend no se conecta a MongoDB

**Verificar MongoDB está corriendo:**
```bash
docker compose -f docker-compose.dev.yml ps
```

**Verificar logs:**
```bash
docker compose -f docker-compose.dev.yml logs db
docker compose -f docker-compose.dev.yml logs api
```

### Cambios en código no se reflejan

**Verificar volúmenes están montados:**
```bash
docker compose -f docker-compose.dev.yml config
```

**Reiniciar el servicio:**
```bash
docker compose -f docker-compose.dev.yml restart api
docker compose -f docker-compose.dev.yml restart frontend
```

### Migraciones fallan

**Ejecutar manualmente:**
```bash
docker compose -f docker-compose.dev.yml exec api npm run migrate:up
```

**Verificar conexión a MongoDB:**
```bash
docker compose -f docker-compose.dev.yml exec api sh
# Dentro del contenedor:
mongosh "mongodb://admin:password@db:27017/appdb?authSource=admin"
```

---

## Resumen de comandos principales

```bash
# Iniciar todo
docker compose -f docker-compose.dev.yml up --build

# En otra terminal - Ejecutar migraciones
docker compose -f docker-compose.dev.yml exec api npm run migrate:up

# Ver logs
docker compose -f docker-compose.dev.yml logs -f

# Detener todo
docker compose -f docker-compose.dev.yml down
```

---

## URLs de acceso

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:4000
- **Backend Health:** http://localhost:4000/health
- **MongoDB:** mongodb://admin:password@localhost:27017/appdb?authSource=admin

---

¡Listo! Con estos pasos deberías tener todo funcionando en Docker. 🐳
