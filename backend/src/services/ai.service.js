import { HttpError } from '../utils/errors.js'

const VALID_ANSWERS = new Set(['A', 'B', 'C', 'D'])
const VALID_DIFFICULTIES = new Set(['EASY', 'MEDIUM', 'HARD'])

function clean(value) {
  return String(value ?? '').trim()
}

function numberInRange(value, fallback, minimum, maximum) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(maximum, Math.max(minimum, parsed))
}

function baseUrl() {
  return (clean(process.env.OLLAMA_BASE_URL) || 'http://127.0.0.1:11434').replace(/\/$/, '')
}

function modelName() {
  const explicit = clean(process.env.OLLAMA_MODEL)
  if (explicit) return explicit
  const legacy = clean(process.env.AI_MODEL)
  if (legacy && !/^gpt-/i.test(legacy)) return legacy
  return 'qwen2.5:3b'
}

export function getAiStatus() {
  return {
    configured: true,
    mode: 'LOCAL',
    provider: 'OLLAMA',
    baseUrl: baseUrl(),
    model: modelName(),
    minConfidence: numberInRange(process.env.AI_MIN_CONFIDENCE, 0.65, 0, 1),
    maxGeneratedQuestions: numberInRange(process.env.AI_MAX_GENERATED_QUESTIONS, 10, 1, 30),
  }
}

function sameModel(left, right) {
  const normalize = value => clean(value).toLowerCase().replace(/:latest$/, '')
  return normalize(left) === normalize(right)
}

export async function getAiRuntimeStatus() {
  const status = getAiStatus()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  try {
    const response = await fetch(`${status.baseUrl}/api/tags`, { signal: controller.signal })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      return {
        ...status,
        configured: false,
        mode: 'OFFLINE',
        reason: 'SERVICE_ERROR',
        message: 'Trợ lý cục bộ chưa phản hồi. Hãy mở ứng dụng trợ lý rồi kiểm tra lại.',
      }
    }
    const models = Array.isArray(payload?.models) ? payload.models : []
    const found = models.some(item => sameModel(item?.name || item?.model, status.model))
    if (!found) {
      return {
        ...status,
        configured: false,
        mode: 'MODEL_MISSING',
        reason: 'MODEL_NOT_FOUND',
        message: 'Chưa tải mô hình cục bộ. Hãy thực hiện bước cài đặt mô hình trong tài liệu hướng dẫn.',
      }
    }
    return {
      ...status,
      configured: true,
      mode: 'READY',
      reason: '',
      message: 'Trợ lý đã sẵn sàng.',
    }
  } catch (error) {
    const timedOut = error?.name === 'AbortError'
    return {
      ...status,
      configured: false,
      mode: 'OFFLINE',
      reason: timedOut ? 'TIMEOUT' : 'CONNECTION_FAILED',
      message: timedOut
        ? 'Trợ lý cục bộ phản hồi quá chậm. Hãy kiểm tra ứng dụng đang chạy.'
        : 'Trợ lý cục bộ chưa chạy. Hãy mở Ollama rồi kiểm tra lại.',
    }
  } finally {
    clearTimeout(timeout)
  }
}

function extractJsonText(payload) {
  const raw = clean(payload?.message?.content)
  if (!raw) throw new HttpError(502, 'Trợ lý không trả về nội dung hợp lệ')
  const withoutFence = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  try {
    JSON.parse(withoutFence)
    return withoutFence
  } catch {
    const start = withoutFence.indexOf('{')
    const end = withoutFence.lastIndexOf('}')
    if (start >= 0 && end > start) return withoutFence.slice(start, end + 1)
    return withoutFence
  }
}

