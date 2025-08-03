import express from 'express';
import multer from 'multer';

import {
   addPlants,
   addPlant,
   updatePlant,
   deletePlant,
   searchPlant,
   plantCare,
   getPlants,
   getPlant,
   getEducationalResource,
   identifyPlant,
   gardenPlanner,
   identifyDieseasAndGetTreatment
} from '../controllers/plants.js';

import { tokenValidator } from '../middlewares/tokenValidator.js';

import {
   addObservation,
   getObservationsByPlant,
   getObservationsByUser,
   getLatestObservation,
   getAllObservations,
   deleteObservation
} from '../controllers/observation.js';

import { isAdmin, isRegularUserORAdmin, isSupervisorORAdmin } from '../middlewares/auths.js';


const router = express.Router();

// Multer setup for image upload
const storage = multer.memoryStorage();
const upload = multer({ storage });

// plants 
router.route('/add-all-plants').post(tokenValidator, isAdmin, addPlants);
router.route('/add-plant').post(tokenValidator, isAdmin, addPlant);
router.route('/update-plant/:_id').put(tokenValidator, isAdmin, updatePlant);
router.route('/delete-plant/:_id').delete(tokenValidator, isAdmin, deletePlant);
router.route('/search-plant').post(searchPlant);
router.route('/get-plants').get(getPlants);
router.route('/get-plant/:_id').get(getPlant);

// plant-observations
router.post('/observe', tokenValidator, isRegularUserORAdmin, addObservation);
router.get('/plant-observations/:_id', tokenValidator, getObservationsByPlant);
router.get('/user-observations/:userId', tokenValidator, isSupervisorORAdmin, getObservationsByUser);
router.get('/latest-observations/:_id', tokenValidator, getLatestObservation);
router.get('/all-observations', tokenValidator, getAllObservations);
router.delete('/delete-observation/:_id', tokenValidator, deleteObservation);

// plant-care
router.post('/plant-care', plantCare);

router.post('/identify-plant', upload.single('image'), identifyPlant);
router.post('/garden-planner', gardenPlanner);
router.post('/plant-health', upload.single('image'), identifyDieseasAndGetTreatment);
router.post('/educational-resources', getEducationalResource);


export default router;