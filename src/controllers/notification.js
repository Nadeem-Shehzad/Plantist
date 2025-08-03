import { Notification } from '../models/notification.js';


// Get all notifications for user
export const getUserNotifications = async (req, res) => {
   try {
      const userId = req.user._id;
      const notifications = await Notification.find({ user: userId }).sort({ createdAt: -1 });

      res.status(200).json({ success: true, notifications });
   } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
   }
};


// Mark single notification as read
export const markNotificationAsRead = async (req, res) => {
   try {
      const { id } = req.params;
      const userId = req.user._id;

      const notification = await Notification.findOne({ _id: id, user: userId });

      if (!notification) {
         return res.status(404).json({ success: false, message: 'Notification not found' });
      }

      notification.isRead = true;
      await notification.save();

      res.status(200).json({ success: true, message: 'Notification marked as read' });
   } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to mark as read' });
   }
};


// (Optional) Mark all as read
export const markAllNotificationsAsRead = async (req, res) => {
   try {
      const userId = req.user._id;
      await Notification.updateMany(
         { user: userId, isRead: false },
         { $set: { isRead: true } }
      );

      res.status(200).json({ success: true, message: 'All notifications marked as read' });
   } catch (error) {
      res.status(500).json({ success: false, message: 'Failed to mark all as read' });
   }
};