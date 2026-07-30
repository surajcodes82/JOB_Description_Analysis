const { analyzeResumeMatch } = require('./analyzer')

function getGeminiApiUrl() {
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash'
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
}

function getSarvamApiUrl() {
  return 'https://api.sarvam.ai/v1/chat/completions'
}

function getSarvamModel() {
  return process.env.SARVAM_MODEL || 'sarvam-105b'
}

const JD_KEEP_KEYWORDS = [
  'skill',
  'skills',
  'requirement',
  'requirements',
  'responsibility',
  'responsibilities',
  'qualification',
  'qualifications',
  'must have',
  'good to have',
  'experience',
  'stack',
  'technology',
  'tech',
  'role',
  'what you will do',
  'what you bring',
]

const JD_DROP_KEYWORDS = [
  'about us',
  'about company',
  'company overview',
  'who we are',
  'culture',
  'benefits',
  'perks',
  'compensation',
  'salary',
  'equal opportunity',
  'diversity',
  'privacy policy',
]

function normalizeLine(line) {
  return String(line || '')
    .replace(/\s+/g, ' ')
    .trim()
}

function compactJdText(jdText) {
  const lines = String(jdText || '')
    .split(/\r?\n/)
    .map(normalizeLine)
    .filter((line) => line.length > 0)

  if (lines.length === 0) {
    return ''
  }

  const kept = []

  for (const line of lines) {
    const lower = line.toLowerCase()
    const shouldDrop = JD_DROP_KEYWORDS.some((keyword) => lower.includes(keyword))
    if (shouldDrop) {
      continue
    }

    const shouldKeep = JD_KEEP_KEYWORDS.some((keyword) => lower.includes(keyword))
    if (shouldKeep) {
      kept.push(line)
      continue
    }

    // Keep concise bullet-like lines that usually contain requirement signals.
    const looksLikeRequirement = /^[\-\u2022\d).\s]+/.test(line) && line.length <= 180
    if (looksLikeRequirement) {
      kept.push(line)
    }
  }

  const deduped = Array.from(new Set(kept))
  const fallbackLines = lines.slice(0, 18)
  const selected = deduped.length >= 5 ? deduped : fallbackLines

  return selected.join('\n').slice(0, 2600)
}

function stripCodeFence(text) {
  return String(text || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim()
}

function extractJsonBlock(text) {
  const sanitized = stripCodeFence(text)
  const start = sanitized.indexOf('{')
  const end = sanitized.lastIndexOf('}')

  if (start === -1 || end === -1 || end < start) {
    throw new Error('Gemini response does not contain valid JSON object.')
  }

  return sanitized.slice(start, end + 1)
}

function normalizeSkillList(value) {
  if (!Array.isArray(value)) {
    return []
  }

  return Array.from(
    new Set(
      value
        .map((item) => String(item || '').trim())
        .filter((item) => item.length > 0),
    ),
  )
}

function normalizeTextList(value) {
  if (!Array.isArray(value)) {
    return []
  }

  return Array.from(
    new Set(
      value
        .map((item) => String(item || '').trim())
        .filter((item) => item.length > 0),
    ),
  )
}

function normalizeScore(value) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) {
    return 0
  }

  return Math.max(0, Math.min(100, Math.round(numeric)))
}

function dedupeList(items) {
  return Array.from(
    new Set(
      (Array.isArray(items) ? items : [])
        .map((item) => String(item || '').trim())
        .filter(Boolean),
    ),
  )
}

function getFallbackIdeas(missingSkills) {
  if (!missingSkills.length) {
    return [
      'Build a production-ready full stack app with auth, dashboard, and deployment pipeline.',
      'Create a role-targeted portfolio project with measurable impact and documentation.',
      'Implement monitoring, testing, and CI/CD in one end-to-end project.',
    ]
  }

  return missingSkills.slice(0, 5).map((skill) => `Create a practical project demonstrating ${skill} in a real-world workflow.`)
}

