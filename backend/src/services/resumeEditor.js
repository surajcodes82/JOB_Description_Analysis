const fs = require('node:fs/promises')
const JSZip = require('jszip')
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib')

const SECTION_PATTERNS = [
  { type: 'skills', keywords: ['skill', 'skills', 'competenc', 'expertise', 'technical skill', 'technical skills', 'core skill', 'core skills', 'tools', 'technologies', 'technology', 'tech stack', 'proficienc'] },
  { type: 'experience', keywords: ['experience', 'employment', 'work history', 'work experience', 'professional experience', 'career', 'job history', 'employment history'] },
  { type: 'education', keywords: ['education', 'academic', 'degree', 'school', 'university', 'college', 'qualification', 'academic background'] },
  { type: 'projects', keywords: ['project', 'projects', 'portfolio', 'personal project', 'academic project', 'key project'] },
  { type: 'certifications', keywords: ['certif', 'license', 'credential', 'certification', 'certifications'] },
  { type: 'summary', keywords: ['summary', 'profile', 'objective', 'about me', 'professional summary', 'professional profile'] },
  { type: 'languages', keywords: ['language', 'languages', 'linguistic'] },
]

function detectSection(text) {
  const lower = text.toLowerCase().trim()
  for (const entry of SECTION_PATTERNS) {
    for (const kw of entry.keywords) {
      if (lower === kw || lower.startsWith(kw + ' ') || lower.startsWith(kw + ':') || lower.startsWith(kw + '\n')) {
        return entry.type
      }
      if (lower.indexOf(kw) >= 0 && lower.length < kw.length + 15) {
        return entry.type
      }
    }
  }
  return null
}

function extractTextFromPara(paraXml) {
  const texts = []
  const regex = /<w:t[^>]*>([^<]*)<\/w:t>/g
  let match
  while ((match = regex.exec(paraXml)) !== null) {
    texts.push(match[1])
  }
  return texts.join('').trim()
}

function escapeXml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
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

  const bulletText = text.startsWith('• ') || text.startsWith('- ') || text.startsWith('* ') ? text : `• ${text}`
  const bulletRun = newRun.replace(
    /<w:t[^>]*>[^<]*<\/w:t>/,
    `<w:t>${escapeXml(bulletText)}</w:t>`,
  )

  return `<w:p>${pPr}${bulletRun}</w:p>`
}

function parseDocxSections(docXml) {
  const paraRegex = /<w:p\b[\s\S]*?<\/w:p>/g
  const paras = []
  let match
  while ((match = paraRegex.exec(docXml)) !== null) {
    paras.push({ xml: match[0], start: match.index, end: match.index + match[0].length })
  }

  const sections = []
  let currentSection = null

  for (let i = 0; i < paras.length; i++) {
    const text = extractTextFromPara(paras[i].xml)
    if (!text) continue

    const type = detectSection(text)
    if (type) {
      if (currentSection) {
        currentSection.endIdx = i - 1
        sections.push(currentSection)
      }
      currentSection = { type, headingText: text, startIdx: i, endIdx: i, headingPara: paras[i] }
    }
  }
  if (currentSection) {
    currentSection.endIdx = paras.length - 1
    sections.push(currentSection)
  }

  return { paras, sections }
}

async function editDocxResume(filePath, injections) {
  if (!injections || !injections.length) {
    return fs.readFile(filePath)
  }

  const fileBuffer = await fs.readFile(filePath)
  const zip = await JSZip.loadAsync(fileBuffer)

  const docXmlPath = 'word/document.xml'
  if (!zip.files[docXmlPath]) {
    throw new Error('Invalid DOCX: missing word/document.xml')
  }

  let docXml = await zip.files[docXmlPath].async('string')

  const hasDeclaration = /^<\?xml/.test(docXml)
  const { paras, sections } = parseDocxSections(docXml)

  if (!sections.length) {
    return fileBuffer
  }

  const sectionMap = {}
  for (const sec of sections) {
    if (!sectionMap[sec.type]) {
      sectionMap[sec.type] = sec
    }
  }

  let resultXml = docXml

  for (const injection of injections) {
    const items = (injection.items || []).slice(0, 5)
    if (!items.length) continue

    let targetType = injection.section ? detectSection(injection.section) : null
    if (!targetType && injection.section) {
      const lower = injection.section.toLowerCase()
      for (const entry of SECTION_PATTERNS) {
        for (const kw of entry.keywords) {
          if (lower.indexOf(kw) >= 0) { targetType = entry.type; break }
        }
        if (targetType) break
      }
    }
    if (!targetType) targetType = 'skills'

    const section = sectionMap[targetType] || sections[0]
    if (!section) continue

    const endParaIndex = section.endIdx

    const templatePara = findTemplatePara(paras, section.startIdx + 1, endParaIndex)

    let insertPos
    if (endParaIndex < paras.length - 1) {
      insertPos = paras[endParaIndex].end
    } else {
      const bodyClose = resultXml.lastIndexOf('</w:body>')
      insertPos = bodyClose >= 0 ? bodyClose : resultXml.length
    }

    let insertionXml = '\n'
    for (const item of items) {
      if (templatePara) {
        insertionXml += buildParagraphXml(item, templatePara.xml) + '\n'
      } else {
        insertionXml += `<w:p><w:r><w:t>${escapeXml('• ' + item)}</w:t></w:r></w:p>\n`
      }
    }

    resultXml = resultXml.slice(0, insertPos) + insertionXml + resultXml.slice(insertPos)

    const { paras: newParas, sections: newSections } = parseDocxSections(resultXml)
    paras.length = 0
    paras.push(...newParas)
    sections.length = 0
    sections.push(...newSections)

    for (const sec of sections) {
      sectionMap[sec.type] = sec
    }
  }

  if (!hasDeclaration) {
    resultXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + resultXml
  }

  zip.file(docXmlPath, resultXml)

  return zip.generateAsync({ type: 'nodebuffer' })
}

