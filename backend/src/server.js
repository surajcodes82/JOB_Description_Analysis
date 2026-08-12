const path = require('node:path')
const fs = require('node:fs')
const dotenv = require('dotenv')
const express = require('express')
const cors = require('cors')
const multer = require('multer')

// Always load backend/.env regardless of the current working directory.
dotenv.config({ path: path.join(__dirname, '..', '.env') })

const { analyzeHandler, listRecentAnalysesHandler, downloadDocxHandler, downloadPdfHandler, previewAnalysisHandler } = require('./controllers/analyzeController')
const { createSessionHandler } = require('./controllers/authController')
const { contactHandler } = require('./controllers/contactController')
const { optimizeKeywordsHandler, listResumesHandler, createResumeHandler, getResumeHandler, updateResumeHandler, deleteResumeHandler, saveImprovedResumeHandler } = require('./controllers/resumeController')
const { generateCoverLetterHandler } = require('./controllers/coverLetterController')
const { generateInterviewQuestionsHandler } = require('./controllers/interviewController')
const { requireAuth } = require('./middleware/auth')
const { connectMongo, getDbStatus } = require('./config/database')

const app = express()
const port = Number(process.env.PORT || 5000)

if (process.env.SARVAM_API_KEY) {
  console.log('LLM provider: Sarvam AI')
} else if (process.env.GEMINI_API_KEY) {
  console.log('LLM provider: Google Gemini')
} else {
  console.warn('No LLM API key set (SARVAM_API_KEY or GEMINI_API_KEY). The /api/analyze endpoint will use rule-based heuristic analysis only.')
}

const uploadDirectory = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true })
}

const upload = multer({ dest: uploadDirectory })

app.use(cors())
app.use(express.json({ limit: '4mb' }))

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'JD Analysis backend is running.',
    endpoints: [
      'GET /api/health',
      'POST /api/auth/session',
      'POST /api/analyze',
      'GET /api/analyses/recent',
      'POST /api/contact',
      'POST /api/resume/download/docx',
      'POST /api/resume/download/pdf',
      'POST /api/resume/preview',
      'POST /api/keywords/optimize',
      'GET /api/resumes',
      'POST /api/resumes',
      'POST /api/resumes/improved',
      'POST /api/cover-letter/generate',
      'POST /api/interview/generate',
    ],
  })
})

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    database: getDbStatus(),
  })
})

app.post('/api/auth/session', createSessionHandler)
app.post('/api/analyze', upload.single('resume'), analyzeHandler)
app.get('/api/analyses/recent', listRecentAnalysesHandler)
app.post('/api/contact', contactHandler)
app.post('/api/resume/download/docx', downloadDocxHandler)
app.post('/api/resume/download/pdf', downloadPdfHandler)
app.post('/api/resume/preview', previewAnalysisHandler)

app.post('/api/keywords/optimize', optimizeKeywordsHandler)
app.post('/api/cover-letter/generate', generateCoverLetterHandler)
app.post('/api/interview/generate', generateInterviewQuestionsHandler)

app.get('/api/resumes', requireAuth, listResumesHandler)
app.post('/api/resumes', requireAuth, createResumeHandler)
app.post('/api/resumes/improved', requireAuth, saveImprovedResumeHandler)
app.get('/api/resumes/:id', requireAuth, getResumeHandler)
app.put('/api/resumes/:id', requireAuth, updateResumeHandler)
app.delete('/api/resumes/:id', requireAuth, deleteResumeHandler)

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err?.message || err)
  res.status(500).json({
    message: 'Internal server error.',
    error: err?.message || 'Unknown error',
  })
})

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`)
})

connectMongo().catch((error) => {
  console.error('MongoDB bootstrap failed:', error.message)
})
