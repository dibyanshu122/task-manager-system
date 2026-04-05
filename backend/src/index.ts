import 'dotenv/config';// Sabse pehli line honi chahiye

import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

// Auth Routes
app.use('/auth', authRoutes);

app.use('/api/tasks', taskRoutes)

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});