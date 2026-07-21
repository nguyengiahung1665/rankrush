export function notFound(req, _res, next) {
  const error = new Error(`Không tìm thấy ${req.method} ${req.originalUrl}`)
  error.status = 404
  next(error)
}

export function errorHandler(error, _req, res, _next) {
  let status = error.status || 500
  let message = error.message
  if (error.code === 'LIMIT_FILE_SIZE') {
    status = 413
    message = 'File vượt quá dung lượng cho phép'
  }
  if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    status = 400
    message = 'Trường file upload không hợp lệ'
  }
  const body = {
    success: false,
    message: status === 500 ? 'Lỗi máy chủ' : message,
  }
  if (error.details) body.details = error.details
  if (process.env.NODE_ENV !== 'production' && status === 500) body.debug = error.message
  res.status(status).json(body)
}