function getFallbackRejectionInsights(missingSkills) {
  if (!missingSkills.length) {
    return [
      'Resume may lack quantified impact statements for key projects.',
      'Experience bullets may be generic instead of role-targeted.',
      'Important keywords might be present but not emphasized in the skills section.',
    ]
  }

  return missingSkills.slice(0, 6).map((skill) => `ATS may reject due to missing evidence of ${skill} in resume projects/experience.`)
}

function getFallbackSuggestions(missingSkills) {
  const firstSkill = missingSkills[0] || 'role keywords'
  return [
    `Optimize LinkedIn and Naukri headline with ${firstSkill} and target role keywords.`,
    'Add outcome-based bullet points with metrics for each major project.',
    'Mirror JD terminology in skills and project descriptions for ATS match.',
  ]
}

function getFallbackRealExamples(missingSkills) {
  if (!missingSkills.length) {
    return [
      'Built a dashboard app with secure login and analytics used by 100+ users.',
      'Implemented API integration and caching to reduce response time by 30%.',
      'Delivered CI/CD setup that reduced deployment effort from hours to minutes.',
    ]
  }

  return missingSkills.slice(0, 3).map((skill) => `Implemented ${skill} in a production-like project with clear business impact.`)
}

function buildHeuristicAnalysis(jdText, resumeText, rawText = '') {
  const base = analyzeResumeMatch(jdText, resumeText)
  const requiredSkills = dedupeList([...base.matchedSkills, ...base.missingSkills])
  const raw = String(rawText || '').trim()
  const missingSkills = dedupeList(base.missingSkills)
  const matchScore = normalizeScore(base.matchScore)

  const sectionInjections = []
  if (missingSkills.length) {
    sectionInjections.push({ section: 'Skills', items: missingSkills })
  }

  return {
    matchScore,
    atsScoreBefore: matchScore,
    atsScoreAfter: Math.min(100, matchScore + Math.round(missingSkills.length * 5)),
    matchedSkills: dedupeList(base.matchedSkills),
    missingSkills,
    requiredSkills,
    missingTechnologies: [],
    missingKeywords: [],
    missingResponsibilities: [],
    missingTools: [],
    missingSoftSkills: [],
    atsKeywords: missingSkills,
    sectionInjections,
    keywordsAdded: missingSkills.length,
    skillsAdded: missingSkills.length,
    sectionsUpdated: missingSkills.length ? ['Skills'] : [],
    projectIdeas: getFallbackIdeas(missingSkills),
    atsScoreExplanation: raw || [
      `Matched skills count: ${base.matchedSkills.length}`,
      `Missing skills count: ${missingSkills.length}`,
      'Score is based on keyword overlap and required skill coverage.',
    ].join('\n'),
    rejectionInsights: getFallbackRejectionInsights(missingSkills),
    indiaFocusedSuggestions: getFallbackSuggestions(missingSkills),
    realExamples: getFallbackRealExamples(missingSkills),
    internshipGuidance: 'Present college projects with impact, add GitHub links, and show learning roadmap aligned to JD skills.',
  }
}

