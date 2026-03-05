# Quick Start Guide

Follow these steps in order. Each step must complete successfully before moving to the next.

## Step-by-Step Commands

### 1. Create .env file
```bash
cd /home/jack/Documentos/Famiglia
cp .env.example .env
```

### 2. Edit .env for local development (no auth)
Open `.env` and set:
```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/appdb
JWT_SECRET=dev_secret_key_change_in_production_12345678901234567890
VITE_API_URL=http://localhost:4000
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=password
MONGO_INITDB_DATABASE=appdb
FRONTEND_PORT=80
BACKEND_PORT=4000
```

### 3. Install MongoDB (if needed)

**Ubuntu/Debian:**
```bash
# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb

# Or use official MongoDB:
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Or use Docker:**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:7
```

### 4. Install Backend Dependencies
```bash
cd /home/jack/Documentos/Famiglia/backend
npm install
```

Wait for completion. Should see: `added XXX packages`

### 5. Install Frontend Dependencies
```bash
cd /home/jack/Documentos/Famiglia/frontend
npm install
```

Wait for completion. Should see: `added XXX packages`

### 6. Run Database Migrations
```bash
cd /home/jack/Documentos/Famiglia/backend
npm run migrate:up
```

Should see: `MIGRATED UP: ...` for each migration

### 7. Start Backend (Terminal 1)
```bash
cd /home/jack/Documentos/Famiglia/backend
npm run dev
```

**Keep this terminal open!** You should see:
```
MongoDB connected
Server running on port 4000
```

### 8. Start Frontend (Terminal 2 - NEW TERMINAL)
```bash
cd /home/jack/Documentos/Famiglia/frontend
npm run dev
```

**Keep this terminal open!** You should see:
```
Local: http://localhost:3000/
```

### 9. Open Browser
Go to: `http://localhost:3000`

### 10. Create Account
- Click "Register"
- Enter name, email, password
- Click "Register"

### 11. Create Tree
- Click "Create New Tree"
- Enter name
- Click OK

### 12. Start Building!
- Click "+" to add people
- Drag to create relationships
- Use Layout button for auto-arrangement

---

## Troubleshooting Quick Fixes

**Backend error: "Cannot find module"**
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

**Frontend error: "Cannot find module"**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**MongoDB connection error**
```bash
# Check if MongoDB is running
sudo systemctl status mongod
# Or
docker ps | grep mongo

# Start MongoDB
sudo systemctl start mongod
# Or
docker start mongodb
```

**Port already in use**
```bash
# Kill process on port 4000
lsof -ti:4000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

**Migrations fail**
```bash
# Make sure MongoDB is running, then:
cd backend
npm run migrate:up
```

---

## All Commands in One Place

Copy and paste these commands one by one:

```bash
# 1. Setup
cd /home/jack/Documentos/Famiglia
cp .env.example .env

# 2. Edit .env (use nano, vim, or your editor)
nano .env

# 3. Install backend
cd backend
npm install

# 4. Install frontend
cd ../frontend
npm install

# 5. Run migrations
cd ../backend
npm run migrate:up

# 6. Start backend (keep terminal open)
npm run dev

# 7. In NEW terminal, start frontend
cd /home/jack/Documentos/Famiglia/frontend
npm run dev

# 8. Open browser to http://localhost:3000
```

---

## Verify Everything Works

1. **Backend health check:**
```bash
curl http://localhost:4000/health
```
Should return: `{"status":"ok"}`

2. **Frontend loads:**
Open `http://localhost:3000` - should see login page

3. **Database has collections:**
```bash
mongosh appdb --eval "db.getCollectionNames()"
```
Should list: users, trees, persons, etc.

---

That's it! You're ready to build family trees! 🌳
