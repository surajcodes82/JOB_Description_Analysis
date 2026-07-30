const fs = require('node:fs/promises')
const path = require('node:path')
const JSZip = require('jszip')
const { DOMParser, XMLSerializer } = require('@xmldom/xmldom')
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib')

const SECTION_PATTERNS = [
  { type: 'skills', patterns: [/skills?$/i, /competenc/i, /expertise/i, /technical\s*(skills?|stack|proficienc)/i, /core\s*(skills?|competenc)/i, /tools?$/i, /technologies?$/i] },
  { type: 'experience', patterns: [/^experience$/i, /employment/i, /work\s*(history|experience)/i, /professional\s*experience/i, /career/i] },
  { type: 'education', patterns: [/^education$/i, /academic/i, /^degree$/i, /school/i, /university/i, /college/i] },
  { type: 'projects', patterns: [/^projects?$/i, /portfolio/i, /personal\s*projects?/i, /academic\s*projects?/i] },
  { type: 'certifications', patterns: [/certif/i, /license/i, /credential/i] },
  { type: 'summary', patterns: [/^summary$/i, /^profile$/i, /^objective$/i, /about\s*me/i, /professional\s*summary/i] },
  { type: 'languages', patterns: [/^languages?$/i, /linguistic/i] },
]

function getSectionType(headingText) {
  for (const entry of SECTION_PATTERNS) {
    for (const pat of entry.patterns) {
      if (pat.test(headingText.trim())) return entry.type
    }
  }
  return null
}

function isHeadingText(text) {
  const t = text.trim()
  if (!t || t.length > 80) return false
  if (/^[•\-*\d]/.test(t) || t.startsWith('•')) return false
  return true
}

function getParagraphText(pElem, nsResolver) {
  const runs = pElem.getElementsByTagName('w:r')
  const parts = []
  for (let i = 0; i < runs.length; i++) {
    const texts = runs[i].getElementsByTagName('w:t')
    for (let j = 0; j < texts.length; j++) {
      parts.push(texts[j].textContent || '')
    }
  }
  return parts.join('')
}

function cloneDeep(doc, node) {
  return node.cloneNode(true)
}

function setRunText(para, newText) {
  const runs = para.getElementsByTagName('w:r')
  if (runs.length > 0) {
    const firstRun = runs[0]
    const texts = firstRun.getElementsByTagName('w:t')
    if (texts.length > 0) {
      texts[0].textContent = newText
      return
    }
  }
  const doc = para.ownerDocument
  const newRun = doc.createElement('w:r')
  const newTextEl = doc.createElement('w:t')
  newTextEl.textContent = newText
  newRun.appendChild(newTextEl)
  para.appendChild(newRun)
}

function buildBulletParagraph(doc, templatePara, text) {
  const newPara = cloneDeep(doc, templatePara)
  const displayText = text.startsWith('• ') || text.startsWith('- ') || text.startsWith('* ') ? text : `• ${text}`
  setRunText(newPara, displayText)
  return newPara
}

function escapeXmlForText(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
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

  const docXml = await zip.files[docXmlPath].async('string')
  const doc = new DOMParser().parseFromString(docXml, 'text/xml')
  const body = doc.getElementsByTagName('w:body')[0]
  if (!body) {
    throw new Error('DOCX body element not found')
  }

  const paragraphs = body.getElementsByTagName('w:p')
  const sectionMap = {}
  const paraArray = []
  let firstSectionEndIdx = -1

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i]
    const text = getParagraphText(p).trim()
    paraArray.push({ elem: p, text })

    if (text && isHeadingText(text)) {
      const type = getSectionType(text)
      if (type && !sectionMap[type]) {
        sectionMap[type] = { index: i, elem: p, text }
      }
    }
  }

  for (const injection of injections) {
    const items = (injection.items || []).slice(0, 5)
    if (!items.length) continue

    let targetType = injection.section ? getSectionType(injection.section) : null
    if (!targetType && injection.section) {
      const lower = injection.section.toLowerCase()
      for (const entry of SECTION_PATTERNS) {
        for (const pat of entry.patterns) {
          if (pat.test(lower)) { targetType = entry.type; break }
        }
        if (targetType) break
      }
    }
    if (!targetType) targetType = 'skills'

    const sectionInfo = sectionMap[targetType]
    if (!sectionInfo) {
      const firstSection = Object.values(sectionMap)[0]
      if (firstSection) {
        const lastIdx = findLastContentParaAfter(paraArray, firstSection.index)
        const lastPara = paraArray[lastIdx]?.elem
        if (lastPara) {
          for (const item of items) {
            const newPara = buildBulletParagraph(doc, lastPara, item)
            body.insertBefore(newPara, lastPara.nextSibling)
          }
        }
      }
      continue
    }

    const lastIdx = findLastContentParaAfter(paraArray, sectionInfo.index)
    const templatePara = findTemplateParaInSection(paraArray, sectionInfo.index, lastIdx)

    if (templatePara) {
      let refNode = paraArray[lastIdx]?.elem || sectionInfo.elem
      for (const item of items) {
        const newPara = buildBulletParagraph(doc, templatePara, item)
        body.insertBefore(newPara, refNode.nextSibling)
        refNode = newPara
      }
    }
  }

  const serializer = new XMLSerializer()
  const editedXml = serializer.serializeToString(doc)
  zip.file(docXmlPath, editedXml)

  return zip.generateAsync({ type: 'nodebuffer' })
}

