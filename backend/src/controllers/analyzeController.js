const fs = require('node:fs/promises')
const path = require('node:path')
const Analysis = require('../models/Analysis')
const { analyzeResumeWithLlm } = require('../services/geminiAnalyzer')
const { parseResumeFile } = require('../services/resumeParser')
const { editDocxResume, editPdfResume, generatePdfFromDocx } = require('../services/resumeEditor')

const resumeFileStore = new Map()

async function analyzeHandler(req, res) {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ message: 'Invalid request body. Use multipart/form-data with jdText and resume fields.' })
    }

    const { jdText = '', resumeText = '' } = req.body
    const resumeFile = req.file

    let parsedResumeText = resumeText

    if (resumeFile) {
      parsedResumeText = await parseResumeFile(resumeFile)
    }

    if (!jdText.trim()) {
      return res.status(400).json({ message: 'Job description is required.' })
    }

    if (!parsedResumeText.trim()) {
      return res.status(400).json({ message: 'Resume text or upload is required.' })
    }

    const analysis = await analyzeResumeWithLlm(jdText, parsedResumeText)

    if (Analysis.db.readyState === 1) {
      await Analysis.create({ jdText, resumeText: parsedResumeText, ...analysis })
    }

    let fileId = null
    if (resumeFile) {
      fileId = path.basename(resumeFile.filename || resumeFile.path)
      resumeFileStore.set(fileId, {
        timestamp: Date.now(),
        originalName: resumeFile.originalname,
        path: resumeFile.path,
        extension: path.extname(resumeFile.originalname || '').toLowerCase(),
        resumeText: parsedResumeText,
        matchedSkills: analysis.matchedSkills || [],
        requiredSkills: analysis.requiredSkills || [],
        sectionInjections: analysis.sectionInjections || [],
        missingSkills: analysis.missingSkills || [],
        missingKeywords: analysis.missingKeywords || [],
        atsScoreBefore: analysis.atsScoreBefore || analysis.matchScore || 0,
        atsScoreAfter: analysis.atsScoreAfter || analysis.matchScore || 0,
        keywordsAdded: analysis.keywordsAdded || 0,
        skillsAdded: analysis.skillsAdded || 0,
        sectionsUpdated: analysis.sectionsUpdated || [],
      })
    }

    return res.status(200).json({
      message: 'Analysis complete',
      data: { ...analysis, fileId, resumeText: parsedResumeText },
    })
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to analyze resume.',
      error: error.message,
    })
  }
}

async function listRecentAnalysesHandler(req, res) {
  const limit = Math.min(Number(req.query.limit || 10), 50)
  if (Analysis.db.readyState !== 1) {
    return res.status(503).json({ message: 'Database is not connected.', data: [] })
  }
  try {
    const items = await Analysis.find().sort({ createdAt: -1 }).limit(limit).select({ jdText: 0, resumeText: 0 }).lean()
    return res.status(200).json({ message: 'Recent analyses fetched.', count: items.length, data: items })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch analysis history.', error: error.message })
  }
}

