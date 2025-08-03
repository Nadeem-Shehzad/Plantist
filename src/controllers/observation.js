import asyncHandler from "express-async-handler";
import cloudinary from 'cloudinary';
import { Observation } from "../models/observation.js";


//setup cloudinary to store images in cloudinary
cloudinary.config({
   cloud_name: process.env.CLOUDINARY_NAME,
   api_key: process.env.CLOUDINARY_KEY,
   api_secret: process.env.CLOUDINARY_SECRET
});


export const addObservation = asyncHandler(async (req, res) => {

   const {
      plantId,
      healthStatus,
      growthStage,
      height,
      leafColor,
      bloomingStatus,
      pestInfestation,
      diseaseDetected,
      sunlightExposure,
      notes
   } = req.body;

   if (!plantId || !healthStatus || !growthStage || !notes) {
      res.status(400);
      throw new Error("plantId, healthStatus, growthStage, and notes are required!");
   }

   let imageUploadResult = '';
   if (req.files && req.files.image) {
      //upload image to cloudinary server
      const result = await cloudinary.uploader.upload(req.files.image.tempFilePath, {
         public_id: `${Date.now()}`,
         resource_type: "auto",
         folder: "images"
      });

      // check image is uploaded successfully or not
      if (result && result.secure_url) {
         imageUploadResult = result.secure_url;
      }
   }

   const observation = await Observation.create({
      plantId,
      userId: req.user._id,
      imageUrl: imageUploadResult,
      healthStatus,
      growthStage,
      height,
      leafColor,
      bloomingStatus,
      pestInfestation,
      diseaseDetected,
      sunlightExposure,
      notes
   });

   res.status(201).json({
      success: true,
      message: "Plant Observation recorded successfully!",
      data: observation
   });
});


export const getObservationsByPlant = asyncHandler(async (req, res) => {
   const plantId = req.params._id;

   const observations = await Observation.find({ plantId }).sort({ recordedAt: -1 });

   if (!observations.length) {
      res.status(404);
      throw new Error("No observations found for this plant.");
   }

   res.status(200).json({
      success: true,
      data: observations
   });
});


export const getObservationsByUser = asyncHandler(async (req, res) => {
   const { userId } = req.params;
   console.log(userId);
   const observations = await Observation.find({ userId });

   if (!observations.length) {
      return res.status(404).json({ message: 'No observations found for this user.' });
   }

   res.status(200).json({ success: true, data: observations });
});


export const getLatestObservation = asyncHandler(async (req, res) => {
   const { plantId } = req.params;

   const latestObservation = await Observation.findOne({ plantId }).sort({ recordedAt: -1 });

   if (!latestObservation) {
      res.status(404);
      throw new Error("No observations found for this plant.");
   }

   res.status(200).json({
      success: true,
      data: latestObservation
   });
});


export const getAllObservations = asyncHandler(async (req, res) => {
   const observations = await Observation.find({})
      .populate('userId', 'username email')
      .populate('plantId', 'name');

   res.status(200).json({
      success: true,
      data: observations,
   });
});


export const deleteObservation = asyncHandler(async (req, res) => {
   const { _id } = req.params;

   const observation = await Observation.findById(_id);
   if (!observation) {
      res.status(404);
      throw new Error("Observation not found!");
   }
   
   if (observation.userId.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Access Denied.');
   }

   await observation.deleteOne();

   res.status(200).json({
      success: true,
      message: "Observation deleted successfully!"
   });
});