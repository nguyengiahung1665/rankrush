import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import ExcelJS from 'exceljs'
import mammoth from 'mammoth'
import { parse as parseCsv } from 'csv-parse/sync'
import { HttpError } from '../utils/errors.js'
import { enrichQuestionsWithAi, getAiRuntimeStatus } from './ai.service.js'
import { createQuestion } from './question.service.js'

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))
const pdfExtractorPath = path.resolve(currentDirectory, '../scripts/extract-pdf-questions.py')

function normalizeKey(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

const aliases = {
  content: ['content', 'question', 'cauhoi', 'noidung'],
  optionA: ['optiona', 'a', 'dapanA', 'luachona'],
  optionB: ['optionb', 'b', 'dapanb', 'luachonb'],
  optionC: ['optionc', 'c', 'dapanc', 'luachonc'],
  optionD: ['optiond', 'd', 'dapand', 'luachond'],
  correctAnswer: ['correctanswer', 'answer', 'dapan', 'dapandung'],
  difficulty: ['difficulty', 'dokho'],
  category: ['category', 'chude', 'monhoc'],
  score: ['score', 'diem'],
  status: ['status', 'trangthai'],
}

function pick(row, names) {
  const normalized = new Map(Object.entries(row).map(([key, value]) => [normalizeKey(key), value]))
  for (const name of names) {
    const value = normalized.get(normalizeKey(name))
    if (value !== undefined && String(value).trim() !== '') return value
  }
  return ''
}

function normalizeQuestion(row) {
  return {
    content: String(pick(row, aliases.content)).trim(),
    optionA: String(pick(row, aliases.optionA)).trim(),
    optionB: String(pick(row, aliases.optionB)).trim(),
    optionC: String(pick(row, aliases.optionC)).trim(),
    optionD: String(pick(row, aliases.optionD)).trim(),
    correctAnswer: String(pick(row, aliases.correctAnswer)).trim().toUpperCase().slice(0, 1),
    difficulty: String(pick(row, aliases.difficulty) || 'MEDIUM').trim().toUpperCase(),
    category: String(pick(row, aliases.category) || 'Tổng hợp').trim(),
    score: Number(pick(row, aliases.score) || 100),
    status: String(pick(row, aliases.status) || 'ACTIVE').trim().toUpperCase(),
  }
}

function validateQuestion(item, index) {
  const required = ['content', 'optionA', 'optionB', 'optionC', 'optionD', 'correctAnswer']
  const missing = required.filter(key => !String(item[key] || '').trim())
  if (missing.length) throw new HttpError(400, `Câu ${index + 1} thiếu: ${missing.join(', ')}`)
  if (!['A', 'B', 'C', 'D'].includes(item.correctAnswer)) throw new HttpError(400, `Câu ${index + 1} có đáp án đúng không hợp lệ`)
  return item
}

function parseTemplateText(text) {
  const lines = String(text)
    .replace(/\r/g, '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)

  const rows = []
  let current = null
  const pushCurrent = () => {
    if (current?.content) rows.push(current)
    current = null
  }

  for (const line of lines) {
    const questionMatch = line.match(/^(?:câu|cau|question)\s*\d*\s*[:.)-]?\s*(.+)$/iu)
    if (questionMatch) {
      pushCurrent()
      current = { content: questionMatch[1] }
      continue
    }
    if (!current) continue

    const optionMatch = line.match(/^([ABCD])\s*[.):-]\s*(.+)$/iu)
    if (optionMatch) {
      current[`option${optionMatch[1].toUpperCase()}`] = optionMatch[2]
      continue
    }
    const answerMatch = line.match(/^(?:đáp\s*án|dap\s*an|answer)\s*[:=-]\s*([ABCD])/iu)
    if (answerMatch) {
      current.correctAnswer = answerMatch[1].toUpperCase()
      continue
    }
    const difficultyMatch = line.match(/^(?:độ\s*khó|do\s*kho|difficulty)\s*[:=-]\s*(.+)$/iu)
    if (difficultyMatch) {
      current.difficulty = difficultyMatch[1]
      continue
    }
    const categoryMatch = line.match(/^(?:chủ\s*đề|chu\s*de|category)\s*[:=-]\s*(.+)$/iu)
    if (categoryMatch) {
      current.category = categoryMatch[1]
      continue
    }
    const scoreMatch = line.match(/^(?:điểm|diem|score)\s*[:=-]\s*(\d+)/iu)
    if (scoreMatch) current.score = Number(scoreMatch[1])
  }
  pushCurrent()
  return rows.map(normalizeQuestion)
}

