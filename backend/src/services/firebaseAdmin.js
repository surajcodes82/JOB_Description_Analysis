const admin = require('firebase-admin')

let firebaseApp = null

function getFirebaseCredentials() {
  const projectId = process.env.FIREBASE_PROJECT_ID
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
  const privateKey = process.env.FIREBASE_PRIVATE_KEY

  if (!projectId || !clientEmail || !privateKey) {
    return null
  }

  return {
    projectId,
    clientEmail,
    privateKey: privateKey.replace(/\\n/g, '\n'),
  }
}

function getFirebaseAuth() {
  if (firebaseApp) {
    return admin.auth(firebaseApp)
  }

  const credentials = getFirebaseCredentials()
  if (!credentials) {
    throw new Error('Firebase Admin credentials are missing in environment variables.')
  }

  firebaseApp = admin.initializeApp({
    credential: admin.credential.cert(credentials),
  })

  return admin.auth(firebaseApp)
}

module.exports = {
  getFirebaseAuth,
}
