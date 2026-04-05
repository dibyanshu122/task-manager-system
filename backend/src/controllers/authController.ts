import pkg from '@prisma/client';

import jwt from "jsonwebtoken"



import bcrypt from 'bcrypt';
import { generateTokens } from '../utils/token.js';
import prisma from '../lib/prisma.js';
// Simple initialization - Ye sabse stable hai
export const register = async (req: any, res: any) => {
  try {
    const { email, password } = req.body;
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword },
    });

    return res.status(201).json({ message: 'User registered successfully', userId: user.id });
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ error: 'Registration failed' });
  }
};

export const login = async (req: any, res: any) => {

  try {

    const { email, password } = req.body

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid credentials"
      })
    }

    const tokens = generateTokens(user.id)

    await prisma.user.update({
      where: { id: user.id },
      data: {
        refreshToken: tokens.refreshToken
      }
    })

    res.json(tokens)

  } catch (error) {

    console.error(error)

    res.status(500).json({
      message: "Login failed"
    })

  }

}

export const refreshToken = async (req: any, res: any) => {

  try {

    const { refreshToken } = req.body

    if (!refreshToken) {

      return res.status(401).json({
        message: "Refresh token required"
      })

    }

    const decoded: any = jwt.verify(

      refreshToken,

      process.env.REFRESH_TOKEN_SECRET!

    )

    const user = await prisma.user.findUnique({

      where: { id: decoded.userId }

    })

    if (!user || user.refreshToken !== refreshToken) {

      return res.status(403).json({
        message: "Invalid refresh token"
      })

    }

    const newAccessToken = jwt.sign(

      { userId: user.id },

      process.env.ACCESS_TOKEN_SECRET!,

      { expiresIn: "15m" }

    )

    res.json({

      accessToken: newAccessToken

    })

  } catch (error) {

    res.status(403).json({

      message: "Token refresh failed"

    })

  }

}
export const logout = async (req: any, res: any) => {

  try {

    const { refreshToken } = req.body

    if (!refreshToken) {

      return res.status(400).json({
        message: "Refresh token required"
      })

    }

    const user = await prisma.user.findFirst({
      where: { refreshToken }
    })

    if (!user) {

      return res.status(404).json({
        message: "User not found"
      })

    }

    await prisma.user.update({

      where: { id: user.id },

      data: {
        refreshToken: null
      }

    })

    res.json({
      message: "Logged out successfully"
    })

  } catch (error) {

    res.status(500).json({
      message: "Logout failed"
    })

  }

}