function runPython(command, args, buffer) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      windowsHide: true,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    const stdout = []
    const stderr = []
    const timeout = setTimeout(() => {
      child.kill()
      reject(new Error('Phân tích PDF quá thời gian cho phép'))
    }, 120_000)

    child.stdout.on('data', chunk => stdout.push(chunk))
    child.stderr.on('data', chunk => stderr.push(chunk))
    child.on('error', reject)
    child.on('close', code => {
      clearTimeout(timeout)
      const output = Buffer.concat(stdout).toString('utf8').trim()
      const errorOutput = Buffer.concat(stderr).toString('utf8').trim()
      if (!output) {
        reject(new Error(errorOutput || `Python kết thúc với mã ${code}`))
        return
      }
      try {
        const parsed = JSON.parse(output)
        if (!parsed.success) {
          reject(new Error(parsed.error || errorOutput || 'Không thể phân tích PDF'))
          return
        }
        resolve(parsed)
      } catch (error) {
        reject(new Error(errorOutput || `Python trả dữ liệu không hợp lệ: ${error.message}`))
      }
    })
    child.stdin.on('error', () => {})
    child.stdin.end(buffer)
  })
}

async function parsePdfWithPython(buffer) {
  const attempts = process.platform === 'win32'
    ? [
        ['py', ['-3', pdfExtractorPath]],
        ['python', [pdfExtractorPath]],
        ['python3', [pdfExtractorPath]],
      ]
    : [
        ['python3', [pdfExtractorPath]],
        ['python', [pdfExtractorPath]],
      ]

  const errors = []
  for (const [command, args] of attempts) {
    try {
      return await runPython(command, args, buffer)
    } catch (error) {
      errors.push(`${command}: ${error.message}`)
    }
  }
  throw new Error(
    `Không chạy được bộ đọc PDF. Cài Python và PyMuPDF bằng lệnh "py -m pip install pymupdf". Chi tiết: ${errors.join(' | ')}`,
  )
}

async function parsePdfFallback(buffer) {
  // Import trực tiếp file thư viện để tránh pdf-parse 1.1.1 tự mở file test/data/05-versions-space.pdf.
  const module = await import('pdf-parse/lib/pdf-parse.js')
  const pdfParse = module.default || module
  const result = await pdfParse(buffer)
  return {
    questions: parseTemplateText(result.text),
    totalDetected: 0,
    skipped: [],
    fallback: true,
  }
}

async function parsePdf(buffer) {
  try {
    return await parsePdfWithPython(buffer)
  } catch (pythonError) {
    try {
      const fallback = await parsePdfFallback(buffer)
      if (fallback.questions.length) return fallback
    } catch {
      // Use the more useful Python/PyMuPDF setup message below.
    }
    throw pythonError
  }
}

async function parseDocx(buffer) {
  const result = await mammoth.extractRawText({ buffer })
  return parseTemplateText(result.value)
}

async function parseXlsx(buffer) {
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(buffer)
  const worksheet = workbook.worksheets[0]
  if (!worksheet) return []
  const headers = []
  worksheet.getRow(1).eachCell((cell, column) => { headers[column] = String(cell.text || cell.value || '') })
  const rows = []
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return
    const item = {}
    row.eachCell({ includeEmpty: true }, (cell, column) => { item[headers[column] || `column${column}`] = cell.text || cell.value || '' })
    if (Object.values(item).some(value => String(value).trim())) rows.push(normalizeQuestion(item))
  })
  return rows
}

