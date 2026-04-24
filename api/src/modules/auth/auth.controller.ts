import type { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service.js';
import { sendSuccess, sendError } from '../../lib/response.js';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.register(req.body);
      sendSuccess(res, result, 201);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'PHONE_EXISTS') {
        sendError(res, 'PHONE_EXISTS', 'An account with this phone number already exists', 409, 'phone');
      } else {
        next(err);
      }
    }
  }

  static async verifyOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { phone, otp } = req.body;
      const result = await AuthService.verifyAndLogin(phone, otp);

      // Set refresh token as HttpOnly cookie
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });

      sendSuccess(res, {
        user: result.user,
        accessToken: result.accessToken,
      });
    } catch (err: unknown) {
      if (err instanceof Error) {
        if (err.message === 'INVALID_OTP') {
          sendError(res, 'INVALID_OTP', 'The OTP is invalid or expired', 401, 'otp');
        } else if (err.message === 'USER_NOT_FOUND') {
          sendError(res, 'USER_NOT_FOUND', 'No account found with this phone number', 404, 'phone');
        } else {
          next(err);
        }
      } else {
        next(err);
      }
    }
  }

  static async sendOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { phone } = req.body;
      const result = await AuthService.sendOtp(phone);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies?.refreshToken;
      if (!refreshToken) {
        sendError(res, 'NO_REFRESH_TOKEN', 'No refresh token provided', 401);
        return;
      }

      const result = await AuthService.refreshAccessToken(refreshToken);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      sendSuccess(res, { accessToken: result.accessToken });
    } catch {
      sendError(res, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired', 401);
    }
  }

  static async me(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
        return;
      }
      const profile = await AuthService.getProfile(req.user.sub);
      sendSuccess(res, profile);
    } catch (err) {
      next(err);
    }
  }

  static logout(_req: Request, res: Response) {
    res.clearCookie('refreshToken');
    sendSuccess(res, { loggedOut: true });
  }
}
