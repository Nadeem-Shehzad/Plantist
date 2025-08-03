import { validationResult } from "express-validator";
import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import randomString from "randomstring";
import nodemailer from "nodemailer";
import cloudinary from 'cloudinary';

import { User } from "../models/user.js";
import { errorMsg } from "../utils/utils.js";

//setup cloudinary to store images in cloudinary
cloudinary.config({
   cloud_name: process.env.CLOUDINARY_NAME,
   api_key: process.env.CLOUDINARY_KEY,
   api_secret: process.env.CLOUDINARY_SECRET
});


export const singUp = asyncHandler(async (req, res) => {
   
   const errors = validationResult(req);
   if (!errors.isEmpty()) {
      res.status(400);
      throw new Error(errorMsg(errors));
   }
   
   console.log("**********");
   const { username, email, password, role } = req.body;
   const location = JSON.parse(req.body.location);

   const userAvailable = await User.findUser(email);
   if (userAvailable) {
      res.status(400);
      throw new Error("User Already Exists!");
   }

   let imageUploadResult = {
      public_id: '',
      url: ''
   };

   if (req.files && req.files.image) {
      // Upload image to Cloudinary
      const result = await cloudinary.uploader.upload(req.files.image.tempFilePath, {
         public_id: `${Date.now()}`,
         resource_type: "auto",
         folder: "images"
      });

      // Check image uploaded successfully
      if (result && result.secure_url) {
         imageUploadResult = {
            public_id: result.public_id,
            url: result.secure_url
         };
      }
   }

   const hashPassword = await User.hashedPassword(password);

   const user = await User.create({
      username,
      email,
      password: hashPassword,
      image: imageUploadResult,
      role,
      location
   });

   res.status(201).json(user);
});


export const singIn = asyncHandler(async (req, res) => {
   const errors = validationResult(req);
   if (!errors.isEmpty()) {
      res.status(400);
      throw new Error(errorMsg(errors));
   }

   const { email, password } = req.body;

   const user = await User.findUser(email);
   if (!user) {
      res.status(400);
      throw new Error("User not Available!");
   }

   const passwordMatched = await user.isPasswordMatched(password);

   if (user && passwordMatched) {
      const accessToken = jwt.sign(
         {
            user: {
               name: user.name,
               email: user.email,
               role: user.role,
               _id: user.id,
            },
         },
         process.env.TOKEN_SECRET,
         { expiresIn: "1h" }
      );

      const refreshToken = jwt.sign(
         {
            user: {
               name: user.name,
               email: user.email,
               role: user.role,
               _id: user.id,
            },
         },
         process.env.REFRESH_TOKEN_SECRET,
         { expiresIn: "7d" }
      );

      await User.findByIdAndUpdate(
         user.id,
         { $set: { accessToken: accessToken, refreshToken: refreshToken } },
         { new: true }
      );

      res.status(201).json({
         success: true,
         message: "User Signed In Successfully",
         accessToken,
         refreshToken,
         user: { id: user.id, name: user.username, email: user.email },
      });
   } else {
      res.status(401);
      throw new Error("email or password is not valid!");
   }
});


export const singOut = asyncHandler(async (req, res) => {
   await User.findByIdAndUpdate(
      req.user._id,
      { $set: { accessToken: "", refreshToken: "" } },
      { new: true }
   );

   res
      .status(200)
      .json({ success: true, message: "User logged out successfully!" });
});


export const currentUser = asyncHandler(async (req, res) => {
   const user = await User.find({ email: req.user.email }).select(
      "username email role image address city preferences"
   );
   if (!user) {
      res.status(404);
      throw new Error(`User Data not found!`);
   }

   res.status(200).json(user);
});


export const allUsers = asyncHandler(async (req, res) => {
   const users = await User.find().select('-password -accessToken -refreshToken');
   res.status(200).json({ success: true, data: users });
});


export const updateProfile = asyncHandler(async (req, res) => {
   const errors = validationResult(req);
   if (!errors.isEmpty()) {
      res.status(400);
      throw new Error(errorMsg(errors));
   }

   const id = req.user._id;
   console.log("ID:", id);
   
   const user = await User.findById(id);
   if (!user) {
      res.status(404);
      throw new Error('User not Found!');
   }

   const dataToUpdate = req.body;

   if (req.files && req.files.image) {

      const file = req.files.image;
      const imageResult = await cloudinary.uploader.upload(file.tempFilePath, {
         public_id: `${Date.now()}`,
         resource_type: "auto",
         folder: "images"
      });

      const imageObject = {
         image: {
            public_id: imageResult.public_id,
            url: imageResult.secure_url
         }
      }
      Object.assign(dataToUpdate, imageObject);

      // delete old image if exists
      const imageId = user.image.public_id;

      await cloudinary.uploader.destroy(
         imageId,
         { resource_type: "auto", invalidate: true }
      );
   }

   const updatedData = await User.findByIdAndUpdate(id, dataToUpdate, {
      new: true,
   });

   res.status(200).json(updatedData);
});


