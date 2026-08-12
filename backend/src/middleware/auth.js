const { getFirebaseAuth } = require('../services/firebaseAdmin')

async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''

  if (!token) {
    return res.status(401).json({ message: 'Missing authentication token.' })
  }

  try {
    const decoded = await getFirebaseAuth().verifyIdToken(token)
    req.firebaseUid = decoded.uid
    req.firebaseEmail = decoded.email || ''
    return next()
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token. Please login again.',
      error: error.message,
    })
  }
}

module.exports = {
  requireAuth,
}
