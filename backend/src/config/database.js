const mongoose = require('mongoose')

let lastError = ''

function getDbStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  }

  return {
    state: states[mongoose.connection.readyState] || 'unknown',
    isConnected: mongoose.connection.readyState === 1,
    name: mongoose.connection.name || '',
    host: mongoose.connection.host || '',
    error: lastError,
  }
}

async function connectMongo() {
  const mongoUri = process.env.MONGODB_URI

  if (!mongoUri) {
    lastError = 'MONGODB_URI not provided.'
    console.warn('MONGODB_URI not provided. Running without database persistence.')
    return
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
    })
    lastError = ''
    console.log('MongoDB connected.')
  } catch (error) {
    lastError = error.message
    console.error('MongoDB connection failed:', error.message)
  }
}

module.exports = {
  connectMongo,
  getDbStatus,
}
