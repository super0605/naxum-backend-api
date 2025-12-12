import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export type JwtPayload = {
  userId: string;
  role: 'LEADER' | 'MEMBER';
};

export function signAccessToken(payload: JwtPayload): string {
  const secret: string = env.JWT_SECRET;
  const options = { expiresIn: env.JWT_EXPIRES_IN };
  return jwt.sign(payload, secret, options as SignOptions);
}

export function verifyAccessToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  return decoded as JwtPayload;
}