function findTemplatePara(paras, start, end) {
  for (let i = end; i >= start; i--) {
    const text = extractTextFromPara(paras[i].xml)
    if (text && text.trim()) return paras[i]
  }
  for (let i = start; i <= end; i++) {
    const text = extractTextFromPara(paras[i].xml)
    if (text && text.trim()) return paras[i]
  }
  return null
}

async function editPdfResume(filePath, injections) {
  if (!injections || !injections.length) {
    return fs.readFile(filePath)
  }

  const pdfBytes = await fs.readFile(filePath)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fontSize = 9
  const lineHeight = 14

  let currentPage = pdfDoc.getPages().pop()
  if (!currentPage) {
    currentPage = pdfDoc.addPage()
  }
  let { width, height } = currentPage.getSize()
  let yPos = 40

  for (const injection of injections) {
    const items = (injection.items || []).slice(0, 5)
    if (!items.length) continue

    for (const item of items) {
      if (yPos < lineHeight + 20) {
        currentPage = pdfDoc.addPage([width, height])
        yPos = height - 60
      }

      const displayText = item.startsWith('• ') || item.startsWith('- ') ? item : `• ${item}`
      currentPage.drawText(displayText, {
        x: 50,
        y: yPos,
        size: fontSize,
        font,
        color: rgb(0.1, 0.1, 0.1),
      })
      yPos -= lineHeight
    }
  }

  return pdfDoc.save()
}

async function generatePdfFromDocx(docxBuffer) {
  const zip = await JSZip.loadAsync(docxBuffer)
  const docXml = await zip.files['word/document.xml'].async('string')

  const pdfDoc = await PDFDocument.create()
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  const pageWidth = 595.28
  const pageHeight = 841.89
  const margin = 50
  const maxWidth = pageWidth - 2 * margin
  let page = pdfDoc.addPage([pageWidth, pageHeight])
  let yPos = pageHeight - margin

  const paraRegex = /<w:p\b[\s\S]*?<\/w:p>/g
  let match
  while ((match = paraRegex.exec(docXml)) !== null) {
    const text = extractTextFromPara(match[0])
    if (!text) { yPos -= 6; continue }

    const isHeading = text.length < 60 && /^[A-Z\s]+$/.test(text.trim())
    const usedFont = isHeading ? boldFont : font
    const usedSize = isHeading ? 14 : 10
    const isBullet = text.startsWith('•') || text.startsWith('-') || text.startsWith('*')
    const indent = isBullet ? 30 : 0

    const words = text.split(' ')
    let line = ''
    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word
      if (usedFont.widthOfTextAtSize(testLine, usedSize) > maxWidth - indent && line) {
        if (yPos < margin) {
          page = pdfDoc.addPage([pageWidth, pageHeight])
          yPos = pageHeight - margin
        }
        page.drawText(line, { x: margin + indent, y: yPos, size: usedSize, font: usedFont, color: rgb(0, 0, 0) })
        yPos -= (usedSize + 3)
        line = word
      } else {
        line = testLine
      }
    }
    if (line) {
      if (yPos < margin) {
        page = pdfDoc.addPage([pageWidth, pageHeight])
        yPos = pageHeight - margin
      }
      page.drawText(line, { x: margin + indent, y: yPos, size: usedSize, font: usedFont, color: rgb(0, 0, 0) })
      yPos -= (usedSize + 4)
    }
    yPos -= isHeading ? 4 : 2
  }

  return pdfDoc.save()
}

module.exports = { editDocxResume, editPdfResume, generatePdfFromDocx }
