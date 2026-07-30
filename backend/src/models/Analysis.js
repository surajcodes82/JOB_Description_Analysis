const mongoose = require('mongoose')

const analysisSchema = new mongoose.Schema(
  {
    jdText: { type: String, required: true },
    resumeText: { type: String, required: true },
    matchScore: { type: Number, required: true },
    requiredSkills: { type: [String], default: [] },
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    atsScoreBefore: { type: Number, default: 0 },
    atsScoreAfter: { type: Number, default: 0 },
    missingTechnologies: { type: [String], default: [] },
    missingKeywords: { type: [String], default: [] },
    missingResponsibilities: { type: [String], default: [] },
    missingTools: { type: [String], default: [] },
    missingSoftSkills: { type: [String], default: [] },
    atsKeywords: { type: [String], default: [] },
    sectionInjections: { type: mongoose.Schema.Types.Mixed, default: [] },
    keywordsAdded: { type: Number, default: 0 },
    skillsAdded: { type: Number, default: 0 },
    sectionsUpdated: { type: [String], default: [] },
    projectIdeas: { type: [String], default: [] },
    atsScoreExplanation: { type: String, default: '' },
    rejectionInsights: { type: [String], default: [] },
    indiaFocusedSuggestions: { type: [String], default: [] },
    realExamples: { type: [String], default: [] },
    internshipGuidance: { type: String, default: '' },
  },
  { timestamps: true },
)

module.exports = mongoose.model('Analysis', analysisSchema)
