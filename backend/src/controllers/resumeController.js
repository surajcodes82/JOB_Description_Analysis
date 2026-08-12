const Resume = require('../models/Resume')
const { optimizeKeywords } = require('../services/keywordOptimizer')
const { buildImprovedResume } = require('../services/analyzer')

async function optimizeKeywordsHandler(req, res) {
  try {
    const { jdText = '', resumeText = '' } = req.body

    if (!jdText.trim()) {
      return res.status(400).json({ message: 'Job description is required.' })
    }

    if (!resumeText.trim()) {
      return res.status(400).json({ message: 'Resume text is required.' })
    }

    const result = await optimizeKeywords(jdText, resumeText)

    return res.status(200).json({
      message: 'Keyword optimization complete.',
      data: result,
    })
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to optimize keywords.',
      error: error.message,
    })
  }
}

async function listResumesHandler(req, res) {
  if (Resume.db.readyState !== 1) {
    return res.status(503).json({ message: 'Database is not connected.', data: [] })
  }

  try {
    const items = await Resume.find({ userId: req.firebaseUid }).sort({ updatedAt: -1 }).lean()
    return res.status(200).json({ message: 'Resumes fetched.', count: items.length, data: items })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch resumes.', error: error.message })
  }
}

async function createResumeHandler(req, res) {
  if (Resume.db.readyState !== 1) {
    return res.status(503).json({ message: 'Database is not connected.' })
  }

  try {
    const { title = '', role = '', resumeText = '' } = req.body

    if (!title.trim()) {
      return res.status(400).json({ message: 'Resume title is required.' })
    }

    if (!resumeText.trim()) {
      return res.status(400).json({ message: 'Resume text is required.' })
    }

    const resume = await Resume.create({
      userId: req.firebaseUid,
      title: title.trim(),
      role: role.trim(),
      resumeText,
    })

    return res.status(201).json({ message: 'Resume saved.', data: resume })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to save resume.', error: error.message })
  }
}

async function saveImprovedResumeHandler(req, res) {
  if (Resume.db.readyState !== 1) {
    return res.status(503).json({ message: 'Database is not connected.' })
  }

  try {
    const { originalResumeText = '', jdText = '', analysisResult = {} } = req.body

    if (!originalResumeText.trim()) {
      return res.status(400).json({ message: 'Original resume text is required.' })
    }

    if (!jdText.trim()) {
      return res.status(400).json({ message: 'Job description is required.' })
    }

    const missingSkills = Array.isArray(analysisResult.missingSkills) ? analysisResult.missingSkills : []
    const improvedResumeText = buildImprovedResume(originalResumeText, missingSkills, jdText)

    const timestamp = new Date().toISOString().split('T')[0]
    const title = `AI Improved - ${timestamp}`
    const role = analysisResult.targetRole || ''

    const resume = await Resume.create({
      userId: req.firebaseUid,
      title: title.trim(),
      role: role.trim(),
      resumeText: improvedResumeText,
    })

    return res.status(201).json({ message: 'Improved resume saved as new version.', data: resume })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to save improved resume.', error: error.message })
  }
}

async function getResumeHandler(req, res) {
  if (Resume.db.readyState !== 1) {
    return res.status(503).json({ message: 'Database is not connected.' })
  }

  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.firebaseUid }).lean()
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found.' })
    }
    return res.status(200).json({ message: 'Resume fetched.', data: resume })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch resume.', error: error.message })
  }
}

async function updateResumeHandler(req, res) {
  if (Resume.db.readyState !== 1) {
    return res.status(503).json({ message: 'Database is not connected.' })
  }

  try {
    const { title, role, resumeText } = req.body
    const updates = {}

    if (title !== undefined) updates.title = title.trim()
    if (role !== undefined) updates.role = role.trim()
    if (resumeText !== undefined) updates.resumeText = resumeText

    if (updates.title === '' ) {
      return res.status(400).json({ message: 'Resume title cannot be empty.' })
    }

    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.firebaseUid },
      { $set: updates },
      { new: true, runValidators: true },
    )

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found.' })
    }

    return res.status(200).json({ message: 'Resume updated.', data: resume })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update resume.', error: error.message })
  }
}

async function deleteResumeHandler(req, res) {
  if (Resume.db.readyState !== 1) {
    return res.status(503).json({ message: 'Database is not connected.' })
  }

  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.firebaseUid })
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found.' })
    }
    return res.status(200).json({ message: 'Resume deleted.' })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete resume.', error: error.message })
  }
}

module.exports = {
  optimizeKeywordsHandler,
  listResumesHandler,
  createResumeHandler,
  getResumeHandler,
  updateResumeHandler,
  deleteResumeHandler,
  saveImprovedResumeHandler,
}
