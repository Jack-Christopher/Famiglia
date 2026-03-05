# Genealogical Tree Designer

A full-stack web application for designing and managing genealogical trees with a visual canvas interface, role-based collaboration, and Prolog-like relationship storage.

## Features

- **Visual Tree Designer**: Interactive canvas using React Flow for creating and editing family trees
- **Person Management**: Create, edit, and delete persons with photos, dates, and metadata
- **Relationship Management**: Define relationships (parent, spouse, sibling, etc.) with visual connections
- **Auto-Layout**: Three layout algorithms (hierarchical, radial, force-directed)
- **Role-Based Collaboration**: Invite users with different roles (owner, admin, editor, viewer, suggester)
- **Suggestion System**: Suggesters can propose changes that require approval
- **Authentication**: JWT-based authentication with user registration

## Tech Stack

### Backend
- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- JWT authentication
- migrate-mongo for database migrations

### Frontend
- React 19
- TypeScript
- Vite
- React Flow (@xyflow/react)
- Material-UI
- Zustand for state management
- Axios for API calls

## Project Structure

```
proyecto/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment and DB config
│   │   ├── database/
│   │   │   ├── models/       # Mongoose models
│   │   │   └── migrations/   # Database migrations
│   │   ├── modules/          # Feature modules
│   │   │   ├── auth/
│   │   │   ├── tree/
│   │   │   ├── person/
│   │   │   ├── relationship/
│   │   │   ├── treeMember/
│   │   │   └── suggestion/
│   │   └── shared/           # Shared utilities and middlewares
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── routes/           # Routing configuration
│   │   ├── services/         # API services
│   │   ├── store/            # Zustand stores
│   │   └── services/layout/  # Layout algorithms
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── .env.example
```

## Getting Started

### Prerequisites

- Node.js 20+
- Docker and Docker Compose (optional)
- MongoDB (or use Docker)

### Development Setup

1. **Clone the repository**

2. **Backend Setup**
```bash
cd backend
npm install
cp ../.env.example ../.env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

3. **Frontend Setup**
```bash
cd frontend
npm install
npm run dev
```

4. **Run Migrations**
```bash
cd backend
npm run migrate:up
```

### Docker Setup

1. **Create SSL certificates (for HTTPS)**
```bash
./scripts/create-self-signed-ssl.sh
```

2. **Set environment variables**
```bash
cp .env.example .env
# Edit .env with your values
```

3. **Build and run**
```bash
docker compose build
docker compose up -d
```

4. **Run migrations**
```bash
docker compose exec api npm run migrate:up
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `GET /api/auth/profile` - Get user profile

### Trees
- `GET /api/trees` - List user's accessible trees
- `GET /api/trees/:id` - Get tree details
- `POST /api/trees` - Create new tree
- `PUT /api/trees/:id` - Update tree
- `DELETE /api/trees/:id` - Delete tree

### Persons
- `GET /api/persons?tree_id=:treeId` - List persons in tree
- `GET /api/persons/:id` - Get person details
- `POST /api/persons` - Create person
- `PUT /api/persons/:id` - Update person
- `PUT /api/persons/:id/position` - Update person position
- `DELETE /api/persons/:id` - Delete person

### Relationships
- `GET /api/relationships?tree_id=:treeId` - List relationships
- `GET /api/relationships/person/:personId` - Get person's relationships
- `POST /api/relationships` - Create relationship
- `PUT /api/relationships/:id` - Update relationship
- `DELETE /api/relationships/:id` - Delete relationship

### Tree Members
- `GET /api/tree-members/tree/:tree_id` - List tree members
- `POST /api/tree-members/tree/:tree_id/invite` - Invite user
- `PUT /api/tree-members/tree/:tree_id/user/:user_id/role` - Update role
- `DELETE /api/tree-members/tree/:tree_id/user/:user_id` - Remove member

### Suggestions
- `GET /api/suggestions?tree_id=:treeId` - List suggestions
- `POST /api/suggestions` - Create suggestion
- `POST /api/suggestions/:id/approve` - Approve suggestion
- `POST /api/suggestions/:id/reject` - Reject suggestion

## Data Model

### User
- email, password, full_name, role, is_active

### Tree
- user_id (owner), name, description, is_public, settings

### Person
- tree_id, first_name, last_name, birth_date, death_date, gender, photos, notes, position

### Relationship
- tree_id, type, from_person_id, to_person_id, metadata, is_verified

### TreeMember
- tree_id, user_id, role (owner|admin|editor|viewer|suggester), invited_by

### Suggestion
- tree_id, person_id?, relationship_id?, type, data, suggested_by, status, reviewed_by

## License

MIT
