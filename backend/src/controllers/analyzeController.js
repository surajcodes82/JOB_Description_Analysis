const fs = require('node:fs/promises')
const Analysis = require('../models/Analysis')
const { analyzeResumeWithLlm } = require('../services/geminiAnalyzer')
const { parseResumeFile } = require('../services/resumeParser')

async function analyzeHandler(req, res) {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ message: 'Invalid request body. Use multipart/form-data with jdText and resume fields.' })
    }

    const { jdText = '', resumeText = '' } = req.body
    const resumeFile = req.file

    let parsedResumeText = resumeText

    if (resumeFile) {
      parsedResumeText = await parseResumeFile(resumeFile)
    }

    if (!jdText.trim()) {
      return res.status(400).json({ message: 'Job description is required.' })
    }

    if (!parsedResumeText.trim()) {
      return res.status(400).json({ message: 'Resume text or upload is required.' })
    }

    const analysis = await analyzeResumeWithLlm(jdText, parsedResumeText)

    if (Analysis.db.readyState === 1) {
      await Analysis.create({
        jdText,
        resumeText: parsedResumeText,
        ...analysis,
      })
    }

    return res.status(200).json({
      message: 'Analysis complete',
      data: analysis,
    })
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to analyze resume.',
      error: error.message,
    })
  } finally {
    const file = req?.file
    if (file?.path) {
      await fs.unlink(file.path).catch(() => {})
    }
  }
}

async function listRecentAnalysesHandler(req, res) {
  const limit = Math.min(Number(req.query.limit || 10), 50)

  if (Analysis.db.readyState !== 1) {
    return res.status(503).json({
      message: 'Database is not connected.',
      data: [],
    })
  }

  try {
    const items = await Analysis.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .select({
        jdText: 0,
        resumeText: 0,
      })
      .lean()

    return res.status(200).json({
      message: 'Recent analyses fetched.',
      count: items.length,
      data: items,
    })
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch analysis history.',
      error: error.message,
    })
  }
}

module.exports = {
  analyzeHandler,
  listRecentAnalysesHandler,
}