async function requestStructured({ name, schema, developer, user, maxOutputTokens = 8000 }) {
  const status = getAiStatus()
  const timeoutMs = numberInRange(
    process.env.OLLAMA_TIMEOUT_MS || process.env.AI_TIMEOUT_MS,
    300000,
    30000,
    900000,
  )
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  const schemaText = JSON.stringify(schema)

  let response
  try {
    response = await fetch(`${status.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: status.model,
        stream: false,
        format: schema,
        keep_alive: clean(process.env.OLLAMA_KEEP_ALIVE) || '10m',
        messages: [
          {
            role: 'system',
            content: `${developer}\n\nChỉ trả về JSON đúng schema sau, không thêm markdown hoặc giải thích bên ngoài JSON:\n${schemaText}`,
          },
          { role: 'user', content: user },
        ],
        options: {
          temperature: numberInRange(process.env.OLLAMA_TEMPERATURE, 0, 0, 1),
          num_predict: Math.min(12000, Math.max(512, Number(maxOutputTokens) || 8000)),
          num_ctx: Math.round(numberInRange(process.env.OLLAMA_CONTEXT_LENGTH, 16384, 4096, 32768)),
        },
      }),
      signal: controller.signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new HttpError(504, 'Trợ lý xử lý quá lâu. Hãy giảm số câu hỏi hoặc dùng mô hình nhỏ hơn.')
    }
    throw new HttpError(503, 'Không kết nối được trợ lý cục bộ. Hãy mở ứng dụng trợ lý rồi thử lại.')
  } finally {
    clearTimeout(timeout)
  }

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = clean(payload?.error || payload?.message) || `HTTP ${response.status}`
    if (response.status === 404 || /model.*not found|pull model/i.test(message)) {
      throw new HttpError(503, 'Chưa có mô hình cục bộ. Hãy thực hiện bước cài đặt mô hình trong tài liệu hướng dẫn.')
    }
    throw new HttpError(502, `Trợ lý cục bộ báo lỗi: ${message}`)
  }

  try {
    return JSON.parse(extractJsonText(payload))
  } catch (error) {
    throw new HttpError(502, `Không đọc được kết quả có cấu trúc từ tác vụ ${name}: ${error.message}`)
  }
}

const questionProperties = {
  content: { type: 'string', minLength: 5 },
  optionA: { type: 'string', minLength: 1 },
  optionB: { type: 'string', minLength: 1 },
  optionC: { type: 'string', minLength: 1 },
  optionD: { type: 'string', minLength: 1 },
  correctAnswer: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
  category: { type: 'string', minLength: 1 },
  difficulty: { type: 'string', enum: ['EASY', 'MEDIUM', 'HARD'] },
  score: { type: 'integer', minimum: 1, maximum: 5000 },
  explanation: { type: 'string' },
  confidence: { type: 'number', minimum: 0, maximum: 1 },
}

function normalizeResultQuestion(item, defaults = {}) {
  const correctAnswer = clean(item.correctAnswer).toUpperCase().slice(0, 1)
  return {
    content: clean(item.content),
    optionA: clean(item.optionA),
    optionB: clean(item.optionB),
    optionC: clean(item.optionC),
    optionD: clean(item.optionD),
    correctAnswer: VALID_ANSWERS.has(correctAnswer) ? correctAnswer : '',
    category: clean(item.category) || clean(defaults.category) || 'Tổng hợp',
    difficulty: VALID_DIFFICULTIES.has(clean(item.difficulty).toUpperCase()) ? clean(item.difficulty).toUpperCase() : 'MEDIUM',
    score: String(Math.round(numberInRange(item.score, Number(defaults.score || 100), 1, 5000))),
    aiExplanation: clean(item.explanation),
    aiConfidence: String(numberInRange(item.confidence, 0, 0, 1)),
  }
}

export async function generateQuestionsWithAi(input = {}) {
  const status = getAiStatus()
  const count = Math.round(numberInRange(input.count, 5, 1, status.maxGeneratedQuestions))
  const topic = clean(input.topic)
  const sourceText = clean(input.sourceText).slice(0, 16000)
  if (!topic && !sourceText) throw new HttpError(400, 'Hãy nhập chủ đề hoặc nội dung tham khảo')

  const category = clean(input.category) || topic || 'Tổng hợp'
  const difficulty = ['EASY', 'MEDIUM', 'HARD', 'MIXED'].includes(clean(input.difficulty).toUpperCase())
    ? clean(input.difficulty).toUpperCase()
    : 'MIXED'
  const score = Math.round(numberInRange(input.score, 100, 1, 5000))

  const schema = {
    type: 'object',
    additionalProperties: false,
    required: ['questions'],
    properties: {
      questions: {
        type: 'array',
        minItems: count,
        maxItems: count,
        items: {
          type: 'object',
          additionalProperties: false,
          required: Object.keys(questionProperties),
          properties: questionProperties,
        },
      },
    },
  }

  const result = await requestStructured({
    name: 'rankrush_generated_questions',
    schema,
    maxOutputTokens: Math.min(12000, 1200 + count * 650),
    developer: [
      'Bạn là chuyên gia biên soạn câu hỏi trắc nghiệm tiếng Việt.',
      'Mỗi câu phải có đúng bốn lựa chọn A/B/C/D, chỉ một lựa chọn đúng rõ ràng.',
      'Các lựa chọn nhiễu phải hợp lý, không lặp ý, không dùng kiểu “tất cả đều đúng”.',
      'Không tạo câu hỏi mơ hồ hoặc phụ thuộc vào thông tin không có trong nội dung tham khảo.',
      'Tự phân loại chủ đề, độ khó, chọn đáp án đúng nhất và giải thích ngắn gọn.',
      'confidence phản ánh mức chắc chắn từ 0 đến 1.',
    ].join('\n'),
    user: JSON.stringify({
      task: `Tạo đúng ${count} câu hỏi`,
      topic,
      sourceText,
      preferredCategory: category,
      preferredDifficulty: difficulty,
      score,
      language: 'vi',
    }),
  })

  const questions = (Array.isArray(result.questions) ? result.questions : [])
    .map(item => normalizeResultQuestion(item, { category, score }))
    .filter(item => item.content && item.optionA && item.optionB && item.optionC && item.optionD && item.correctAnswer)

  if (questions.length !== count) throw new HttpError(502, `Chỉ tạo được ${questions.length}/${count} câu hợp lệ. Hãy thử lại với ít câu hơn.`)
  return questions
}

export async function enrichQuestionsWithAi(rows, options = {}) {
  const runtime = await getAiRuntimeStatus()
  if (!runtime.configured) throw new HttpError(503, runtime.message)
  const items = Array.isArray(rows) ? rows : []
  if (!items.length) return []
  const classifyAll = Boolean(options.classifyAll)
  const preserveKnownAnswers = options.preserveKnownAnswers !== false
  const resultRows = items.map(item => ({ ...item }))
  const batchSize = Math.round(numberInRange(process.env.OLLAMA_BATCH_SIZE, 6, 1, 12))

  for (let offset = 0; offset < resultRows.length; offset += batchSize) {
    const batch = resultRows.slice(offset, offset + batchSize)
    const schema = {
      type: 'object',
      additionalProperties: false,
      required: ['answers'],
      properties: {
        answers: {
          type: 'array',
          minItems: batch.length,
          maxItems: batch.length,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['index', 'correctAnswer', 'category', 'difficulty', 'explanation', 'confidence'],
            properties: {
              index: { type: 'integer', minimum: 0, maximum: batch.length - 1 },
              correctAnswer: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
              category: { type: 'string', minLength: 1 },
              difficulty: { type: 'string', enum: ['EASY', 'MEDIUM', 'HARD'] },
              explanation: { type: 'string' },
              confidence: { type: 'number', minimum: 0, maximum: 1 },
            },
          },
        },
      },
    }

    const result = await requestStructured({
      name: 'rankrush_completed_answers',
      schema,
      maxOutputTokens: Math.min(10000, 800 + batch.length * 500),
      developer: [
        'Bạn là chuyên gia kiểm tra câu hỏi trắc nghiệm tiếng Việt.',
        'Chỉ được chọn A, B, C hoặc D từ các lựa chọn đã cung cấp.',
        'Chọn đáp án đúng nhất; nếu câu hỏi mơ hồ vẫn chọn phương án hợp lý nhất nhưng hạ confidence.',
        'Tự phân loại chủ đề và độ khó.',
        preserveKnownAnswers ? 'Nếu existingCorrectAnswer hợp lệ, giữ nguyên đáp án đó và chỉ phân loại/giải thích.' : 'Có thể hiệu chỉnh đáp án nếu thấy đáp án hiện tại không hợp lý.',
      ].join('\n'),
      user: JSON.stringify({
        classifyAll,
        questions: batch.map((item, index) => ({
          index,
          content: clean(item.content),
          optionA: clean(item.optionA),
          optionB: clean(item.optionB),
          optionC: clean(item.optionC),
          optionD: clean(item.optionD),
          existingCorrectAnswer: VALID_ANSWERS.has(clean(item.correctAnswer).toUpperCase()) ? clean(item.correctAnswer).toUpperCase() : '',
          existingCategory: clean(item.category),
          existingDifficulty: clean(item.difficulty),
        })),
      }),
    })

    const answerMap = new Map((Array.isArray(result.answers) ? result.answers : []).map(item => [Number(item.index), item]))
    for (let index = 0; index < batch.length; index += 1) {
      const original = resultRows[offset + index]
      const suggestion = answerMap.get(index)
      if (!suggestion) continue
      const existing = clean(original.correctAnswer).toUpperCase()
      const suggested = clean(suggestion.correctAnswer).toUpperCase()
      const answerWasMissing = !VALID_ANSWERS.has(existing)
      if (answerWasMissing && VALID_ANSWERS.has(suggested)) original.correctAnswer = suggested
      if (!preserveKnownAnswers && VALID_ANSWERS.has(suggested)) original.correctAnswer = suggested
      if (classifyAll || !clean(original.category) || /^tổng hợp(?: pdf)?$/i.test(clean(original.category))) original.category = clean(suggestion.category) || 'Tổng hợp'
      if (classifyAll || !VALID_DIFFICULTIES.has(clean(original.difficulty).toUpperCase())) original.difficulty = VALID_DIFFICULTIES.has(clean(suggestion.difficulty).toUpperCase()) ? clean(suggestion.difficulty).toUpperCase() : 'MEDIUM'
      original.aiExplanation = clean(suggestion.explanation)
      original.aiConfidence = String(numberInRange(suggestion.confidence, 0, 0, 1))
      original.aiReviewRequired = Number(original.aiConfidence) < getAiStatus().minConfidence ? '1' : '0'
      original.classificationSource = 'AUTO'
      if (answerWasMissing) original.answerSource = 'AUTO'
    }
  }
  return resultRows
}

export async function completeDraftQuestionWithAi(question, options = {}) {
  const [completed] = await enrichQuestionsWithAi([question], {
    classifyAll: options.classifyAll !== false,
    preserveKnownAnswers: options.preserveKnownAnswers !== false,
  })
  if (!completed || !VALID_ANSWERS.has(clean(completed.correctAnswer).toUpperCase())) {
    throw new HttpError(422, 'Không xác định được đáp án đúng cho câu hỏi')
  }
  return completed
}