function enrichWithHeuristicIfNeeded(parsed, jdText, resumeText) {
  const heuristic = buildHeuristicAnalysis(jdText, resumeText)

  const parsedIsTooEmpty =
    normalizeScore(parsed.matchScore) === 0 &&
    parsed.requiredSkills.length === 0 &&
    parsed.matchedSkills.length === 0 &&
    parsed.missingSkills.length === 0

  if (!parsedIsTooEmpty) {
    return {
      ...parsed,
      requiredSkills: parsed.requiredSkills.length ? parsed.requiredSkills : heuristic.requiredSkills,
      matchedSkills: parsed.matchedSkills.length ? parsed.matchedSkills : heuristic.matchedSkills,
      missingSkills: parsed.missingSkills.length ? parsed.missingSkills : heuristic.missingSkills,
      matchScore: normalizeScore(parsed.matchScore || heuristic.matchScore),
      atsScoreBefore: normalizeScore(parsed.atsScoreBefore || heuristic.atsScoreBefore),
      atsScoreAfter: normalizeScore(parsed.atsScoreAfter || heuristic.atsScoreAfter),
      missingTechnologies: parsed.missingTechnologies.length ? parsed.missingTechnologies : heuristic.missingTechnologies,
      missingKeywords: parsed.missingKeywords.length ? parsed.missingKeywords : heuristic.missingKeywords,
      missingResponsibilities: parsed.missingResponsibilities.length ? parsed.missingResponsibilities : heuristic.missingResponsibilities,
      missingTools: parsed.missingTools.length ? parsed.missingTools : heuristic.missingTools,
      missingSoftSkills: parsed.missingSoftSkills.length ? parsed.missingSoftSkills : heuristic.missingSoftSkills,
      atsKeywords: parsed.atsKeywords.length ? parsed.atsKeywords : heuristic.atsKeywords,
      sectionInjections: parsed.sectionInjections.length ? parsed.sectionInjections : heuristic.sectionInjections,
      keywordsAdded: parsed.keywordsAdded || heuristic.keywordsAdded,
      skillsAdded: parsed.skillsAdded || heuristic.skillsAdded,
      sectionsUpdated: parsed.sectionsUpdated.length ? parsed.sectionsUpdated : heuristic.sectionsUpdated,
      projectIdeas: parsed.projectIdeas.length ? parsed.projectIdeas : heuristic.projectIdeas,
      atsScoreExplanation: parsed.atsScoreExplanation || heuristic.atsScoreExplanation,
      rejectionInsights: parsed.rejectionInsights.length ? parsed.rejectionInsights : heuristic.rejectionInsights,
      indiaFocusedSuggestions: parsed.indiaFocusedSuggestions.length
        ? parsed.indiaFocusedSuggestions
        : heuristic.indiaFocusedSuggestions,
      realExamples: parsed.realExamples.length ? parsed.realExamples : heuristic.realExamples,
      internshipGuidance: parsed.internshipGuidance || heuristic.internshipGuidance,
    }
  }

  return heuristic
}

function parseGeminiAnalysis(rawText) {
  const jsonText = extractJsonBlock(rawText)
  const parsed = JSON.parse(jsonText)

  const matchedSkills = normalizeSkillList(parsed.matchedSkills)
  const missingSkills = normalizeSkillList(parsed.missingSkills)
  const requiredSkills = normalizeSkillList(parsed.requiredSkills)
  const missingTechnologies = normalizeSkillList(parsed.missingTechnologies)
  const missingKeywords = normalizeSkillList(parsed.missingKeywords)
  const missingResponsibilities = normalizeTextList(parsed.missingResponsibilities)
  const missingTools = normalizeSkillList(parsed.missingTools)
  const missingSoftSkills = normalizeSkillList(parsed.missingSoftSkills)
  const atsKeywords = normalizeSkillList(parsed.atsKeywords)
  const sectionInjections = Array.isArray(parsed.sectionInjections) ? parsed.sectionInjections : []
  const projectIdeas = normalizeTextList(parsed.projectIdeas)
  const rejectionInsights = normalizeTextList(parsed.rejectionInsights)
  const atsScoreExplanation = String(parsed.atsScoreExplanation || '').trim()
  const indiaFocusedSuggestions = normalizeTextList(parsed.indiaFocusedSuggestions)
  const realExamples = normalizeTextList(parsed.realExamples)
  const internshipGuidance = String(parsed.internshipGuidance || '').trim()

  return {
    matchScore: normalizeScore(parsed.matchScore),
    atsScoreBefore: normalizeScore(parsed.atsScoreBefore || parsed.matchScore),
    atsScoreAfter: normalizeScore(parsed.atsScoreAfter || parsed.matchScore),
    matchedSkills,
    missingSkills,
    requiredSkills: requiredSkills.length > 0 ? requiredSkills : Array.from(new Set([...matchedSkills, ...missingSkills])),
    missingTechnologies,
    missingKeywords,
    missingResponsibilities,
    missingTools,
    missingSoftSkills,
    atsKeywords,
    sectionInjections,
    keywordsAdded: Number(parsed.keywordsAdded) || atsKeywords.length,
    skillsAdded: Number(parsed.skillsAdded) || missingSkills.length,
    sectionsUpdated: Array.isArray(parsed.sectionsUpdated) ? parsed.sectionsUpdated : sectionInjections.map((s) => s.section),
    projectIdeas,
    atsScoreExplanation,
    rejectionInsights,
    indiaFocusedSuggestions,
    realExamples,
    internshipGuidance,
  }
}

