import jwt from 'jsonwebtoken'
import { Request, Response, NextFunction } from 'express'

export const protect = (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  try {

    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token missing' })
    }

    const token = authHeader.split(' ')[1]

    const decoded = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET as string
    ) as { userId: string }

    req.user = decoded

    next()

  } catch (error) {

    console.log("JWT VERIFY ERROR:", error)

    return res.status(401).json({
      message: 'Invalid token'
    })

  }

}