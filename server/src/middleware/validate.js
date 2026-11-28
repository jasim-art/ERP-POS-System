import { tServer } from '../utils/i18nMessages.js';

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        message: tServer(req.lang, 'VALIDATION_ERROR'),
        errors: result.error.errors.map((e) => ({
          path: e.path.join('.'),
          message: e.message,
        })),
      });
    }
    req.validatedBody = result.data;
    next();
  };
}
