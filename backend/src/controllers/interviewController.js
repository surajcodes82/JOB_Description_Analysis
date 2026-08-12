const { generateInterviewQuestions, CATEGORIES } = require('../services/interviewQuestionGenerator')

async function generateInterviewQuestionsHandler(req, res) {
  try {
    const { jdText = '', category = 'all' } = req.body

    if (!jdText.trim()) {
      return res.status(400).json({ message: 'Job description is required.' })
    }

    const result = await generateInterviewQuestions(jdText, category)

    return res.status(200).json({
      message: 'Interview questions generated.',
      data: {
        ...result,
        supportedCategories: CATEGORIES,
      },
    })
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to generate interview questions.',
      error: error.message,
    })
  }
}

module.exports = {
  generateInterviewQuestionsHandler,
}
