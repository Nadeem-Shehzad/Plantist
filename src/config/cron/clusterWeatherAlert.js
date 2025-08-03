import cron from 'node-cron';
import nodemailer from 'nodemailer';
import { User } from '../../models/user.js';
import { fetchWeatherForLocation } from '../../utils/weatherAlert.js';
import { clusterUsersByLocation } from '../../utils/clusterWeatherAlert.js';
import { Notification } from '../../models/notification.js';


const transporter = nodemailer.createTransport({
   service: 'gmail',
   auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASSWORD
   }
});

// Run every day at 7AM Pakistan Time (2AM UTC)
cron.schedule('*/2 * * * *', async () => {
   console.log("Running Clustered Weather Alert");

   const users = await User.find({ "location.coordinates": { $exists: true } });

   const clusters = clusterUsersByLocation(users, 40);

   for (const cluster of clusters) {
      if (cluster.length === 0) continue;

      const sampleUser = cluster[0];
      const [lng, lat] = sampleUser.location.coordinates;

      const alerts = await fetchWeatherForLocation(lat, lng);

      if (alerts.length > 0) {
         const message = `Today's Weather Alerts from area cluster:\n\n${alerts.join("\n")}\n\nStay safe and happy gardening!`;

         for (const user of cluster) {

            // Save notification
            await Notification.create({
               user: user._id,
               title: `Weather Alert`,
               message: message,
               type: 'weather'
            });

            await transporter.sendMail({
               to: user.email,
               subject: "Local Weather Alert",
               text: `Hi ${user.username || "Gardener"},\n\n${message}`
            });
         }
      }
   }
});