export const changePassword = asyncHandler(async (req, res) => {
   const userId = req.user._id;
   const { oldPassword, newPassword } = req.body;
   console.log(newPassword);

   const user = await User.findById(userId);
   if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
   }

   const isMatch = await user.isPasswordMatched(oldPassword);
   if (!isMatch) {
      return res
         .status(400)
         .json({ success: false, message: "Incorrect old password" });
   }

   user.password = await User.hashedPassword(newPassword);
   //   console.log("***************************");

   const updatedUser = await user.save();
   console.log("Updated User:", updatedUser);

   res
      .status(200)
      .json({ success: true, message: "Password changed successfully!" });
});


export const refreshToken = asyncHandler(async (req, res) => {
   const { refreshToken } = req.body;

   if (!refreshToken) {
      return res.status(403).json({ message: "Refresh token is required!" });
   }

   try {
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

      const user = await User.findById(decoded.id);
      if (!user || user.refreshToken !== refreshToken) {
         return res.status(403).json({ message: "Invalid refresh token!" });
      }

      const newAccessToken = jwt.sign(
         { user: { id: user.id, name: user.name, email: user.email } },
         process.env.TOKEN_SECRET,
         { expiresIn: "30m" }

      );

      res.status(200).json({ accessToken: newAccessToken });
   } catch (error) {
      res.status(403).json({ message: "Invalid or Expired Refresh Token!" });
   }
});




export const forgotPassword = asyncHandler(async (req, res) => {
   const { email } = req.body;
   
   const userData = await User.findUser(email);
   if (!userData) {
      res.status(404);
      throw new Error("This email does not exists!");
   }

   const rString = randomString.generate();

   const data = await User.updateOne(
      { email: email },
      { $set: { accessToken: rString } }
   );
   sendResetPasswordMail(userData.username, userData.email, rString);
   res
      .status(200)
      .json({
         success: true,
         msg: "Please check your mail inbox. and reset your password",
      });
});


// mail send functionality
const sendResetPasswordMail = async (name, email, token) => {
   try {
      const transporter = nodemailer.createTransport({
         host: process.env.MAIL_HOST,
         port: process.env.HOST_PORT,
         secure: false,
         requireTLS: true,
         auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASSWORD,
         },
      });

      const mailOptions = {
         from: process.env.MAIL_USER,
         to: email,
         subject: "Password Reset",
         html:
            "<p> Hi " +
            name +
            ', copy link <a href="http://localhost:3000/reset-password?token=' +
            token +
            '"> and reset your password',
      };

      transporter.sendMail(mailOptions, function (error, info) {
         if (error) {
            console.log(error);
         } else {
            //console.log('Mail has been sent:- ', info.response);
         }
      });
   } catch (error) {
      res.status(400).send({ success: false, msg: error.message });
   }
};

export const resetPassword = asyncHandler(async (req, res) => {
   const token = req.body.token;
   const tokenData = await User.findOne({ accessToken: token });

   if (tokenData) {
      const newPassword = req.body.password;
      const newPasswordHashed = await User.hashedPassword(newPassword);
      const userData = await User.findByIdAndUpdate(
         tokenData.id,
         {
            $set: {
               password: newPasswordHashed,
               accessToken: "",
               refreshToken: "",
            },
         },
         { new: true }
      );

      res
         .status(200)
         .json({
            success: true,
            message: "Your Password has been reset",
            data: userData,
         });
   } else {
      res
         .status(400)
         .json({ success: true, message: "The link has been expired!" });
   }
});


// manage prefrences
export const addPrefrences = asyncHandler(async (req, res) => {
   const { plantName } = req.body;

   try {
      const user = await User.findByIdAndUpdate(
         req.user._id,
         { $addToSet: { "preferences.favoritePlants": plantName } },
         { new: true }
      );

      if (!user) {
         return res.status(404).json({ message: "User not found!" });
      }

      res
         .status(201)
         .json({
            message: "Plant added successfully!",
            favoritePlants: user.preferences.favoritePlants,
         });
   } catch (error) {
      res.status(500).json({ message: "Internal Server Error", error });
   }
});


export const getPrefrences = asyncHandler(async (req, res) => {
   try {
      const user = await User.findById(req.user._id);
      if (!user) {
         return res.status(404).json({ message: "User not found!" });
      }

      res.status(200).json({ favoritePlants: user.preferences.favoritePlants });
   } catch (error) {
      res.status(500).json({ message: "Internal Server Error", error });
   }
});

export const removePrefrences = asyncHandler(async (req, res) => {
   const { plantName } = req.body;

   try {
      const user = await User.findByIdAndUpdate(
         req.user._id,
         { $pull: { "preferences.favoritePlants": plantName } },
         { new: true }
      );

      if (!user) {

         return res.status(404).json({ message: "User not found!" });
      }

      res
         .status(200)
         .json({
            message: "Plant removed successfully!",
            favoritePlants: user.preferences.favoritePlants,
         });
   } catch (error) {
      res.status(500).json({ message: "Internal Server Error", error });
   }
});


export const updatePrefrences = asyncHandler(async (req, res) => {
   const { favoritePlants } = req.body;

   try {
      const user = await User.findByIdAndUpdate(
         req.user._id,
         { "preferences.favoritePlants": favoritePlants },
         { new: true }
      );

      if (!user) {
         return res.status(404).json({ message: "User not found!" });
      }

      res
         .status(200)
         .json({
            message: "Preferences updated!",
            favoritePlants: user.preferences.favoritePlants,
         });
   } catch (error) {
      res.status(500).json({ message: "Internal Server Error", error });
   }
});