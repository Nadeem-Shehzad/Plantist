import express from 'express';

import {
   getUserNotifications,
   markNotificationAsRead,
   markAllNotificationsAsRead
} from '../controllers/notification.js';

import { tokenValidator } from '../middlewares/tokenValidator.js';

const router = express.Router();

router.route('/').get(tokenValidator, getUserNotifications);
router.route('/:id/read').post(tokenValidator, markNotificationAsRead);
router.route('/mark-all-read').post(tokenValidator, markAllNotificationsAsRead);

export default router;