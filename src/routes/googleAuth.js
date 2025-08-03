import express from 'express';
import passport from '../config/passport.js';

const router = express.Router();

// Google Login Route
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));


// Google Callback Route
router.get('/google/callback', passport.authenticate('google', { session: false }), (req, res) => {
    console.log('Google callback hit');
    console.log('User:', req.user);
    
    const { token, refreshToken, user } = req;

    res.redirect(`http://localhost:3000/dashboard?token=${token}&refreshToken=${refreshToken}`);

    // res.json({
    //     message: 'Google Login Successful',
    //     token: token,
    //     refreshToken: refreshToken,
    //     user: user
    // });
    
});

export default router;