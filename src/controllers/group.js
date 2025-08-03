import Group from "../models/group.js";
import { User } from "../models/user.js";
import asyncHandler from "express-async-handler";


export const createGroup = asyncHandler(async (req, res) => {
   
   const user = await User.findById(req.user._id);
   if (!user) {
      res.status(404);
      throw new Error('User not found!');
   }
   
   const { name, interest, whatsappLink } = req.body;
   console.log(req.body);
   
   const newGroup = await Group.create({
      name,
      interest,
      location:user.location,
      whatsappLink,
      createdBy: req.user._id,
   });
   
   console.log("****");
   user.joinedGroups.push(newGroup._id);
   await user.save();

   newGroup.members.push(req.user._id);
   await newGroup.save();

   res.status(201).json(newGroup);
});


export const joinGroup = asyncHandler(async (req, res) => {
   const user = await User.findById(req.user._id);
   if (!user) {
      res.status(404);
      throw new Error('User not found!');
   }

   const group = await Group.findById(req.params.groupId);
   if (!group) {
      res.status(404);
      throw new Error('Group not found')
   }

   if (group.members.includes(req.user._id)) {
      res.status(400);
      throw new Error('You are already a member of this group!');
   }

   group.members.push(req.user._id);
   await group.save();

   user.joinedGroups.push(group._id);
   await user.save();

   res.status(200).json({ message: "Successfully joined the group", group });
});


export const showGroups = asyncHandler(async (req, res) => {
   try {
      const groups = await Group.find({});
      res.status(200).json(groups);
   } catch (err) {
      res.status(500).json({ message: "Failed to fetch groups", error: err });
   }
});


//SEarch Groupd
export const searchGroup = asyncHandler(async (req, res) => {
   console.log(`Body >>> ${req.body.search}`);
   const searchKey = req.body.search;
   if (!searchKey) {
      return res.status(400).json({ success: false, message: "Search term is required" });
   }
   try {
      const data = await Group.find({
         '$or': [
            { 'name': { $regex: searchKey, $options: 'i' } }
         ]
      });
      if (data.length === 0) {
         return res.status(404).json({ success: false, message: "No group found" });
      }
      res.status(200).json({ success: true, data });
   } catch (error) {
      console.error("Error searching groups:", error);
      res.status(500).json({ success: false, message: "Server error" });
   }
});



export const getGroupsByUser = asyncHandler(async (req, res) => {
   const userId = req.user._id;
   const groups = await Group.find({ createdBy: userId });
   if (!groups || groups.length === 0) {
      return res.status(404).json({ message: "No groups found for this user." });
   }
   res.status(200).json(groups);
});





export const getUserJoinedGroups = asyncHandler(async (req, res) => {
   const userId = req.user._id;
   const user = await User.findById(userId).populate({
      path: "joinedGroups",
      select: "name interest", // optional: add more fields if needed
   });
   if (!user) {
      return res.status(404).json({ message: "User not found." });
   }
   if (!user.joinedGroups || user.joinedGroups.length === 0) {
      return res.status(404).json({ message: "No joined groups found for this user." });
   }
   res.status(200).json({
      joinedGroups: user.joinedGroups,
   });
});





export const getGroupByID = asyncHandler(async (req, res) => {

   const group = await Group.findById(req.params.groupId);

   if (!group) {
      res.status(404);
      throw new Error("Group not found!");
   }

   res.status(200).json(group);
});


export const filterGroupByInterest = asyncHandler(async (req, res) => {
   const { interest } = req.body;

   const validInterests = ["Flower", "Vegetable", "Fruit"];
   if (!validInterests.includes(interest)) {
      res.status(400);
      throw new Error('Invalid interest type');
   }

   const groups = await Group.find({ interest });

   if (groups.length === 0) {
      return res.status(404).json({ message: "No groups found for this interest" });
   }

   res.status(200).json({ success: true, count: groups.length, groups });
});


export const filterGroupByLocation = asyncHandler(async (req, res) => {
   const userId = req.user._id; // assuming tokenValidator middleware adds `req.user`
   const user = await User.findById(userId);
   console.log(user);
   if (!user || !user.location || !user.location.coordinates) {
      return res.status(400).json({ message: "User location not found." });
   }
   const [longitude, latitude] = user.location.coordinates;
   const radiusInKm = 10;
   const groups = await Group.find({
      location: {
         $nearSphere: {
            $geometry: {
               type: "Point",
               coordinates: [longitude, latitude],
            },
            $maxDistance: radiusInKm * 1000, // meters
         },
      },
   });
   res.status(200).json({ groups });
});



export const filterGroupByInterestAndLocation = asyncHandler(async (req, res) => {
   const { interest, longitude, latitude, radiusInKm } = req.body;

   if (!interest || !longitude || !latitude || !radiusInKm) {
      return res.status(400).json({
         message: "Please provide interest, longitude, latitude, and radiusInKm.",
      });
   }

   const groups = await Group.find({
      interest,
      location: {
         $nearSphere: {
            $geometry: {
               type: "Point",
               coordinates: [parseFloat(longitude), parseFloat(latitude)],
            },
            $maxDistance: parseFloat(radiusInKm) * 1000, // convert km to meters
         },
      },
   });

   res.status(200).json({ groups });
});


export const leaveGroup = asyncHandler(async (req, res) => {
   const groupId = req.params.groupId;
   const userId = req.user._id;

   const group = await Group.findById(groupId);
   if (!group) {
      res.status(404);
      throw new Error('Group not found');
   }

   if (!group.members.includes(userId)) {
      res.status(400);
      throw new Error('You are not a member of this group');
   }

   group.members = group.members.filter(member => member.toString() !== userId.toString());
   await group.save();

   return res.status(200).json({ message: "Successfully left the group" });
});


export const deleteGroup = asyncHandler(async (req, res) => {
   const groupId = req.params.groupId;
   const userId = req.user._id;

   const group = await Group.findById(groupId);
   if (!group) {
      return res.status(404).json({ message: "Group not found" });
   }

   if (group.createdBy.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Only the group creator can delete this group" });
   }

   // 1. Remove group reference from all users who joined it
   await User.updateMany(
      { joinedGroups: group._id },
      { $pull: { joinedGroups: group._id } }
   );

   await group.deleteOne();

   return res.status(200).json({ message: "Group deleted successfully and user records updated." });
});