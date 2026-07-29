# 🚀 JD Analysis AI

An AI-powered **Job Description Analysis Platform** that helps job seekers optimize their resumes based on a given Job Description (JD).

Users can paste a Job Description, upload their resume, and receive an AI-generated analysis including a match score, missing skills, strengths, weaknesses, and resume improvement suggestions.

---

# ✨ Features

## 🔐 Authentication
- Firebase Email & Password Authentication
- Secure Login & Signup
- User session management
- Store user profile in MongoDB

---

## 📄 Resume Upload
- Upload Resume in:
  - PDF
  - DOCX
  - TXT
- Automatic text extraction from uploaded resume

---

## 💼 Job Description Analysis
- Paste any Job Description
- AI compares Resume with Job Description
- Generates detailed analysis using Google Gemini AI

Includes:

- ✅ Overall Match Score
- ✅ ATS Compatibility Score
- ✅ Matching Skills
- ✅ Missing Skills
- ✅ Strengths
- ✅ Weaknesses
- ✅ Resume Improvement Suggestions
- ✅ AI Improved Resume Draft

---

## 🤖 AI Powered
- Google Gemini API
- Single backend API call for complete analysis
- Fast response generation
- Structured AI output

---

## 👤 User Dashboard
- Authentication protected routes
- User profile stored in MongoDB
- Persistent login session

---

# 🏗️ Project Architecture

```
                 React + Vite
                      │
                      │
          Axios API Requests
                      │
                      ▼
            Node.js + Express
                      │
      ┌───────────────┼───────────────┐
      │               │               │
      ▼               ▼               ▼
 Firebase Auth   Gemini API      MongoDB
```

---

# 🛠️ Tech Stack

## Frontend

- React.js
- Vite
- React Router
- Axios
- CSS

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose

## Authentication

- Firebase Authentication
- Firebase Admin SDK

## AI

- Google Gemini API

## File Processing

- PDF Parser
- Mammoth (DOCX)
- TXT Reader

---

# 📁 Project Structure

```
JD_Analysis/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── utils/
│   ├── .env.example
│   └── package.json
│
├── README.md
└── package.json
```

---

# ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/your-username/JD_Analysis.git
```

```bash
cd JD_Analysis
```

---

# 📦 Install Dependencies

## Root

```bash
npm install
```

## Frontend

```bash
cd frontend
npm install
```

## Backend

```bash
cd ../backend
npm install
```

---

# ▶️ Run Project

## Backend Only

```bash
npm run dev
```

Runs Backend on

```
http://localhost:5000
```

---

## Frontend + Backend

```bash
npm run dev:full
```

Runs:

Frontend

```
http://localhost:5173
```

Backend

```
http://localhost:5000
```

---

# 🔑 Environment Variables

## Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000

VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=your-app-id
```

---

## Backend (`backend/.env`)

```env
PORT=5000

MONGODB_URI=mongodb://127.0.0.1:27017/jd_analysis

GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.0-flash

FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-client-email
FIREBASE_PRIVATE_KEY=your-private-key
```

---

# 🔄 Application Flow

```
User Login
      │
      ▼
Upload Resume
      │
      ▼
Paste Job Description
      │
      ▼
Backend Extracts Resume Text
      │
      ▼
Gemini AI Analysis
      │
      ▼
Generate Report
      │
      ▼
Display Results
```

---

# 📊 AI Output

The application generates:

- Match Score
- ATS Score
- Missing Skills
- Matching Skills
- Resume Strengths
- Weaknesses
- Resume Suggestions
- Improved Resume Draft

---

# 🔒 Security

- Firebase Authentication
- Firebase Admin Token Verification
- Environment Variables
- Protected Backend Routes
- MongoDB User Storage

---

# 🚀 Future Improvements

- Resume Download (PDF)
- Resume Version History
- Multiple Resume Management
- Cover Letter Generator
- Interview Question Generator
- Skill Gap Learning Roadmap
- Job Recommendation Engine
- Dark Mode
- Admin Dashboard

---

# 💡 Use Cases

- College Students
- Freshers
- Job Seekers
- Career Switchers
- Placement Preparation
- Recruiters

---

# 👨‍💻 Author

**Suraj Kumar**

B.Tech CSE Student | Full Stack Developer

### Skills

- React.js
- Node.js
- Express.js
- MongoDB
- Firebase
- Java
- REST APIs
- Google Gemini API

---

# ⭐ If you found this project helpful

Give this repository a ⭐ on GitHub!
