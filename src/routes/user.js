import express from 'express';
import fileUpload from 'express-fileupload';

import {
    singUp,
    singIn,
    singOut,
    currentUser,
    allUsers,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    refreshToken,

    getPrefrences,
    addPrefrences,
    removePrefrences,
    updatePrefrences
} from '../controllers/user.js';

import {
    registration_Validation,
    login_Validation,
    updateInfo_Validation,
    password_Validation
} from '../middlewares/dataValidator.js';

import {
    createGroup,
    joinGroup,
    showGroups,
    searchGroup,
    getGroupByID,
    getGroupsByUser,
    getUserJoinedGroups,
    filterGroupByInterest,
    filterGroupByLocation,
    filterGroupByInterestAndLocation,
    leaveGroup,
    deleteGroup
} from '../controllers/group.js';

import { addReminder, getReminders, updateReminder, deleteReminder } from '../controllers/reminder.js';

import { tokenValidator } from '../middlewares/tokenValidator.js';
import { isAdmin, isRegularUser } from '../middlewares/auths.js';


const router = express.Router();


// user-auth
router.route('/sign-up').post(fileUpload({ useTempFiles: true }), registration_Validation, singUp);
router.route('/sign-in').post(login_Validation, singIn);
router.route('/sign-out').post(tokenValidator, singOut);
router.route('/current-user').get(tokenValidator, currentUser);
router.route('/update-profile').put(fileUpload({ useTempFiles: true }),tokenValidator, updateInfo_Validation, updateProfile);
router.route('/update-password').post(tokenValidator, password_Validation, changePassword);
router.route('/reset-password').put(resetPassword);
router.route('/forgot-password').put(forgotPassword);
router.route('/refresh-token').post(refreshToken);

router.route('/users').get(tokenValidator, isAdmin, allUsers);


// manage preferences
router.route('/add-preferences').post(tokenValidator, addPrefrences);
router.route('/get-preferences').get(tokenValidator, getPrefrences);
router.route('/update-preferences').put(tokenValidator, updatePrefrences);
router.route('/remove-preferences').delete(tokenValidator, removePrefrences);


// groups 
router.route('/create-group').post(tokenValidator, createGroup);
router.route('/join-group/:groupId').post(tokenValidator, joinGroup);
router.route('/show-groups').get(showGroups);
router.route('/search-group').post(searchGroup);
router.route('/get-my-groups').get(tokenValidator, getGroupsByUser);
router.route('/get-joined-groups').get(tokenValidator, getUserJoinedGroups);
router.route('/get-group/:groupId').get(tokenValidator, getGroupByID);
router.route('/group-by-interest').post(tokenValidator, filterGroupByInterest);
router.route('/group-by-location').post(tokenValidator, filterGroupByLocation);
router.route('/group-by-interest-location').get(tokenValidator, filterGroupByInterestAndLocation);
router.route('/leave-group/:groupId').post(tokenValidator, leaveGroup);
router.route('/delete-group/:groupId').delete(tokenValidator, deleteGroup);


// reminders
router.route('/add-reminder').post(tokenValidator, isRegularUser, addReminder);
router.route('/get-reminders').get(tokenValidator, getReminders);
router.route('/reminder/:reminderId').put(tokenValidator, isRegularUser, updateReminder);
router.route('/reminder/:reminderId').delete(tokenValidator, isRegularUser, deleteReminder);


export default router;