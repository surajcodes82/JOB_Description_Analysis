const STOP_WORDS = new Set([
  'and',
  'with',
  'the',
  'a',
  'an',
  'for',
  'to',
  'of',
  'in',
  'on',
  'at',
  'by',
  'from',
  'or',
  'is',
  'are',
  'be',
  'as',
  'that',
  'this',
  'will',
  'you',
  'your',
  'our',
  'we',
  'it',
  'using',
])

const SKILLS = [
  'javascript',
  'typescript',
  'react',
  'next.js',
  'node.js',
  'express',
  'mongodb',
  'sql',
  'postgresql',
  'redis',
  'docker',
  'kubernetes',
  'aws',
  'azure',
  'git',
  'rest api',
  'graphql',
  'html',
  'css',
  'tailwind',
  'python',
  'java',
  'c++',
  'testing',
  'jest',
  'ci/cd',
  'agile',
]

function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokenSet(text) {
  const words = normalizeText(text).split(' ')
  const filtered = words.filter((word) => word.length > 2 && !STOP_WORDS.has(word))
  return new Set(filtered)
}

function extractSkills(text) {
  const normalized = normalizeText(text)
  return SKILLS.filter((skill) => normalized.includes(skill.toLowerCase()))
}

function scoreFromOverlap(jdText, resumeText) {
  const jdTokens = tokenSet(jdText)
  const resumeTokens = tokenSet(resumeText)

  if (jdTokens.size === 0) {
    return 0
  }

  let matchedCount = 0
  for (const token of jdTokens) {
    if (resumeTokens.has(token)) {
      matchedCount += 1
    }
  }

  return Math.round((matchedCount / jdTokens.size) * 100)
}

function buildImprovedResume(resumeText, missingSkills, jdText) {
  const summaryLine =
    'Targeted Summary: Candidate aligned with role requirements and actively improving fit for the listed skills.'

  const missingSection =
    missingSkills.length > 0
      ? `Missing Skills to Add: ${missingSkills.join(', ')}`
      : 'Missing Skills to Add: No critical skill gaps detected.'

  const jdHighlights = normalizeText(jdText)
    .split(' ')
    .filter((word) => word.length > 5)
    .slice(0, 8)
    .join(', ')

  const tailoredLine =
    jdHighlights.length > 0
      ? `Job Keywords to Highlight: ${jdHighlights}`
      : 'Job Keywords to Highlight: Add role-specific keywords from the JD.'

  return [
    summaryLine,
    missingSection,
    tailoredLine,
    '',
    'Current Resume Content:',
    resumeText,
  ].join('\n')
}

function analyzeResumeMatch(jdText, resumeText) {
  const jdSkills = extractSkills(jdText)
  const resumeSkills = extractSkills(resumeText)

  const matchedSkills = jdSkills.filter((skill) => resumeSkills.includes(skill))
  const missingSkills = jdSkills.filter((skill) => !resumeSkills.includes(skill))

  const keywordScore = scoreFromOverlap(jdText, resumeText)
  const skillScore = jdSkills.length > 0 ? Math.round((matchedSkills.length / jdSkills.length) * 100) : 0

  const matchScore = Math.min(100, Math.round(keywordScore * 0.6 + skillScore * 0.4))
  const improvedResume = buildImprovedResume(resumeText, missingSkills, jdText)

  return {
    matchScore,
    matchedSkills,
    missingSkills,
    improvedResume,
  }
}

module.exports = {
  analyzeResumeMatch,
}
