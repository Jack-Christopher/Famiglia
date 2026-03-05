# Complete Setup Guide - Genealogical Tree Designer

This guide will walk you through every single step to get the application running.

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js 18+ (you have v18.20.4)
- ✅ npm (comes with Node.js)
- ✅ MongoDB (we'll set this up)
- ✅ Git (optional, for version control)

## Step 1: Create Environment File

1. Copy the example environment file:
```bash
cd /home/jack/Documentos/Famiglia
cp .env.example .env
```

2. Open `.env` in your editor and configure it:
```bash
nano .env
# or
code .env
```

3. Set these values (for local development):
```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/appdb
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_min_32_chars
VITE_API_URL=http://localhost:4000
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=password123
MONGO_INITDB_DATABASE=appdb
FRONTEND_PORT=80
BACKEND_PORT=4000
```

**Important**: Change `JWT_SECRET` to a long random string (at least 32 characters).

## Step 2: Install MongoDB (if not installed)

### Option A: Install MongoDB locally

**Ubuntu/Debian:**
```bash
# Import MongoDB public GPG key
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

**macOS (with Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

**Windows:**
Download and install from: https://www.mongodb.com/try/download/community

### Option B: Use Docker (Recommended)

If you have Docker installed, you can use the docker-compose setup (see Step 8).

### Verify MongoDB is running:
```bash
mongosh --eval "db.version()"
# or
mongo --eval "db.version()"
```

## Step 3: Setup Backend

1. Navigate to backend directory:
```bash
cd /home/jack/Documentos/Famiglia/backend
```

2. Install dependencies:
```bash
npm install
```

This will install all packages listed in `package.json`. Wait for it to complete (may take 2-5 minutes).

3. Verify installation:
```bash
ls node_modules | head -5
```

You should see folders like `express`, `mongoose`, etc.

## Step 4: Setup Frontend

1. Navigate to frontend directory:
```bash
cd /home/jack/Documentos/Famiglia/frontend
```

2. Install dependencies:
```bash
npm install
```

This will install React, React Flow, Material-UI, etc. Wait for it to complete (may take 3-5 minutes).

3. Verify installation:
```bash
ls node_modules | head -5
```

You should see folders like `react`, `@xyflow`, etc.

## Step 5: Run Database Migrations

1. Make sure MongoDB is running (see Step 2).

2. Navigate to backend:
```bash
cd /home/jack/Documentos/Famiglia/backend
```

3. Run migrations:
```bash
npm run migrate:up
```

This will create all the database collections and indexes.

**Expected output:**
```
MIGRATED UP: 20241201000000-create-users.js
MIGRATED UP: 20241201000001-create-trees.js
MIGRATED UP: 20241201000002-create-persons.js
MIGRATED UP: 20241201000003-create-relationships.js
MIGRATED UP: 20241201000004-create-tree-members.js
MIGRATED UP: 20241201000005-create-suggestions.js
MIGRATED UP: 20241201000006-create-events.js
```

4. Verify collections were created:
```bash
mongosh appdb --eval "db.getCollectionNames()"
```

You should see: `users`, `trees`, `persons`, `relationships`, `tree_members`, `suggestions`, `events`

## Step 6: Start Backend Server

1. Navigate to backend:
```bash
cd /home/jack/Documentos/Famiglia/backend
```

2. Start the development server:
```bash
npm run dev
```

**Expected output:**
```
MongoDB connected
Server running on port 4000
```

3. **Keep this terminal open!** The server needs to keep running.

4. Test the server:
Open a new terminal and run:
```bash
curl http://localhost:4000/health
```

You should get: `{"status":"ok"}`

## Step 7: Start Frontend Server

1. Open a **NEW terminal window** (keep backend running).

2. Navigate to frontend:
```bash
cd /home/jack/Documentos/Famiglia/frontend
```

3. Start the development server:
```bash
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

4. **Keep this terminal open too!**

## Step 8: Access the Application

1. Open your web browser.

2. Navigate to: `http://localhost:3000`

3. You should see the login page.

4. **Create your first account:**
   - Click "Register" tab
   - Enter:
     - Full Name: Your Name
     - Email: test@example.com
     - Password: password123
   - Click "Register"

5. You should be redirected to the dashboard.

6. **Create your first tree:**
   - Click "Create New Tree"
   - Enter a name: "My Family Tree"
   - Click OK

7. You should see the tree designer canvas!

## Step 9: Test the Application

1. **Add a person:**
   - Click the "+" button in the sidebar (or click on the canvas)
   - Fill in:
     - First Name: John
     - Last Name: Doe
     - Birth Date: 1980-01-01
   - Click "Create"

2. **Add another person:**
   - Click "+" again
   - First Name: Jane
   - Last Name: Doe
   - Click "Create"

3. **Create a relationship:**
   - Drag from one node's bottom handle to another node's top handle
   - Select relationship type: "Spouse"
   - Click "Create"

4. **Try auto-layout:**
   - Click "Layout" button (top right)
   - Select "Hierarchical" or "Radial"

## Troubleshooting

### Backend won't start

**Error: "MongoDB connection error"**
- Check MongoDB is running: `sudo systemctl status mongod`
- Check MONGO_URI in `.env` is correct
- Try: `mongosh --eval "db.version()`

**Error: "Port 4000 already in use"**
- Find and kill the process: `lsof -ti:4000 | xargs kill -9`
- Or change PORT in `.env`

**Error: "Cannot find module"**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

### Frontend won't start

**Error: "Port 3000 already in use"**
- Find and kill: `lsof -ti:3000 | xargs kill -9`
- Or Vite will automatically use next available port

**Error: "Cannot find module"**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

**Error: "Failed to fetch" or CORS errors**
- Make sure backend is running on port 4000
- Check `VITE_API_URL` in `.env` matches backend URL

### Database issues

**Migrations fail:**
- Make sure MongoDB is running
- Check MONGO_URI in `.env`
- Try connecting manually: `mongosh "mongodb://localhost:27017/appdb"`

**Collections not created:**
- Run migrations again: `npm run migrate:up`
- Check MongoDB logs: `sudo tail -f /var/log/mongodb/mongod.log`

## Alternative: Docker Setup

If you prefer using Docker:

1. **Create SSL certificates:**
```bash
cd /home/jack/Documentos/Famiglia
chmod +x scripts/create-self-signed-ssl.sh
./scripts/create-self-signed-ssl.sh
```

2. **Configure .env** (same as Step 1)

3. **Build and start:**
```bash
docker compose build
docker compose up -d
```

4. **Run migrations:**
```bash
docker compose exec api npm run migrate:up
```

5. **Access:**
- Frontend: `http://localhost` (or `https://localhost` if using SSL)
- Backend API: `http://localhost:4000`

6. **View logs:**
```bash
docker compose logs -f
```

7. **Stop:**
```bash
docker compose down
```

## Next Steps

Once everything is running:

1. ✅ Create your account
2. ✅ Create a tree
3. ✅ Add family members
4. ✅ Create relationships
5. ✅ Invite collaborators (via Tree Settings)
6. ✅ Use suggestions system for collaborative editing

## Development Tips

- **Backend hot reload**: Already enabled with `ts-node-dev`
- **Frontend hot reload**: Already enabled with Vite
- **Database GUI**: Consider installing MongoDB Compass for visual database management
- **API testing**: Use Postman or curl to test API endpoints

## Production Deployment

For production:
1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET` (generate with: `openssl rand -base64 32`)
3. Use a real MongoDB instance (not localhost)
4. Set up proper SSL certificates
5. Use environment variables for all secrets
6. Build frontend: `cd frontend && npm run build`
7. Build backend: `cd backend && npm run build`

---

**Need help?** Check the logs in both terminal windows for error messages.