async function downloadDocxHandler(req, res) {
  try {
    const { fileId } = req.body
    if (!fileId || !resumeFileStore.has(fileId)) {
      return res.status(404).json({ message: 'Resume file not found. Please re-upload and analyze.' })
    }

    const fileData = resumeFileStore.get(fileId)
    const baseName = fileData.originalName.replace(/\.[^.]+$/, '') + '_Updated'

    let docxBuffer

    if (fileData.extension === '.docx') {
      docxBuffer = await editDocxResume(fileData.path, fileData.sectionInjections || [])
    } else {
      docxBuffer = await buildDocxFromText(fileData)
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    res.setHeader('Content-Disposition', `attachment; filename="${baseName}.docx"`)
    res.setHeader('Content-Length', docxBuffer.length)
    return res.status(200).send(docxBuffer)
  } catch (error) {
    return res.status(500).json({ message: 'Failed to generate updated resume DOCX.', error: error.message })
  }
}

async function downloadPdfHandler(req, res) {
  try {
    const { fileId } = req.body
    if (!fileId || !resumeFileStore.has(fileId)) {
      return res.status(404).json({ message: 'Resume file not found. Please re-upload and analyze.' })
    }

    const fileData = resumeFileStore.get(fileId)
    const baseName = fileData.originalName.replace(/\.[^.]+$/, '') + '_Updated'
    let pdfBuffer

    if (fileData.extension === '.pdf') {
      pdfBuffer = await editPdfResume(fileData.path, fileData.sectionInjections || [])
    } else {
      const docxBuffer = await editDocxResume(fileData.path, fileData.sectionInjections || [])
      pdfBuffer = await generatePdfFromDocx(docxBuffer)
    }

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${baseName}.pdf"`)
    res.setHeader('Content-Length', pdfBuffer.length)
    return res.status(200).send(pdfBuffer)
  } catch (error) {
    return res.status(500).json({ message: 'Failed to generate updated resume PDF.', error: error.message })
  }
}

async function buildDocxFromText(fileData) {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require('docx')

  const rawText = fileData.resumeText || ''
  const lines = rawText.split('\n').filter(Boolean)

  const children = []

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [new TextRun({ text: 'Updated Resume', bold: true, size: 32, font: 'Calibri', color: '0F766E' })],
    }),
  )

  let sectionCount = 0
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue

    const isHeading = trimmed.length < 60 && (/^[A-Z][A-Z\s]+$/.test(trimmed) || /^[A-Z][a-z]+(\s[A-Z][a-z]+)*:?\s*$/.test(trimmed))

    if (isHeading) {
      sectionCount++
      children.push(
        new Paragraph({
          spacing: { before: sectionCount > 1 ? 240 : 120, after: 80 },
          children: [new TextRun({ text: trimmed.replace(/:$/, ''), bold: true, size: 24, font: 'Calibri', color: '1E293B' })],
        }),
      )
    } else if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          indent: { left: 360 },
          children: [new TextRun({ text: '• ' + trimmed.replace(/^[•\-*]\s*/, ''), size: 20, font: 'Calibri' })],
        }),
      )
    } else {
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: [new TextRun({ text: trimmed, size: 20, font: 'Calibri' })],
        }),
      )
    }
  }

  children.push(
    new Paragraph({
      spacing: { before: 300 },
      alignment: AlignmentType.CENTER,
      border: { top: { style: 'single', size: 4, color: '14B8A6' } },
      children: [new TextRun({ text: 'ATS Optimizations Applied', bold: true, size: 22, font: 'Calibri', color: '0F766E' })],
    }),
  )

  const stats = [
    `ATS Score: ${fileData.atsScoreBefore}% → ${fileData.atsScoreAfter}%`,
    `Keywords Added: ${fileData.keywordsAdded}`,
    `Skills Added: ${fileData.skillsAdded}`,
  ]
  for (const stat of stats) {
    children.push(
      new Paragraph({
        spacing: { before: 40, after: 40 },
        children: [new TextRun({ text: stat, size: 18, font: 'Calibri', italics: true, color: '475569' })],
      }),
    )
  }

  if (fileData.sectionsUpdated && fileData.sectionsUpdated.length) {
    children.push(
      new Paragraph({
        spacing: { before: 60 },
        children: [new TextRun({ text: 'Sections Updated: ' + fileData.sectionsUpdated.join(', '), size: 18, font: 'Calibri', italics: true, color: '475569' })],
      }),
    )
  }

  const doc = new Document({
    title: 'Updated Resume',
    styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } },
    sections: [{ children }],
  })

  return Packer.toBuffer(doc)
}

async function previewAnalysisHandler(req, res) {
  try {
    const { fileId } = req.body
    if (!fileId || !resumeFileStore.has(fileId)) {
      return res.status(404).json({ message: 'Analysis not found. Please re-upload and analyze.' })
    }
    const fileData = resumeFileStore.get(fileId)
    return res.status(200).json({
      message: 'Preview data retrieved.',
      data: {
        atsScoreBefore: fileData.atsScoreBefore,
        atsScoreAfter: fileData.atsScoreAfter,
        keywordsAdded: fileData.keywordsAdded,
        skillsAdded: fileData.skillsAdded,
        sectionsUpdated: fileData.sectionsUpdated,
        matchedSkills: fileData.matchedSkills,
        requiredSkills: fileData.requiredSkills,
      },
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to retrieve preview.', error: error.message })
  }
}

setInterval(() => {
  const old = Date.now() - 30 * 60 * 1000
  for (const [key, data] of resumeFileStore) {
    if (data.timestamp && data.timestamp < old) {
      fs.unlink(data.path).catch(() => {})
      resumeFileStore.delete(key)
    }
  }
}, 30 * 60 * 1000)

module.exports = {
  analyzeHandler,
  listRecentAnalysesHandler,
  downloadDocxHandler,
  downloadPdfHandler,
  previewAnalysisHandler,
}
