import express from 'express';
import fileUpload from 'express-fileupload';
import {
    getPartners,
    addPartner,
    updatePartner,
    deletePartner,
    getPartnerByID,
    addProductToPartnership,
    deleteRecommendedProduct,
} from '../controllers/partnership.js';

import { tokenValidator } from '../middlewares/tokenValidator.js';
import { isAdmin } from '../middlewares/auths.js';


const router = express.Router();

// Public route (for frontend)
router.get('/get-partners', getPartners);

// Admin routes
router.post('/add-partner',tokenValidator, isAdmin, addPartner);
router.put('/partners/:id', tokenValidator, isAdmin, updatePartner);
router.delete('/partners/:id', tokenValidator, isAdmin, deletePartner);

router.get('/get-partner/:id', getPartnerByID);
router.post('/:partnerId/add-product', tokenValidator, isAdmin, addProductToPartnership);
router.delete('/delete-product', tokenValidator, isAdmin, deleteRecommendedProduct);

export default router;
