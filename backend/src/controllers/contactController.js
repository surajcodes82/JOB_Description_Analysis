const Contact = require('../models/Contact')

async function contactHandler(req, res) {
  const { email } = req.body

  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ message: 'A valid email is required.' })
  }

  try {
    await Contact.create({ email: email.trim().toLowerCase() })
    res.status(200).json({ message: 'Thank you! We will reach out shortly.' })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(200).json({ message: 'You are already on our list. We will reach out soon.' })
    }
    console.error('Contact save error:', error.message)
    res.status(500).json({ message: 'Failed to save contact. Please try again.' })
  }
}

module.exports = { contactHandler }
