import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { initializeSocket } from './socket';
import authRoutes from './routes/auth';
import assessmentRoutes from './routes/assessments';
import doctorRoutes from './routes/doctors';
import appointmentRoutes from './routes/appointments';
import hospitalRoutes from './routes/hospital';
import staffRoutes from './routes/staff';
import chatRoutes from './routes/chat';
import dashboardRoutes from './routes/dashboard';

const app = express();
const httpServer = createServer(app);

initializeSocket(httpServer);

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors(config.cors));
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: { success: false, error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, error: 'AI assessment limit reached. Please try again later.' },
});

app.get('/health', (_, res) => {
  res.json({ success: true, message: 'VitalBytes API is running', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/assessments', aiLimiter, assessmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((_, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

httpServer.listen(config.port, () => {
  console.log(`🚀 VitalBytes API running on port ${config.port} (${config.nodeEnv})`);
  console.log(`📡 Socket.io server initialized`);
});

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  httpServer.close(() => {
    process.exit(0);
  });
});