import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'fh_token';

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function getCookieOptions() {
  const isCrossSite = env.cookieSameSite === 'none';
  return {
    httpOnly: true,
    secure: isCrossSite ? true : env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
}

export function clearAuthCookie(res) {
  const opts = getCookieOptions();
  delete opts.maxAge;
  res.clearCookie(AUTH_COOKIE_NAME, opts);
}
