import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/app-error.js';
import { authRepository } from './auth.repository.js';
import type { LoginInput, RegisterInput } from './auth.schema.js';

export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

const issueSession = (user: AuthUser): AuthSession => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions['expiresIn']>,
  };
  const token = jwt.sign({ sub: user.id, email: user.email }, env.JWT_SECRET, options);
  return { token, user };
};

export const authService = {
  register: async ({ email, password }: RegisterInput): Promise<AuthSession> => {
    const existing = await authRepository.findByEmail(email);
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
    const user = await authRepository.create(email, passwordHash);
    return issueSession(user);
  },

  login: async ({ email, password }: LoginInput): Promise<AuthSession> => {
    const account = await authRepository.findByEmail(email);
    const isValidPassword = account ? await bcrypt.compare(password, account.passwordHash) : false;

    if (!account || !isValidPassword) {
      throw new AppError(401, 'Invalid email or password.');
    }

    return issueSession({ id: account.id, email: account.email });
  },
};