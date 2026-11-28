export function localeMiddleware(req, _res, next) {
  const header = String(req.headers['accept-language'] || 'en').toLowerCase();
  req.lang = header.startsWith('ar') ? 'ar' : 'en';
  next();
}
