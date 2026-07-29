const User = require('../models/User')
const { getFirebaseAuth } = require('../services/firebaseAdmin')

async function createSessionHandler(req, res) {
  const { idToken = '' } = req.body

  if (!idToken.trim()) {
    return res.status(400).json({ message: 'idToken is required.' })
  }

  try {
    const auth = getFirebaseAuth()
    const decoded = await auth.verifyIdToken(idToken)

    const firebaseUid = decoded.uid
    const email = decoded.email || ''

    if (!email) {
      return res.status(400).json({ message: 'Firebase token does not contain an email.' })
    }

    let userData = {
      firebaseUid,
      email,
      displayName: decoded.name || '',
      photoURL: decoded.picture || '',
      lastLoginAt: new Date(),
    }

    if (User.db.readyState === 1) {
      const user = await User.findOneAndUpdate(
        { firebaseUid },
        {
          $set: userData,
          $setOnInsert: {
            createdAt: new Date(),
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )

      userData = {
        id: String(user._id),
        firebaseUid: user.firebaseUid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        lastLoginAt: user.lastLoginAt,
      }
    }

    return res.status(200).json({
      message: 'Authenticated successfully.',
      user: userData,
    })
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired Firebase token.',
      error: error.message,
    })
  }
}

module.exports = {
  createSessionHandler,
}
