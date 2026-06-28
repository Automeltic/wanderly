import { hashPassword, comparePassword, generateJWT, validateEmail } from '../../utils/helpers';
import prisma from '../../config/database';

export const authResolvers = {
  Mutation: {
    async signup(_: unknown, args: { email: string; password: string; displayName: string }) {
      const { email, password, displayName } = args;

      if (!validateEmail(email)) {
        throw new Error('Invalid email format');
      }

      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters');
      }

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        throw new Error('Email already registered');
      }

      const passwordHash = await hashPassword(password);
      const user = await prisma.user.create({
        data: { email, passwordHash, displayName },
      });

      const token = generateJWT({ userId: user.id, email: user.email });

      return { token, user };
    },

    async login(_: unknown, args: { email: string; password: string }) {
      const { email, password } = args;

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        throw new Error('Invalid email or password');
      }

      const valid = await comparePassword(password, user.passwordHash);
      if (!valid) {
        throw new Error('Invalid email or password');
      }

      const token = generateJWT({ userId: user.id, email: user.email });

      return { token, user };
    },
  },
};
