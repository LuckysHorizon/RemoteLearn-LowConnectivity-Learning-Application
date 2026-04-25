import { prisma } from '../../lib/prisma.js';
import jwt from 'jsonwebtoken';
import twilio from 'twilio';
import type { Role } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'vidyapath-dev-secret-key';
const JWT_EXPIRES_IN = '1h';
const REFRESH_EXPIRES_IN = '30d';

// ── Twilio Setup ─────────────────────────────────────────────────
const TWILIO_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_FROM = process.env.TWILIO_PHONE_NUMBER;

const twilioClient = TWILIO_SID && TWILIO_TOKEN
  ? twilio(TWILIO_SID, TWILIO_TOKEN)
  : null;

// ── In-memory OTP store (5 min expiry) ───────────────────────────
const otpStore = new Map<string, { otp: string; expiresAt: Date }>();

export class AuthService {
  static generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  static async sendOtp(phone: string) {
    const otp = this.generateOtp();
    otpStore.set(phone, {
      otp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 min
    });

    if (twilioClient && TWILIO_FROM) {
      // ✅ Production: send real SMS via Twilio
      try {
        await twilioClient.messages.create({
          body: `Your Vidyapath OTP is: ${otp}. Valid for 5 minutes. Do not share this with anyone.`,
          from: TWILIO_FROM,
          to: phone,
        });
        console.log(`📱 SMS OTP sent to ${phone}`);
      } catch (twilioErr: unknown) {
        // Log the error but don't crash — OTP is still stored in memory.
        // In production ensure Render env vars TWILIO_ACCOUNT_SID / AUTH_TOKEN are correct.
        console.error(`⚠️ Twilio SMS failed for ${phone}:`, (twilioErr as Error).message);
        // Dev safety: print OTP to logs so it's still usable
        console.log(`📱 [FALLBACK] OTP for ${phone}: ${otp}`);
      }
    } else {
      // 🛠️ Development fallback: log to console
      console.log(`📱 [DEV] OTP for ${phone}: ${otp}`);
    }

    return { sent: true };
  }

  static verifyOtp(phone: string, otp: string): boolean {
    const stored = otpStore.get(phone);
    if (!stored) return false;
    if (new Date() > stored.expiresAt) {
      otpStore.delete(phone);
      return false;
    }
    if (stored.otp !== otp) return false;
    otpStore.delete(phone);
    return true;
  }

  static async register(data: {
    phone: string;
    firstName: string;
    lastName: string;
    role: Role;
    grade?: string;
    preferredLanguage: string;
  }) {
    const existing = await prisma.user.findUnique({ where: { phone: data.phone } });
    if (existing) {
      throw new Error('PHONE_EXISTS');
    }

    const user = await prisma.user.create({ data });
    await this.sendOtp(data.phone);
    return { userId: user.id, phone: user.phone };
  }

  static async verifyAndLogin(phone: string, otp: string) {
    // Dev mode: accept "000000" as universal OTP
    const isValid = process.env.NODE_ENV === 'development' && otp === '000000'
      ? true
      : this.verifyOtp(phone, otp);

    if (!isValid) {
      throw new Error('INVALID_OTP');
    }

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) throw new Error('USER_NOT_FOUND');

    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      user: {
        id: user.id,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        grade: user.grade,
        preferredLanguage: user.preferredLanguage,
      },
      accessToken,
      refreshToken,
    };
  }

  static generateAccessToken(user: { id: string; role: Role; grade?: string | null; preferredLanguage: string }) {
    return jwt.sign(
      {
        sub: user.id,
        role: user.role,
        grade: user.grade,
        lang: user.preferredLanguage,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
  }

  static generateRefreshToken(user: { id: string }) {
    return jwt.sign(
      { sub: user.id, type: 'refresh' },
      JWT_SECRET,
      { expiresIn: REFRESH_EXPIRES_IN }
    );
  }

  static async refreshAccessToken(refreshToken: string) {
    try {
      const payload = jwt.verify(refreshToken, JWT_SECRET) as { sub: string; type: string };
      if (payload.type !== 'refresh') throw new Error('INVALID_TOKEN_TYPE');

      const user = await prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user) throw new Error('USER_NOT_FOUND');

      const accessToken = this.generateAccessToken(user);
      const newRefreshToken = this.generateRefreshToken(user);

      return { accessToken, refreshToken: newRefreshToken };
    } catch {
      throw new Error('INVALID_REFRESH_TOKEN');
    }
  }

  static async getProfile(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('USER_NOT_FOUND');

    return {
      id: user.id,
      phone: user.phone,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      grade: user.grade,
      preferredLanguage: user.preferredLanguage,
      aiLanguage: user.aiLanguage,
      isActive: user.isActive,
    };
  }
}
