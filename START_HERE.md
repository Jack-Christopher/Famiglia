# 🚀 START HERE - Setup Instructions

## Choose Your Path

### Option 1: Quick Start (Recommended for First Time)
👉 **Read: `QUICK_START.md`** - Simple step-by-step commands

### Option 2: Detailed Guide
👉 **Read: `SETUP_GUIDE.md`** - Complete guide with explanations

---

## The Fastest Way (Copy-Paste These Commands)

### Terminal 1 - Backend Setup
```bash
cd /home/jack/Documentos/Famiglia/backend
npm install
npm run migrate:up
npm run dev
```

### Terminal 2 - Frontend Setup (Open NEW terminal)
```bash
cd /home/jack/Documentos/Famiglia/frontend
npm install
npm run dev
```

### Browser
Open: `http://localhost:3000`

---

## Prerequisites You Need

1. ✅ **Node.js** - You have v18.20.4 ✓
2. ⚠️ **MongoDB** - Need to install (see below)
3. ✅ **npm** - Comes with Node.js ✓

---

## Install MongoDB (Choose One)

### Option A: Docker (Easiest)
```bash
docker run -d -p 27017:27017 --name mongodb mongo:7
```

### Option B: System Package (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

### Option C: Official MongoDB (Ubuntu)
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

---

## What Happens Next?

1. **Backend runs on:** `http://localhost:4000`
2. **Frontend runs on:** `http://localhost:3000`
3. **Database runs on:** `mongodb://localhost:27017`

---

## First Time Setup Checklist

- [ ] MongoDB is installed and running
- [ ] `.env` file exists (already created for you)
- [ ] Backend dependencies installed (`npm install` in backend/)
- [ ] Frontend dependencies installed (`npm install` in frontend/)
- [ ] Migrations run (`npm run migrate:up` in backend/)
- [ ] Backend server running (`npm run dev` in backend/)
- [ ] Frontend server running (`npm run dev` in frontend/)
- [ ] Browser opens to `http://localhost:3000`

---

## Need Help?

- **Detailed guide:** See `SETUP_GUIDE.md`
- **Quick reference:** See `QUICK_START.md`
- **Troubleshooting:** See Troubleshooting section in `SETUP_GUIDE.md`

---

## Ready? Start Here:

```bash
# 1. Make sure MongoDB is running
sudo systemctl status mongod
# or
docker ps | grep mongo

# 2. Install backend
cd /home/jack/Documentos/Famiglia/backend
npm install

# 3. Install frontend  
cd ../frontend
npm install

# 4. Run migrations
cd ../backend
npm run migrate:up

# 5. Start backend (Terminal 1)
npm run dev

# 6. Start frontend (Terminal 2 - NEW TERMINAL)
cd /home/jack/Documentos/Famiglia/frontend
npm run dev

# 7. Open browser
# Go to: http://localhost:3000
```

**That's it!** 🎉
