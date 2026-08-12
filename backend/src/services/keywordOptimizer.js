const { generateWithLlm, hasLlmKey } = require('./llm')

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'your', 'you', 'our', 'will', 'are', 'have', 'has', 'from',
  'that', 'this', 'into', 'who', 'which', 'what', 'when', 'where', 'how', 'all', 'any',
  'but', 'can', 'out', 'was', 'were', 'been', 'being', 'more', 'most', 'must', 'should',
  'would', 'could', 'may', 'might', 'about', 'above', 'after', 'again', 'against', 'before',
  'between', 'other', 'some', 'such', 'than', 'then', 'there', 'these', 'they', 'those',
  'through', 'under', 'until', 'upon', 'very', 'also', 'able', 'work', 'working', 'using',
  'used', 'use', 'etc', 'within', 'across', 'including', 'related', 'proven', 'strong',
  'experience', 'required', 'requirements', 'responsibility', 'responsibilities', 'role',
  'skills', 'knowledge', 'ability', 'good', 'best', 'well', 'team', 'business', 'client',
  'product', 'services', 'company', 'candidate', 'applicant', 'hire', 'hiring', 'position',
  'join', 'looking', 'someone', 'one', 'two', 'three', 'first', 'second', 'new', 'year',
  'years', 'plus', 'minimum', 'preferred', 'nice', 'handle', 'help', 'need', 'need to',
  'value', 'values', 'able to', 'apply', 'applying', 'application', 'bachelor', 'master',
  'degree', 'education', 'above', 'equivalent', 'field', 'related', 'relevant', 'related',
])

function countOccurrences(text, keyword) {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = String(text || '').match(new RegExp(escaped, 'gi'))
  return matches ? matches.length : 0
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#./_-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

function extractHeuristicKeywords(jdText, resumeText) {
  const words = tokenize(jdText)
  const frequency = {}

  for (const word of words) {
    if (word.length < 3) continue
    if (STOP_WORDS.has(word)) continue
    if (/^\d+$/.test(word)) continue
    frequency[word] = (frequency[word] || 0) + 1
  }

  const candidates = Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)

  const keywords = candidates.map(([keyword, jdOccurrences]) => {
    const presentInResume = countOccurrences(resumeText, keyword) > 0
    const resumeOccurrences = countOccurrences(resumeText, keyword)
    const importance = jdOccurrences >= 3 ? 'critical' : 'important'
    return {
      keyword,
      importance,
      jdOccurrences,
      presentInResume,
      resumeOccurrences,
      suggestions: presentInResume
        ? `Mentioned ${resumeOccurrences} time(s). Keep it prominent in the skills and summary section.`
        : `Add "${keyword}" to the Skills section and mirror it in project bullets and summary.`,
    }
  })

  return keywords
}

function buildHeuristicResult(jdText, resumeText) {
  const keywords = extractHeuristicKeywords(jdText, resumeText)
  const missingKeywords = keywords.filter((k) => !k.presentInResume).map((k) => k.keyword)
  const presentCount = keywords.filter((k) => k.presentInResume).length
  const totalKeywords = keywords.length
  const densityScore = totalKeywords ? Math.round((presentCount / totalKeywords) * 100) : 0

  return {
    keywords,
    missingKeywords,
    totalKeywords,
    presentCount,
    missingCount: missingKeywords.length,
    keywordDensity: densityScore,
    densityScore,
    densityLabel: densityScore >= 80 ? 'Strong' : densityScore >= 50 ? 'Moderate' : 'Weak',
    optimizationTips: [
      'Add each missing keyword to the Skills section exactly as it appears in the JD.',
      'Mirror JD terminology in experience bullets and project descriptions.',
      'Keep the most critical keywords in the first 100 words (summary/profile).',
      'Repeat critical keywords 2-3 times naturally, but avoid keyword stuffing.',
      'Match exact phrasing such as "React.js" or "REST API" instead of synonyms.',
    ],
  }
}

function buildLlmPrompt(jdText, resumeText) {
  return [
    'You are an ATS keyword optimization engine. Analyze the Job Description and Resume and return JSON only.',
    'Extract the important keywords/technologies/skills from the JD, then determine which are present in the resume.',
    'Also measure keyword density (percentage of important JD keywords already present in the resume).',
    'Required JSON shape:',
    '{',
    '  "keywords": [',
    '    {',
    '      "keyword": string,',
    '      "importance": "critical" | "important" | "nice-to-have",',
    '      "presentInResume": boolean,',
    '      "resumeOccurrences": number,',
    '      "suggestions": string',
    '    }',
    '  ],',
    '  "keywordDensity": number,',
    '  "densityScore": number,',
    '  "densityLabel": string,',
    '  "optimizationTips": string[]',
    '}',
    'Rules:',
    '- List 15-30 important keywords from the JD.',
    '- keywordDensity is the percentage of important JD keywords already present in the resume.',
    '- densityScore is the same as keywordDensity (0-100).',
    '- densityLabel: "Strong" if >=80, "Moderate" if >=50, else "Weak".',
    '- suggestions must be concrete and specific to each keyword.',
    '- Do not include markdown, explanation, or extra keys.',
    '',
    'Job Description:',
    String(jdText || '').slice(0, 4000),
    '',
    'Resume:',
    String(resumeText || '').slice(0, 6000),
  ].join('\n')
}

function parseLlmResult(rawText) {
  const sanitized = String(rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim()

  const start = sanitized.indexOf('{')
  const end = sanitized.lastIndexOf('}')
  if (start === -1 || end === -1 || end < start) {
    throw new Error('LLM response does not contain valid JSON.')
  }

  const parsed = JSON.parse(sanitized.slice(start, end + 1))

  const keywords = (Array.isArray(parsed.keywords) ? parsed.keywords : []).map((item) => ({
    keyword: String(item.keyword || '').trim(),
    importance: String(item.importance || 'important').trim(),
    presentInResume: Boolean(item.presentInResume),
    resumeOccurrences: Math.max(0, Number(item.resumeOccurrences) || 0),
    suggestions: String(item.suggestions || '').trim(),
  })).filter((item) => item.keyword)

  const missingKeywords = keywords.filter((k) => !k.presentInResume).map((k) => k.keyword)
  const presentCount = keywords.filter((k) => k.presentInResume).length
  const totalKeywords = keywords.length
  const densityScore = Math.max(0, Math.min(100, Math.round(Number(parsed.densityScore) || Number(parsed.keywordDensity) || 0)))

  return {
    keywords,
    missingKeywords,
    totalKeywords,
    presentCount,
    missingCount: missingKeywords.length,
    keywordDensity: densityScore,
    densityScore,
    densityLabel: String(parsed.densityLabel || (densityScore >= 80 ? 'Strong' : densityScore >= 50 ? 'Moderate' : 'Weak')).trim(),
    optimizationTips: (Array.isArray(parsed.optimizationTips) ? parsed.optimizationTips : []).map((t) => String(t).trim()).filter(Boolean),
  }
}

async function optimizeKeywords(jdText, resumeText) {
  if (!jdText.trim()) {
    throw new Error('Job description is required.')
  }

  if (!hasLlmKey()) {
    return buildHeuristicResult(jdText, resumeText)
  }

  try {
    const rawText = await generateWithLlm({
      prompt: buildLlmPrompt(jdText, resumeText),
      temperature: 0.2,
      jsonMode: true,
    })
    return parseLlmResult(rawText)
  } catch {
    return buildHeuristicResult(jdText, resumeText)
  }
}

module.exports = {
  optimizeKeywords,
}
