import express from 'express'
import morgan  from 'morgan'
import helmet from 'helmet'
import cors from 'cors'
import dotenv from 'dotenv'
import swaggerUi from "swagger-ui-express"

import authRoutes from './routes/authRoutes'
import profileRoutes from './routes/profileRoutes'
import walletRoutes from './routes/walletRoutes'
import transactionRoutes from './routes/transactionRoutes'
import { errorMiddleware} from './utils/error'
import { swaggerSpec } from './config/swagger'

dotenv.config()

const app = express();

app.use(morgan('dev'));
app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/wallets', walletRoutes);
app.use('/api/transactions', transactionRoutes);
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(errorMiddleware);

export default app;
