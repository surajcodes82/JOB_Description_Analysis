const { generateCoverLetter } = require('../services/coverLetterGenerator')

async function generateCoverLetterHandler(req, res) {
  try {
    const { jdText = '', candidateName = '', extraContext = '' } = req.body

    if (!jdText.trim()) {
      return res.status(400).json({ message: 'Job description is required.' })
    }

    const result = await generateCoverLetter(jdText, candidateName, extraContext)

    return res.status(200).json({
      message: 'Cover letter generated.',
      data: result,
    })
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to generate cover letter.',
      error: error.message,
    })
  }
}

module.exports = {
  generateCoverLetterHandler,
}
