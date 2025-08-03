import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';

import passport from './config/passport.js';
import { customErrorHandler } from './middlewares/errorHandler.js';
import { connectDB } from './config/dbConnection.js';
import authRoutes from './routes/googleAuth.js';
import userRoute from './routes/user.js';
import plantRouter from './routes/plant.js';
import notificationRouter from './routes/notification.js';
import partnershipRoutes from './routes/partnership.js';

import './config/cron/reminderAlert.js';
import './config/cron/weatherAlert.js';
import './config/cron/clusterWeatherAlert.js';

connectDB();
const PORT = process.env.PORT || 4000;

const app = express();


app.use(express.json());
app.use(cors());

app.use(passport.initialize());

// Routes
app.use('/auth', authRoutes);
app.use('/api/user', userRoute);
app.use('/api/plant', plantRouter);
app.use('/api/notification', notificationRouter);
app.use('/api/partnership', partnershipRoutes);

app.use(customErrorHandler);

app.listen(PORT, () => {
    console.log(`Backend-Server Running on PORT ---> ${PORT}`);
});