import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import postRoutes from './routes/posts.js';
import authRoutes from './routes/auth.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));


app.get('/', (req, res) => 
    res.send('Running!')
);

// Auth middleware to decode JWT and attach req.user if present
function authMiddleware(req, _res, next) {
    const auth = req.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
        const token = auth.slice(7);
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
            req.user = { id: decoded.sub };
        } catch {
            // ignore invalid tokens; endpoints will enforce where required
        }
    }
    next();
}

app.use(authMiddleware);

// Minimal login route: accepts { authorId } and returns a JWT
// Auth routes (register/login)
app.use('/api/auth', authRoutes);

app.use("/api/posts", postRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
    console.log(`Server is running on port ${PORT}`)
);