import mongoose from 'mongoose';

const ObservationSchema = new mongoose.Schema({
    plantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Plant',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    imageUrl: {                     
        type: String,
        default: '',
    },
    healthStatus: {
        type: String,
        enum: ['Healthy', 'Needs Attention', 'Diseased', 'Wilting'],
        required: true
    },
    growthStage: {
        type: String,
        enum: ['Seedling', 'Vegetative', 'Budding', 'Flowering', 'Fruiting'],
        required: true
    },
    height: {
        type: Number, // in cm
        required: false
    },
    leafColor: {
        type: String,
        enum: ['Green', 'Yellow', 'Brown', 'Spotted'],
        required: false
    },
    bloomingStatus: {
        type: Boolean,
        required: false
    },
    pestInfestation: {
        type: Boolean,
        required: false
    },
    diseaseDetected: {
        type: Boolean,
        required: false
    },
    sunlightExposure: {
        type: String,
        enum: ['Full Sun', 'Partial Sun', 'Shade'],
        required: false
    },
    notes: {
        type: String,
        required: true
    },
    recordedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });


export const Observation = mongoose.model('Observation', ObservationSchema);