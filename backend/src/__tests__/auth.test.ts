import { hashPassword, comparePassword, generateJWT, verifyJWT, validateEmail } from '../utils/helpers';

// Mock Prisma
jest.mock('../config/database', () => {
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };
  return {
    __esModule: true,
    default: mockPrisma,
  };
});

describe('Auth Utilities', () => {
  describe('validateEmail', () => {
    it('should return true for valid emails', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user+tag@domain.co.uk')).toBe(true);
    });

    it('should return false for invalid emails', () => {
      expect(validateEmail('')).toBe(false);
      expect(validateEmail('notanemail')).toBe(false);
      expect(validateEmail('@domain.com')).toBe(false);
    });
  });

  describe('hashPassword and comparePassword', () => {
    it('should hash and verify password correctly', async () => {
      const password = 'testPassword123!';
      const hash = await hashPassword(password);
      expect(hash).not.toBe(password);
      expect(hash).toContain('$2a$');

      const isValid = await comparePassword(password, hash);
      expect(isValid).toBe(true);

      const isInvalid = await comparePassword('wrongPassword', hash);
      expect(isInvalid).toBe(false);
    });
  });

  describe('generateJWT and verifyJWT', () => {
    it('should generate and verify a valid JWT', () => {
      const payload = { userId: 'test-user-id', email: 'test@example.com' };
      const token = generateJWT(payload);
      expect(token).toBeTruthy();
      expect(typeof token).toBe('string');

      const decoded = verifyJWT(token);
      expect(decoded).not.toBeNull();
      expect(decoded!.userId).toBe(payload.userId);
      expect(decoded!.email).toBe(payload.email);
    });

    it('should return null for invalid token', () => {
      const result = verifyJWT('invalid-token');
      expect(result).toBeNull();
    });
  });
});

describe('Auth Resolvers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('signup', () => {
    it('should reject invalid email', async () => {
      const { authResolvers } = await import('../graphql/resolvers/auth');
      await expect(
        authResolvers.Mutation.signup(null, { email: 'invalid', password: 'password123', displayName: 'Test' })
      ).rejects.toThrow('Invalid email format');
    });

    it('should reject short password', async () => {
      const { authResolvers } = await import('../graphql/resolvers/auth');
      await expect(
        authResolvers.Mutation.signup(null, { email: 'test@example.com', password: 'short', displayName: 'Test' })
      ).rejects.toThrow('Password must be at least 8 characters');
    });
  });

  describe('login', () => {
    it('should reject non-existent user', async () => {
      const prisma = (await import('../config/database')).default;
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      const { authResolvers } = await import('../graphql/resolvers/auth');
      await expect(
        authResolvers.Mutation.login(null, { email: 'nonexistent@example.com', password: 'password123' })
      ).rejects.toThrow('Invalid email or password');
    });
  });
});
