## SSVoting - Full Stack Auth (JWT)

### Tech Stack
- HTML, CSS, JavaScript (frontend base)
- ReactJS (Vite)
- Node.js (Express)
- MongoDB (use MongoDB Compass for local DB management)

### Requirements
- Node 18+
- MongoDB installed locally (recommended) and MongoDB Compass for managing your database
- A MongoDB connection string (for local dev, see below)

### Structure
```
backend/
  server.js
  package.json
  .env
  config/db.js
  models/User.js
  controllers/authController.js
  routes/authRoutes.js
  middleware/authMiddleware.js
  utils/generateToken.js
frontend/
  package.json
  vite.config.js
  public/index.html
  src/
    main.jsx
    App.jsx
    services/api.js
    context/AuthContext.jsx
    components/ProtectedRoute.jsx
    pages/{Login,Signup,Home}.jsx
```

### Backend setup
1. Create `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/ssvoting
JWT_SECRET=change_this_secret
PORT=5000
CORS_ORIGIN=http://localhost:5173
```
2. Install and run:
```
cd backend
npm install
npm run dev
```

3. (Optional) Using MongoDB Compass
- Open MongoDB Compass
- Connect to `mongodb://localhost:27017`
- You will see/use the `ssvoting` database once the app runs and writes data

### Frontend setup
1. Optional: Create `frontend/.env`:
```
VITE_API_URL=http://localhost:5000
```
2. Install and run:
```
cd frontend
npm install
npm run dev
```

### Auth flow
- Signup: `POST /api/auth/signup` { name, email, password }
- Login: `POST /api/auth/login` { email, password }
- Me: `GET /api/auth/me` (requires auth)
- Logout: `POST /api/auth/logout` (requires auth)

JWT is stored in an HTTP-only cookie. Frontend sends requests with `withCredentials: true`.

No output/behavior has been changed by the tech stack clarification above; this update only documents that the project uses HTML/CSS/JS with React on the frontend, Node.js on the backend, and MongoDB (managed locally via MongoDB Compass).





