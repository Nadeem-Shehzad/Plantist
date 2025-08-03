import cron from 'node-cron';
import nodemailer from 'nodemailer';
import { User } from '../../models/user.js';
import { Notification } from '../../models/notification.js';


// Email transporter setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASSWORD
  }
});


// Run every 1 minutes
cron.schedule('*/1 * * * *', async () => {

  const now = new Date();

  const users = await User.find({
    reminders: {
      $elemMatch: {
        alertDateTime: { $lte: now },
        isSent: false
      }
    }
  });

  for (const user of users) {
    for (const reminder of user.reminders) {
      if (reminder.alertDateTime <= now && !reminder.isSent) {

        await Notification.create({
          user: user._id,
          title: `Reminder: ${reminder.task}`,
          message: `Time to ${reminder.task.toLowerCase()} your plant "${reminder.plantName}".`,
          type: 'reminder'
        });

        // Send email
        transporter.sendMail({
          to: user.email,
          subject: `🌱 Gardening Reminder: ${reminder.task}`,
          text: `Hi ${user.username || 'Gardener'},\n\nJust a quick reminder to ${reminder.task.toLowerCase()} your plant "${reminder.plantName}".\n\nHappy Gardening!`
        });

        reminder.isSent = true;
      }
    }
    await user.save();
  }
});