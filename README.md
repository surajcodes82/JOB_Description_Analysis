# JD Analysis (Frontend + Backend)

This project helps users:

- Paste a Job Description
- Upload Resume (`.pdf`, `.docx`, `.txt`)
- Get AI-style match score, missing skills, and an improved resume draft
- Signup/Login with Firebase Auth and store user session profile in MongoDB
- Run JD + resume comparison using Gemini in a single backend call

## Project Structure

- `frontend/` - React (Vite) UI
- `backend/` - Node.js + Express API with MongoDB model

## Quick Run Commands (From Project Root)

```bash
npm run dev
```

Starts backend only on `http://localhost:5000`.

```bash
npm run dev:full
```

Starts backend + frontend together.

## 1) Frontend Setup

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

Add Firebase client values in `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef123456
```

## 2) Backend Setup

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Backend runs on `http://localhost:5000`.

Add Firebase Admin values in `backend/.env` (from Firebase service account):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/jd_analysis
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.0-flash
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
```

To create service-account credentials:

1. Firebase Console -> Project Settings -> Service Accounts
2. Generate private key
3. Use `project_id`, `client_email`, `private_key` in backend env

## API

- `GET /api/health`
- `POST /api/auth/session`
  - body: `{ "idToken": "<firebase-id-token>" }`
  - verifies Firebase token and upserts user in MongoDB
- `POST /api/analyze`
  - form-data fields:
    - `jdText` (string)
    - `resume` (file)
  - optional: `resumeText` (string)
  - backend flow:
    - receive JD + resume
    - parse uploaded resume text
    - send both to Gemini in one request
    - return structured JSON (`matchScore`, `requiredSkills`, `matchedSkills`, `missingSkills`, `improvedResume`)

## Notes

- MongoDB is optional for startup. If `MONGODB_URI` is not provided, analysis works but data is not persisted.
- Resume parsing supports `.txt`, `.pdf`, and `.docx`.
- Firebase Admin env vars are required for authenticated session sync endpoint.
- `GEMINI_API_KEY` is required for `/api/analyze`.
