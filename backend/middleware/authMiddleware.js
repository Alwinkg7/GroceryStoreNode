import jwt from 'jsonwebtoken'
import User from '../models/User.js' // your user model

export const protect = async (req, res, next) => {
  let token = req.headers.authorization?.split(' ')[1] // Bearer <token>
  if (!token) return res.status(401).json({ message: 'Unauthorized: No token' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id)
    if (!user) return res.status(401).json({ message: 'Unauthorized: User not found' })

    req.user = { id: user._id.toString(), name: user.name, email: user.email }
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized: Invalid token' })
  }
}
