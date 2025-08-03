import { User } from '../models/user.js';
import asyncHandler from "express-async-handler";


export const addReminder = asyncHandler(async (req, res) => {
    const { task, plantName, alertDateTime } = req.body;
    const userId = req.user._id;
    const user = await User.findById(userId);
    if (!user) {
        res.status(404);
        throw new Error('User not found!');
    }
    user.reminders.push({ task, plantName, alertDateTime });
    await user.save().catch((error) => {
        console.error("Error saving reminder:", error);
        throw new Error("Failed to save reminder");
    });
    res.status(201).json({ message: "Reminder added successfully" });
});


export const getReminders = asyncHandler(async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('reminders');
        res.status(200).json(user.reminders);
    } catch (error) {
        res.status(500).json({ message: "Error fetching reminders", error });
    }
});


// Update Reminder
export const updateReminder = asyncHandler(async (req, res) => {
    const { reminderId } = req.params; 
    const { task, plantName, alertDateTime, repeat } = req.body; 

    const user = await User.findById(req.user._id);
    if (!user) {
        res.status(404);
        throw new Error('User not found!');
    }

    // Find reminder by ID in the user's reminders array and update it
    const reminder = user.reminders.id(reminderId);
    if (!reminder) {
        res.status(404);
        throw new Error('Reminder not found!');
    }

    // Update fields
    reminder.task = task || reminder.task;
    reminder.plantName = plantName || reminder.plantName;
    reminder.alertDateTime = alertDateTime || reminder.alertDateTime;
    reminder.repeat = repeat || reminder.repeat;

    await user.save();

    res.status(200).json({ message: "Reminder updated successfully", reminder });
});


// Delete Reminder
export const deleteReminder = asyncHandler(async (req, res) => {
    const { reminderId } = req.params;
    const user = await User.findById(req.user._id);
    if (!user) {
        res.status(404);
        throw new Error('User not found!');
    }
    const reminder = user.reminders.id(reminderId);
    if (!reminder) {
        res.status(404);
        throw new Error('Reminder not found!');
    }
    user.reminders.pull(reminderId);
    await user.save();
    res.status(200).json({ message: "Reminder deleted successfully" });
});
