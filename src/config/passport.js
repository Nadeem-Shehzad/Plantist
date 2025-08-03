import dotenv from 'dotenv';
dotenv.config();

import passport from "passport";
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import jwt from 'jsonwebtoken';

import { User } from "../models/user.js";

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:5000/auth/google/callback",
}, async (accessToken, refreshToken, profile, done) => {
    try {

        let user = await User.findOne({ googleId: profile.id });

        if (user) {
            if (!user.googleId) {
                user.googleId = profile.id;
                await user.save();
            }
        } else {
            user = await User.create({
                googleId: profile.id,
                username: profile.displayName,
                email: profile.emails[0].value,
                image: profile.photos[0].value,
            });
        }

        const token = jwt.sign(
            { userId: user._id, email: user.email },
            process.env.TOKEN_SECRET,
            { expiresIn: '1d' }
        );

        const refreshToken = jwt.sign(
            { userId: user._id, email: user.email },
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: '7d' }
        );

        user.accessToken = token;
        user.refreshToken = refreshToken;
        await user.save();

        done(null, { token, refreshToken, user });

    } catch (error) {
        done(error, null);
    }
}));

export default passport;