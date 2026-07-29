const mongoose = require('mongoose')

const analysisSchema = new mongoose.Schema(
  {
    jdText: {
      type: String,
      required: true,
    },
    resumeText: {
      type: String,
      required: true,
    },
    matchScore: {
      type: Number,
      required: true,
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    improvedResume: {
      type: String,
      required: true,
    },
    rewrittenResume: {
      type: String,
      default: '',
    },
    projectIdeas: {
      type: [String],
      default: [],
    },
    atsScoreExplanation: {
      type: String,
      default: '',
    },
    rejectionInsights: {
      type: [String],
      default: [],
    },
    indiaFocusedSuggestions: {
      type: [String],
      default: [],
    },
    realExamples: {
      type: [String],
      default: [],
    },
    internshipGuidance: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model('Analysis', analysisSchema)
