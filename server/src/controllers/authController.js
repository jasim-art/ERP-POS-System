import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';
import { tServer } from '../utils/i18nMessages.js';
import { sendPasswordResetEmail } from '../utils/emailService.js';

export async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({ message: tServer(req.lang, 'INVALID_CREDENTIALS') });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: tServer(req.lang, 'ACCOUNT_DISABLED') });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: tServer(req.lang, 'INVALID_CREDENTIALS') });
    }

    const token = signToken({ id: user._id.toString(), role: user.role });
    setAuthCookie(res, token);

    return res.json({
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res) {
  clearAuthCookie(res);
  return res.json({ message: tServer(req.lang, 'LOGOUT_SUCCESS') });
}

export async function me(req, res) {
  return res.json({ user: req.user.toSafeJSON() });
}

export async function updateProfileLanguage(req, res, next) {
  try {
    const { preferredLanguage } = req.validatedBody;
    req.user.preferredLanguage = preferredLanguage;
    await req.user.save();
    return res.json({ user: req.user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase() });

    let previewResetToken = null;
    if (user && user.isActive) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

      user.resetPasswordToken = hashedToken;
      user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        token: rawToken,
        lang: req.lang || user.preferredLanguage,
      });

      if (!env.isProd) {
        previewResetToken = rawToken;
      }
    }

    return res.json({
      message: tServer(req.lang, 'PASSWORD_RESET_SENT'),
      ...(previewResetToken ? { previewResetToken } : {}),
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.validatedBody;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+passwordHash +resetPasswordToken +resetPasswordExpires');

    if (!user) {
      return res.status(400).json({ message: tServer(req.lang, 'INVALID_RESET_TOKEN') });
    }

    user.passwordHash = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.json({ message: tServer(req.lang, 'PASSWORD_RESET_SUCCESS') });
  } catch (err) {
    next(err);
  }
}