async function parseFile(file) {
  const extension = path.extname(file.originalname).toLowerCase()
  if (extension === '.json') {
    const parsed = JSON.parse(file.buffer.toString('utf8'))
    const rows = Array.isArray(parsed) ? parsed : parsed.questions
    if (!Array.isArray(rows)) throw new HttpError(400, 'JSON phải là một mảng câu hỏi hoặc có thuộc tính questions')
    return { rows: rows.map(normalizeQuestion), sourceDetected: rows.length, parseWarnings: [], unresolvedWarnings: [] }
  }
  if (extension === '.csv') {
    const rows = parseCsv(file.buffer.toString('utf8'), { columns: true, skip_empty_lines: true, bom: true, trim: true })
    return { rows: rows.map(normalizeQuestion), sourceDetected: rows.length, parseWarnings: [], unresolvedWarnings: [] }
  }
  if (extension === '.xlsx') {
    const rows = await parseXlsx(file.buffer)
    return { rows, sourceDetected: rows.length, parseWarnings: [], unresolvedWarnings: [] }
  }
  if (extension === '.docx') {
    const rows = await parseDocx(file.buffer)
    return { rows, sourceDetected: rows.length, parseWarnings: [], unresolvedWarnings: [] }
  }
  if (extension === '.pdf') {
    const parsed = await parsePdf(file.buffer)
    return {
      rows: parsed.questions.map(normalizeQuestion),
      sourceDetected: Number(parsed.totalDetected || parsed.questions.length),
      parseWarnings: Array.isArray(parsed.skipped) ? parsed.skipped : [],
      unresolvedWarnings: Array.isArray(parsed.unresolved) ? parsed.unresolved : [],
      fallback: Boolean(parsed.fallback),
    }
  }
  if (extension === '.txt') {
    const rows = parseTemplateText(file.buffer.toString('utf8'))
    return { rows, sourceDetected: rows.length, parseWarnings: [], unresolvedWarnings: [] }
  }
  throw new HttpError(400, 'Định dạng file không được hỗ trợ')
}

export async function importQuestionsFromFile(file, options = {}) {
  if (!file?.buffer) throw new HttpError(400, 'Vui lòng chọn file câu hỏi')
  let parsedResult
  try {
    parsedResult = await parseFile(file)
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(400, `Không đọc được file: ${error.message}`)
  }

  let parsed = parsedResult.rows
  if (!parsed.length) {
    throw new HttpError(400, 'Không tìm thấy câu hỏi có đủ nội dung và bốn lựa chọn A/B/C/D trong file.')
  }
  if (parsed.length > 500) throw new HttpError(400, 'Mỗi lần chỉ được import tối đa 500 câu hỏi')

  const aiStatus = await getAiRuntimeStatus()
  const autoCompleteMissing = options.autoCompleteMissing !== false
  const classifyWithAi = Boolean(options.classifyWithAi)
  const beforeAnswers = parsed.map(item => item.correctAnswer)
  const missingBefore = parsed.filter(item => !['A', 'B', 'C', 'D'].includes(String(item.correctAnswer || '').toUpperCase())).length

  if (aiStatus.configured && ((autoCompleteMissing && missingBefore > 0) || classifyWithAi)) {
    parsed = await enrichQuestionsWithAi(parsed, {
      classifyAll: classifyWithAi,
      preserveKnownAnswers: true,
    })
  }

  const imported = []
  const failed = []
  const importBatchId = `IMP${Date.now()}${Math.random().toString(36).slice(2, 7).toUpperCase()}`
  const importedAt = new Date().toISOString()
  let aiCompletedCount = 0
  let aiClassifiedCount = 0

  for (let index = 0; index < parsed.length; index += 1) {
    try {
      const item = validateQuestion(parsed[index], index)
      const answerWasMissing = !['A', 'B', 'C', 'D'].includes(String(beforeAnswers[index] || '').toUpperCase())
      if (answerWasMissing && item.answerSource === 'AUTO') aiCompletedCount += 1
      if (item.classificationSource === 'AUTO') aiClassifiedCount += 1
      imported.push(await createQuestion({
        ...item,
        answerSource: item.answerSource || (answerWasMissing ? 'AUTO' : 'FILE'),
        classificationSource: item.classificationSource || 'FILE',
        sourceFile: file.originalname,
        importBatchId,
        importedAt,
      }))
    } catch (error) {
      failed.push({ row: index + 1, message: error.message })
    }
  }

  const unresolvedAfter = parsed.filter(item => !['A', 'B', 'C', 'D'].includes(String(item.correctAnswer || '').toUpperCase())).length
  return {
    filename: file.originalname,
    importBatchId,
    importedAt,
    sourceDetected: parsedResult.sourceDetected,
    detected: parsed.length,
    importedCount: imported.length,
    failedCount: failed.length,
    missingAnswerDetected: missingBefore,
    aiConfigured: aiStatus.configured,
    aiCompletedCount,
    aiClassifiedCount,
    unresolvedCount: unresolvedAfter,
    skippedDuringPdfParse: parsedResult.parseWarnings?.length || 0,
    unresolvedDuringPdfParse: parsedResult.unresolvedWarnings?.length || 0,
    parseWarnings: parsedResult.parseWarnings || [],
    unresolvedWarnings: parsedResult.unresolvedWarnings || [],
    fallbackParserUsed: Boolean(parsedResult.fallback),
    imported,
    failed,
  }
}
