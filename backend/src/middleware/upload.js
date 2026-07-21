import path from 'node:path'
import multer from 'multer'
import { HttpError } from '../utils/errors.js'

const allowedExtensions = new Set(['.pdf', '.docx', '.xlsx', '.csv', '.json', '.txt'])

export const questionFileUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: Number(process.env.IMPORT_MAX_FILE_MB || 10) * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase()
    if (!allowedExtensions.has(extension)) {
      return callback(new HttpError(400, 'Chỉ hỗ trợ PDF, DOCX, XLSX, CSV, JSON và TXT'))
    }
    callback(null, true)
  },
})
