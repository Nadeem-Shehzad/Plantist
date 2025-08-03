import cron from 'node-cron';
import nodemailer from 'nodemailer';
import { User } from '../../models/user.js';
import { fetchWeatherForLocation } from '../../utils/weatherAlert.js';
import { Notification } from '../../models/notification.js';


const transporter = nodemailer.createTransport({
   service: 'gmail',
   auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASSWORD
   }
});

// Run once every day at 7 AM Pakistan Time (2 AM UTC)
cron.schedule('0 */4 * * *', async () => {
   console.log("🌤️ Running Weather Alert Cron");

   const users = await User.find({ "location.coordinates": { $exists: true } });

   for (const user of users) {
      const [lng, lat] = user.location.coordinates;

      const alerts = await fetchWeatherForLocation(lat, lng);

      if (alerts.length > 0) {
         const weatherMessage = `Hello ${user.username || 'Gardener'},\n\nToday's Weather Alerts:\n\n${alerts.join("\n")}\n\nStay safe and keep your garden healthy!`;

         // Save notification
         await Notification.create({
            user: user._id,
            title: `Weather Alert`,
            message: weatherMessage,
            type: 'weather'
         });

         transporter.sendMail({
            to: user.email,
            subject: "Today's Weather & Gardening Tips",
            text: weatherMessage
         });
      }
   }
});