function fallbackAnalysis(rawText, jdText, resumeText) {
  return buildHeuristicAnalysis(jdText, resumeText, rawText)
}

function parseAnalysisWithFallback(rawText, jdText, resumeText) {
  try {
    const parsed = parseGeminiAnalysis(rawText)
    return enrichWithHeuristicIfNeeded(parsed, jdText, resumeText)
  } catch {
    return fallbackAnalysis(rawText, jdText, resumeText)
  }
}

function buildPrompt(jdText, resumeText) {
  const compactJd = compactJdText(jdText)

  return [
    'You are an ATS resume analysis engine that produces DETERMINISTIC output.',
    'Analyze the Job Description and Resume in a single pass and respond with JSON only.',
    'Important: first extract only important skills, requirements, and responsibilities from JD, then compare with resume.',
    'Do not include markdown, explanation, or extra keys.',
    'Required JSON shape:',
    '{',
    '  "matchScore": number,',
    '  "requiredSkills": string[],',
    '  "matchedSkills": string[],',
    '  "missingSkills": string[],',
    '  "atsScoreBefore": number,',
    '  "atsScoreAfter": number,',
    '  "missingTechnologies": string[],',
    '  "missingKeywords": string[],',
    '  "missingResponsibilities": string[],',
    '  "missingTools": string[],',
    '  "missingSoftSkills": string[],',
    '  "atsKeywords": string[],',
    '  "sectionInjections": [',
    '    { "section": "Skills", "items": ["Skill 1", "Skill 2"] },',
    '    { "section": "Experience", "items": ["Bullet point 1", "Bullet point 2"] }',
    '  ],',
    '  "keywordsAdded": number,',
    '  "skillsAdded": number,',
    '  "sectionsUpdated": string[],',
    '  "projectIdeas": string[],',
    '  "atsScoreExplanation": string,',
    '  "rejectionInsights": string[],',
    '  "indiaFocusedSuggestions": string[],',
    '  "realExamples": string[],',
    '  "internshipGuidance": string',
    '}',
    'Rules:',
    '- CRITICAL: matchScore MUST be calculated strictly as: round((matchedSkills.length / requiredSkills.length) * 100). Do NOT add subjective adjustments. The same inputs must always produce the exact same score.',
    '- matchScore must be 0-100.',
    '- atsScoreBefore is the same as matchScore (current resume score before updates).',
    '- atsScoreAfter is the projected score after adding missing content (typically higher).',
    '- requiredSkills should be key skills extracted from JD. List them in alphabetical order for consistency.',
    '- matchedSkills are requiredSkills present in resume. List in alphabetical order.',
    '- missingSkills are requiredSkills missing in resume.',
    '- missingTechnologies: Technologies from JD not mentioned in resume.',
    '- missingKeywords: Important keywords from JD that are absent in resume.',
    '- missingResponsibilities: Key responsibilities from JD not reflected in resume experience.',
    '- missingTools: Tools/platforms from JD missing in resume.',
    '- missingSoftSkills: Soft skills from JD missing in resume.',
    '- atsKeywords: All keywords that should be added for ATS optimization (union of all missing categories).',
    '- sectionInjections is the MOST IMPORTANT field. It tells where to inject content into the original resume. Each entry has a "section" (must match resume section names like Skills, Experience, Education, Projects, Certifications, Technical Skills, etc.) and "items" (array of strings to add as bullet points). CRITICAL: Never invent fake companies, job titles, dates, or experience. If a JD requires a technology the user has never used, add it only to Skills/Technical Skills, not Experience.',
    '- items should be natural bullet points for the section. For Skills section: one skill per item. For Experience section: actual responsibility bullets (but never fake experience). For Technical Skills: technology names.',
    '- Do NOT dump all keywords into one section. Distribute them naturally across relevant sections.',
    '- keywordsAdded: total count of unique keywords being added.',
    '- skillsAdded: total count of skills being added (from all missing categories).',
    '- sectionsUpdated: array of section names being updated (e.g., ["Skills", "Experience", "Technical Skills"]).',
    '- projectIdeas should be 3-5 practical portfolio projects aligned to missing skills and JD.',
    '- atsScoreExplanation should explain what increased/decreased ATS score in 4-6 bullets as plain text lines.',
    '- rejectionInsights should include 4-8 likely "why rejected" reasons tied to this resume/JD pair.',
    '- indiaFocusedSuggestions should be India-focused and practical: Naukri/LinkedIn India profile optimization, location strategy, and salary/fresher market realities.',
    '- realExamples should contain concrete examples only (role, stack, impact). Do not provide generic tips.',
    '- internshipGuidance should be tailored for internships and freshers, including how to present mini-projects and college work.',
    '',
    'Job Description (important parts only):',
    compactJd || jdText,
    '',
    'Resume:',
    resumeText,
  ].join('\n')
}

