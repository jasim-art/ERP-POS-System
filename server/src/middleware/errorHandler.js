import { tServer } from '../utils/i18nMessages.js';

export function errorHandler(err, req, res, _next) {
  if (err?.message === 'INVALID_IMAGE_TYPE') {
    return res.status(400).json({ message: tServer(req.lang, 'INVALID_IMAGE_TYPE') });
  }
  if (err?.code === 11000) {
    return res.status(409).json({
      message: tServer(req.lang, 'VALIDATION_ERROR'),
      detail: Object.keys(err.keyValue || {}).join(', '),
    });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({ message: tServer(req.lang, 'VALIDATION_ERROR') });
  }

  console.error('[Error]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || tServer(req.lang, 'SERVER_ERROR'),
  });
}
