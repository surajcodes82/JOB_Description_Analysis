const fs = require('node:fs/promises')
const JSZip = require('jszip')

const SECTION_HEADING_PATTERNS = {
  skills: [
    /skills?/i, /competenc/i, /expertise/i, /qualification/i,
    /technical\s*(skills?|stack|proficienc)/i, /core\s*(skills?|competenc)/i,
    /tools?/i, /technologies?/i,
  ],
  experience: [
    /experience/i, /employment/i, /work\s*history/i,
    /professional\s*experience/i, /work\s*experience/i,
    /career/i, /job/i,
  ],
  education: [
    /education/i, /academic/i, /degree/i, /qualification/i,
    /background/i, /school/i, /university/i, /college/i,
  ],
  projects: [
    /projects?/i, /portfolio/i, /personal\s*projects?/i,
    /academic\s*projects?/i, /key\s*projects?/i,
  ],
  certifications: [
    /certif/i, /license/i, /credential/i,
  ],
  summary: [
    /summary/i, /profile/i, /objective/i, /about\s*me/i,
    /professional\s*summary/i,
  ],
  languages: [
    /languages?/i, /linguistic/i,
  ],
}

function detectSectionType(headingText) {
  for (const [sectionType, patterns] of Object.entries(SECTION_HEADING_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(headingText)) {
        return sectionType
      }
    }
  }
  return null
}

function extractTextFromParagraph(xmlLine) {
  const textMatches = xmlLine.match(/<w:t[^>]*>([^<]*)<\/w:t>/g)
  if (!textMatches) return ''
  return textMatches
    .map((t) => t.replace(/<w:t[^>]*>/g, '').replace(/<\/w:t>/g, ''))
    .join('')
    .trim()
}

function buildParagraphXml(text, templateXml) {
  const runMatch = templateXml.match(/<w:r\b[^>]*>[\s\S]*?<\/w:r>/)
  if (!runMatch) {
    return `<w:p><w:r><w:t>${escapeXml(text)}</w:t></w:r></w:p>`
  }

  const pPrMatch = templateXml.match(/<w:pPr[\s\S]*?<\/w:pPr>/)
  const pPr = pPrMatch ? pPrMatch[0] : ''

  const newRun = runMatch[0].replace(
    /<w:t[^>]*>[^<]*<\/w:t>/,
    `<w:t>${escapeXml(text)}</w:t>`,
  )

  return `<w:p>${pPr}${newRun}</w:p>`
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getSectionBoundaries(lines, startIndex) {
  let endIndex = lines.length
  for (let i = startIndex + 1; i < lines.length; i++) {
    const line = lines[i]
    const text = extractTextFromParagraph(line)
    if (text && text.length < 80) {
      const detectedType = detectSectionType(text)
      if (detectedType && !isLikelyContent(text)) {
        endIndex = i
        break
      }
    }
  }
  return endIndex
}

function isLikelyContent(text) {
  return /^[•\-*\d]/.test(text) || text.startsWith('•') || /^[A-Z][a-z]+:/.test(text) || text.length > 80
}

function getLastContentParagraphIndex(lines, sectionStart, sectionEnd) {
  let lastIdx = sectionStart
  for (let i = sectionStart + 1; i < sectionEnd; i++) {
    const lineText = extractTextFromParagraph(lines[i])
    if (lineText.trim()) {
      lastIdx = i
    }
  }
  return lastIdx
}

function getTemplateParagraph(lines, sectionStart, sectionEnd) {
  for (let i = sectionStart + 1; i < sectionEnd; i++) {
    const lineText = extractTextFromParagraph(lines[i])
    if (lineText.trim()) {
      return lines[i]
    }
  }
  return null
}

function findHeadingParagraphIndex(lines) {
  const sectionMap = {}
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const text = extractTextFromParagraph(line)
    if (!text || text.length >= 80) continue

    const type = detectSectionType(text)
    if (type) {
      if (!sectionMap[type]) {
        sectionMap[type] = { index: i, text }
      }
    }
  }
  return sectionMap
}

