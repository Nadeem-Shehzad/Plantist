import Partnership from '../models/partnership.js';
import asyncHandler from 'express-async-handler';

// Public: Get All Partner Stores
export const getPartners = async (req, res) => {
    try {
        const partners = await Partnership.find({});
        res.json({ success: true, partners });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};


// Public: Get All Partner Stores
export const getPartnerByID = async (req, res) => {
    try {
        const partner = await Partnership.findById(req.params.id);
        res.json({ success: true, partner });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};


// Admin: Add New Partner
export const addPartner = async (req, res) => {
    try {
        const partner = new Partnership(req.body);
        await partner.save();
        res.status(201).json({ success: true, message: "Partner added", partner });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};


// Admin: Edit Partner
export const updatePartner = async (req, res) => {
    try {
        const partner = await Partnership.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!partner) return res.status(404).json({ message: 'Partner not found' });
        res.json({ success: true, message: "Partner updated", partner });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};


// Admin: Delete Partner
export const deletePartner = async (req, res) => {
    try {
        const partner = await Partnership.findByIdAndDelete(req.params.id);
        if (!partner) return res.status(404).json({ message: 'Partner not found' });
        res.json({ success: true, message: "Partner deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};




// Add product to existing partnership
export const addProductToPartnership = asyncHandler(async (req, res) => {
    const { partnerId } = req.params;

    const { name, image, price, discount, link } = req.body;

    const partnership = await Partnership.findById(partnerId);
    if (!partnership) {
        res.status(404);
        throw new Error('Partnership not found');
    }

    const newProduct = {
        name,
        image,
        price,
        discount,
        link,
    };

    partnership.recommendedProducts.push(newProduct);
    await partnership.save();

    res.status(200).json({
        message: 'Product added successfully',
        recommendedProducts: partnership.recommendedProducts,
    });
});


// Admin: Delete Recommended Product
export const deleteRecommendedProduct = asyncHandler(async (req, res) => {
    const { partnerId, productId } = req.body;

    const partnership = await Partnership.findById(partnerId);
    if (!partnership) {
        return res.status(404).json({ message: 'Partner not found' });
    }

    const originalLength = partnership.recommendedProducts.length;

    partnership.recommendedProducts = partnership.recommendedProducts.filter(
        (product) => product._id.toString() !== productId
    );

    if (originalLength === partnership.recommendedProducts.length) {
        return res.status(404).json({ message: 'Product not found in this partner' });
    }

    await partnership.save();
    res.json({ message: 'Product removed successfully' });
});