async function analyzeResumeWithGemini(jdText, resumeText) {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing in backend environment variables.')
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30000)

  try {
    const response = await fetch(`${getGeminiApiUrl()}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: buildPrompt(jdText, resumeText) }],
          },
        ],
        generationConfig: {
          temperature: 0,
          topP: 1,
          topK: 1,
          responseMimeType: 'application/json',
        },
      }),
      signal: controller.signal,
    })

    const payload = await response.json()

    if (!response.ok) {
      const reason = payload?.error?.message || 'Gemini API request failed.'
      throw new Error(reason)
    }

    const rawText = payload?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('\n') || ''

    return parseAnalysisWithFallback(rawText, jdText, resumeText)
  } finally {
    clearTimeout(timeout)
  }
}

async function analyzeResumeWithSarvam(jdText, resumeText) {
  const apiKey = process.env.SARVAM_API_KEY

  if (!apiKey) {
    throw new Error('SARVAM_API_KEY is missing in backend environment variables.')
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30000)

  try {
    const response = await fetch(getSarvamApiUrl(), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'api-subscription-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: getSarvamModel(),
        temperature: 0,
        top_p: 1,
        seed: 42,
        response_format: {
          type: 'json_object',
        },
        messages: [
          {
            role: 'user',
            content: buildPrompt(jdText, resumeText),
          },
        ],
      }),
      signal: controller.signal,
    })

    const payload = await response.json()

    if (!response.ok) {
      const reason = payload?.error?.message || payload?.message || 'Sarvam API request failed.'
      throw new Error(reason)
    }

    const rawText = payload?.choices?.[0]?.message?.content || ''

    return parseAnalysisWithFallback(rawText, jdText, resumeText)
  } finally {
    clearTimeout(timeout)
  }
}

async function analyzeResumeWithLlm(jdText, resumeText) {
  if (process.env.SARVAM_API_KEY) {
    return analyzeResumeWithSarvam(jdText, resumeText)
  }

  if (process.env.GEMINI_API_KEY) {
    return analyzeResumeWithGemini(jdText, resumeText)
  }

  return buildHeuristicAnalysis(jdText, resumeText)
}

module.exports = {
  analyzeResumeWithGemini,
  analyzeResumeWithSarvam,
  analyzeResumeWithLlm,
}
