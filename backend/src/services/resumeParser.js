const fs = require('node:fs/promises')
const path = require('node:path')
const pdfParseModule = require('pdf-parse')
const mammoth = require('mammoth')

async function parsePdfText(dataBuffer) {
  // Support both pdf-parse v1 (function export) and v2 (PDFParse class export).
  if (typeof pdfParseModule === 'function') {
    const parsed = await pdfParseModule(dataBuffer)
    return parsed?.text || ''
  }

  const PDFParse = pdfParseModule?.PDFParse
  if (typeof PDFParse === 'function') {
    const parser = new PDFParse({ data: dataBuffer })
    try {
      const parsed = await parser.getText()
      return parsed?.text || ''
    } finally {
      if (typeof parser.destroy === 'function') {
        await parser.destroy().catch(() => {})
      }
    }
  }

  throw new Error('Unsupported pdf-parse module format.')
}

async function parseResumeFile(file) {
  if (!file) {
    return ''
  }

  const extension = path.extname(file.originalname || '').toLowerCase()

  if (extension === '.txt') {
    return fs.readFile(file.path, 'utf8')
  }

  if (extension === '.pdf') {
    const dataBuffer = await fs.readFile(file.path)
    return parsePdfText(dataBuffer)
  }

  if (extension === '.docx') {
    const result = await mammoth.extractRawText({ path: file.path })
    return result.value || ''
  }

  return fs.readFile(file.path, 'utf8')
}

module.exports = {
  parseResumeFile,
}