async function editDocxResume(filePath, injections) {
  const fileBuffer = await fs.readFile(filePath)
  const zip = await JSZip.loadAsync(fileBuffer)

  const docXmlPath = 'word/document.xml'
  if (!zip.files[docXmlPath]) {
    throw new Error('Invalid DOCX: missing word/document.xml')
  }

  let docXml = await zip.files[docXmlPath].async('string')
  const lines = docXml.split(/(?=<w:p\b)/g)

  const sectionMap = findHeadingParagraphIndex(lines)

  for (const section of injections) {
    const items = section.items || []
    if (!items.length) continue

    let targetSection = section.section ? detectSectionType(section.section) : null
    if (!targetSection && section.section) {
      const lower = section.section.toLowerCase()
      for (const [type, patterns] of Object.entries(SECTION_HEADING_PATTERNS)) {
        for (const p of patterns) {
          if (p.test(lower)) {
            targetSection = type
            break
          }
        }
        if (targetSection) break
      }
    }

    const matchedSection = targetSection || 'skills'
    const headingInfo = sectionMap[matchedSection]

    if (!headingInfo) {
      const firstSection = Object.values(sectionMap)[0]
      if (firstSection) {
        insertAfterIndex(lines, firstSection.index, items, lines[firstSection.index])
      }
      continue
    }

    const sectionEnd = getSectionBoundaries(lines, headingInfo.index)
    const insertIdx = getLastContentParagraphIndex(lines, headingInfo.index, sectionEnd)
    const template = getTemplateParagraph(lines, headingInfo.index, sectionEnd)

    const itemsToInsert = items.length > 3 ? items.slice(0, 3) : items
    insertAfterIndex(lines, insertIdx, itemsToInsert, template)
  }

  docXml = lines.join('')
  zip.file(docXmlPath, docXml)

  const updatedBuffer = await zip.generateAsync({ type: 'nodebuffer' })
  return updatedBuffer
}

function insertAfterIndex(lines, insertIdx, items, template) {
  const insertPos = insertIdx + 1
  const newParagraphs = items.map((item) => {
    const displayText = item.startsWith('• ') || item.startsWith('- ') ? item : `• ${item}`
    if (template) {
      return buildParagraphXml(displayText, template)
    }
    return `<w:p><w:pPr><w:pStyle w:val="ListBullet"/></w:pPr><w:r><w:t>${escapeXml(displayText)}</w:t></w:r></w:p>`
  })

  const insertion = '\n' + newParagraphs.join('\n') + '\n'
  const afterContent = lines.slice(insertPos).join('')
  const beforeContent = lines.slice(0, insertPos).join('')
  const result = beforeContent + insertion + afterContent
  const newLines = result.split(/(?=<w:p\b)/g)
  lines.length = 0
  lines.push(...newLines)
}

async function downloadEditedDocx(filePath, injections) {
  return editDocxResume(filePath, injections)
}

async function generatePdfFromDocx(docxBuffer) {
  const pdfkit = tryRequire('pdfkit')
  if (!pdfkit) {
    throw new Error('PDF generation requires pdfkit. Install with: npm install pdfkit')
  }

  const zip = await JSZip.loadAsync(docxBuffer)
  const docXml = await zip.files['word/document.xml'].async('string')
  const textParts = []
  const textMatches = docXml.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)
  for (const match of textMatches) {
    textParts.push(match[1])
  }
  const fullText = textParts.join(' ')

  const doc = new pdfkit({
    size: 'A4',
    margins: { top: 50, bottom: 50, left: 50, right: 50 },
    info: { Title: 'Updated Resume' },
  })

  const buffers = []
  doc.on('data', (chunk) => buffers.push(chunk))

  return new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(buffers)))
    doc.on('error', reject)

    const lines = fullText.split(/\n+/).filter(Boolean)
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed) {
        doc.moveDown(0.5)
        continue
      }

      const isHeader = trimmed.length < 60 && /^[A-Z\s]+$/.test(trimmed)
      if (isHeader) {
        doc.fontSize(14).font('Helvetica-Bold').text(trimmed, { underline: true })
        doc.moveDown(0.3)
      } else if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
        doc.fontSize(10).font('Helvetica')
          .text(trimmed, { indent: 20 })
        doc.moveDown(0.2)
      } else {
        doc.fontSize(10).font('Helvetica').text(trimmed)
        doc.moveDown(0.3)
      }
    }

    doc.end()
  })
}

function tryRequire(moduleName) {
  try {
    return require(moduleName)
  } catch {
    return null
  }
}

module.exports = {
  editDocxResume,
  downloadEditedDocx,
  generatePdfFromDocx,
}
