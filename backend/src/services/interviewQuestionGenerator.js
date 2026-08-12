const { generateWithLlm, hasLlmKey } = require('./llm')

const CATEGORIES = ['hr', 'technical', 'dsa', 'react', 'java']

const FALLBACK_QUESTIONS = {
  hr: [
    'Tell me about yourself and your background.',
    'Why do you want to work at this company?',
    'What are your strengths and weaknesses?',
    'Where do you see yourself in 5 years?',
    'Tell me about a time you faced a challenge at work and how you handled it.',
    'Why should we hire you for this role?',
  ],
  technical: [
    'Explain the architecture of one of your recent projects.',
    'How do you handle errors and edge cases in production code?',
    'Describe a time you optimized a slow component or query.',
    'How do you ensure your code is maintainable and readable?',
    'Explain how you would design a scalable API for a high-traffic application.',
  ],
  dsa: [
    'What is the time and space complexity of common sorting algorithms?',
    'Explain how a hash map works and when to use it.',
    'How would you find the shortest path in a graph?',
    'What is the difference between an array and a linked list?',
    'Solve: find the longest substring without repeating characters.',
  ],
  react: [
    'What is the difference between state and props in React?',
    'Explain the component lifecycle and React hooks.',
    'How does React handle re-rendering and how would you optimize it?',
    'What is the purpose of useMemo and useCallback?',
    'How would you manage global state in a React application?',
  ],
  java: [
    'Explain the differences between an abstract class and an interface in Java.',
    'How does garbage collection work in Java?',
    'Explain multithreading and the use of the synchronized keyword.',
    'What are the main features of Java 8+ that you use?',
    'How would you handle exceptions in a production Java application?',
  ],
}

function normalizeCategory(category) {
  const value = String(category || 'all').toLowerCase().trim()
  if (CATEGORIES.includes(value)) {
    return value
  }
  return 'all'
}

function buildHeuristicResult(jdText, category) {
  const selected = normalizeCategory(category)
  const sections = selected === 'all' ? CATEGORIES : [selected]

  const questions = []
  for (const cat of sections) {
    for (const question of FALLBACK_QUESTIONS[cat]) {
      questions.push({
        category: cat,
        difficulty: cat === 'hr' ? 'medium' : 'medium',
        question,
        followUps: [],
      })
    }
  }

  return { questions, category: selected }
}

function buildLlmPrompt(jdText, category) {
  const selected = normalizeCategory(category)
  const sectionText = selected === 'all'
    ? 'HR, Technical, DSA, React, and Java'
    : `the ${selected.toUpperCase()}`

  return [
    'You are an expert technical interviewer. Generate tailored interview questions based on the job description.',
    'Return JSON only with this shape:',
    '{',
    '  "questions": [',
    '    {',
    '      "category": "hr" | "technical" | "dsa" | "react" | "java",',
    '      "difficulty": "easy" | "medium" | "hard",',
    '      "question": string,',
    '      "followUps": string[]',
    '    }',
    '  ]',
    '}',
    `Rules:`,
    `- Generate 5 questions for each of the following categories: ${sectionText}.`,
    `- Questions must be specific to the technologies and responsibilities mentioned in the job description.`,
    '- Mix easy, medium, and hard questions.',
    '- followUps should contain 1-3 possible follow-up questions per question.',
    '- Do not include markdown or extra keys.',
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

  const questions = (Array.isArray(parsed.questions) ? parsed.questions : [])
    .map((item) => ({
      category: normalizeCategory(item.category),
      difficulty: String(item.difficulty || 'medium').trim(),
      question: String(item.question || '').trim(),
      followUps: (Array.isArray(item.followUps) ? item.followUps : []).map((f) => String(f).trim()).filter(Boolean),
    }))
    .filter((item) => item.question)

  return { questions }
}

async function generateInterviewQuestions(jdText, category) {
  if (!jdText.trim()) {
    throw new Error('Job description is required.')
  }

  const selected = normalizeCategory(category)

  if (!hasLlmKey()) {
    return buildHeuristicResult(jdText, selected)
  }

  try {
    const rawText = await generateWithLlm({
      prompt: buildLlmPrompt(jdText, selected),
      temperature: 0.7,
      jsonMode: true,
    })
    const parsed = parseLlmResult(rawText)
    if (!parsed.questions.length) {
      throw new Error('No questions generated.')
    }
    return { questions: parsed.questions, category: selected }
  } catch {
    return buildHeuristicResult(jdText, selected)
  }
}

module.exports = {
  generateInterviewQuestions,
  CATEGORIES,
}
