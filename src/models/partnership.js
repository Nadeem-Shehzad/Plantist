import mongoose from 'mongoose';

const partnershipSchema = new mongoose.Schema({
    storeName: {
        type: String,
        required: true,
    },
    description: String,
    contactEmail: String,
    website: String,
    location: String,
    recommendedProducts: [{
        name: { type: String, required: true },
        image: String,
        price: String,
        discount: String,
        link: String,
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
}, { timestamps: true });

const Partnership = mongoose.model('Partnership', partnershipSchema);

export default Partnership;