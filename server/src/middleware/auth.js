import { User } from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';
import { tServer } from '../utils/i18nMessages.js';

export async function authRequired(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const token = bearerToken || req.cookies?.marina_token;

    if (!token) {
      return res.status(401).json({ message: tServer(req.lang, 'UNAUTHORIZED') });
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: tServer(req.lang, 'UNAUTHORIZED') });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: tServer(req.lang, 'ACCOUNT_DISABLED') });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: tServer(req.lang, 'UNAUTHORIZED') });
  }
}

export function roleRequired(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: tServer(req.lang, 'FORBIDDEN') });
    }
    next();
  };
}