function findLastContentParaAfter(paraArray, startIndex) {
  let lastIdx = startIndex
  for (let i = startIndex + 1; i < paraArray.length; i++) {
    const text = paraArray[i].text
    if (!text) continue
    const nextType = getSectionType(text)
    if (nextType && isHeadingText(text)) break
    lastIdx = i
  }
  return lastIdx
}

function findTemplateParaInSection(paraArray, startIndex, endIndex) {
  for (let i = endIndex; i > startIndex; i--) {
    const text = paraArray[i].text
    if (text && text.trim()) {
      return paraArray[i].elem
    }
  }
  for (let i = startIndex + 1; i <= endIndex; i++) {
    if (paraArray[i].text) {
      return paraArray[i].elem
    }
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

  const pages = pdfDoc.getPages()
  const lastPage = pages[pages.length - 1]
  const { width, height } = lastPage.getSize()

  let yPos = 40
  const fontSize = 9
  const lineHeight = 13

  for (const injection of injections) {
    const items = (injection.items || []).slice(0, 5)
    if (!items.length) continue

    if (yPos < items.length * lineHeight + 20) {
      const newPage = pdfDoc.addPage([width, height])
      yPos = height - 60
    }

    for (const item of items) {
      const displayText = item.startsWith('• ') || item.startsWith('- ') ? item : `• ${item}`
      const textWidth = font.widthOfTextAtSize(displayText, fontSize)
      const maxWidth = width - 80

      if (textWidth > maxWidth) {
        const lines = wrapText(displayText, font, fontSize, maxWidth)
        for (const line of lines) {
          if (yPos < 30) {
            const newPage = pdfDoc.addPage([width, height])
            yPos = height - 60
          }
          lastPage.drawText(line, { x: 50, y: yPos, size: fontSize, font, color: rgb(0.1, 0.1, 0.1) })
          yPos -= lineHeight
        }
      } else {
        if (yPos < 30) {
          const newPage = pdfDoc.addPage([width, height])
          yPos = height - 60
        }
        lastPage.drawText(displayText, { x: 50, y: yPos, size: fontSize, font, color: rgb(0.1, 0.1, 0.1) })
        yPos -= lineHeight
      }
    }
  }

  return pdfDoc.save()
}

function wrapText(text, font, fontSize, maxWidth) {
  const words = text.split(' ')
  const lines = []
  let currentLine = ''
  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word
    if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth && currentLine) {
      lines.push(currentLine)
      currentLine = word
    } else {
      currentLine = testLine
    }
  }
  if (currentLine) lines.push(currentLine)
  return lines
}

async function generatePdfFromDocx(docxBuffer) {
  const zip = await JSZip.loadAsync(docxBuffer)
  const docXml = await zip.files['word/document.xml'].async('string')
  const doc = new DOMParser().parseFromString(docXml, 'text/xml')
  const body = doc.getElementsByTagName('w:body')[0]
  if (!body) throw new Error('No body element in DOCX')

  const paragraphs = body.getElementsByTagName('w:p')
  const textParts = []
  for (let i = 0; i < paragraphs.length; i++) {
    const t = getParagraphText(paragraphs[i]).trim()
    if (t) textParts.push(t)
  }

  const pdfDoc = await PDFDocument.create()
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  const pageWidth = 595.28
  const pageHeight = 841.89
  const margin = 50
  const maxWidth = pageWidth - 2 * margin
  let page = pdfDoc.addPage([pageWidth, pageHeight])
  let yPos = pageHeight - margin

  for (const line of textParts) {
    const trimmed = line.trim()
    if (!trimmed) { yPos -= 8; continue }

    const isHeader = trimmed.length < 60 && /^[A-Z\s]+$/.test(trimmed)
    const usedFont = isHeader ? boldFont : font
    const usedSize = isHeader ? 14 : 10
    const isBullet = trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')
    const indent = isBullet ? 30 : 0

    const wrapped = wrapText(trimmed, usedFont, usedSize, maxWidth - indent)

    for (const lineText of wrapped) {
      if (yPos < margin) {
        page = pdfDoc.addPage([pageWidth, pageHeight])
        yPos = pageHeight - margin
      }
      page.drawText(lineText, { x: margin + indent, y: yPos, size: usedSize, font: usedFont, color: rgb(0, 0, 0) })
      yPos -= (usedSize + 4)
    }
    yPos -= isHeader ? 6 : 3
  }

  return pdfDoc.save()
}

module.exports = {
  editDocxResume,
  editPdfResume,
  generatePdfFromDocx,
}
