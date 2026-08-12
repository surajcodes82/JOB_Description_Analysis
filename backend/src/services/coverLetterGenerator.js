const { generateWithLlm, hasLlmKey } = require('./llm')

function buildHeuristicCoverLetter(jdText, candidateName, extraContext) {
  const name = String(candidateName || 'your full name').trim()
  const jd = String(jdText || '').trim()
  const roleMatch = jd.match(/(?:role|position|job title|title)[:\s-]+([^\n.]+)/i)
  const role = roleMatch ? roleMatch[1].trim() : 'this role'
  const context = String(extraContext || '').trim().slice(0, 600)

  const intro = context
    ? `As a candidate with experience in ${context}, I am confident in my ability to contribute from day one.`
    : 'With my technical background and strong problem-solving skills, I am confident in my ability to contribute from day one.'

  return [
    `Dear Hiring Manager,`,
    '',
    `I am writing to express my strong interest in the ${role} position at your company.`,
    intro,
    '',
    'Your job description emphasizes the importance of working with modern tools, collaborating with cross-functional teams, and delivering reliable solutions. Throughout my projects and work, I have focused on exactly these priorities, always shipping clean, maintainable, and user-focused results.',
    '',
    'I am eager to bring my energy, technical skills, and commitment to continuous learning to your team. I would welcome the opportunity to discuss how my experience aligns with the goals of your organization.',
    '',
    'Thank you for your time and consideration.',
    '',
    'Sincerely,',
    name,
  ].join('\n')
}

function buildLlmPrompt(jdText, candidateName, extraContext) {
  return [
    'You are an expert cover letter writer. Write a professional, ATS-friendly cover letter based on the job description and candidate details.',
    'Return JSON only with this shape:',
    '{',
    '  "subjectLine": string,',
    '  "coverLetter": string',
    '}',
    'Rules:',
    '- coverLetter must be a complete letter with a greeting, 3-4 body paragraphs, and a closing. Separate paragraphs with newlines.',
    '- Reference specific requirements and technologies from the job description.',
    '- Keep it concise (250-350 words), confident, and tailored.',
    '- Do not include markdown or extra keys.',
    '',
    `Candidate name: ${String(candidateName || '').trim() || 'the candidate'}`,
    '',
    `Candidate background: ${String(extraContext || '').trim().slice(0, 800) || 'not provided'}`,
    '',
    'Job Description:',
    String(jdText || '').slice(0, 4000),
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

  return {
    subjectLine: String(parsed.subjectLine || '').trim(),
    coverLetter: String(parsed.coverLetter || '').trim(),
  }
}

async function generateCoverLetter(jdText, candidateName, extraContext) {
  if (!jdText.trim()) {
    throw new Error('Job description is required.')
  }

  if (!hasLlmKey()) {
    return {
      subjectLine: `Application for role - ${String(candidateName || '').trim() || 'Candidate'}`,
      coverLetter: buildHeuristicCoverLetter(jdText, candidateName, extraContext),
    }
  }

  try {
    const rawText = await generateWithLlm({
      prompt: buildLlmPrompt(jdText, candidateName, extraContext),
      temperature: 0.7,
      jsonMode: true,
    })
    const parsed = parseLlmResult(rawText)
    if (!parsed.coverLetter) {
      throw new Error('Empty cover letter generated.')
    }
    return parsed
  } catch {
    return {
      subjectLine: `Application for role - ${String(candidateName || '').trim() || 'Candidate'}`,
      coverLetter: buildHeuristicCoverLetter(jdText, candidateName, extraContext),
    }
  }
}

module.exports = {
  generateCoverLetter,
}
