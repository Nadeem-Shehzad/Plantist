import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const soilTypeSchema = new Schema({
    water: { type: String, required: true },
    fertilizer: { type: String, required: true },
    pest_control: { type: String, required: true },
    warning: { type: String }
}, { _id: false });

const locationSchema = new Schema({
    climate_types: [{ type: String, required: true }],
    soil_types: {
        type: Map, // Use a Map for dynamic soil types
        of: soilTypeSchema
    }
}, { _id: false });

const plantCareSchema = new Schema({
    name: { type: String, required: true },
    type: { type: String, required: true },
    location_based_recommendations: {
        type: Map, // Use a Map for dynamic locations
        of: locationSchema
    }
});

export const PlantCare = mongoose.model('PlantCare', plantCareSchema);


// import mongoose from 'mongoose';

// const CareRecommendationSchema = new mongoose.Schema({
//     plantName: { type: String, required: true },
//     scientificName: { type: String, required: true },
//     plantType: { type: String, enum: ["Flower", "Vegetable", "Fruit"], required: true },
//     characteristics: {
//         height: { type: String, required: true },
//         leafColor: { type: String, required: true },
//         bloomingSeason: { type: String, required: true }
//     },
//     careRequirements: {
//         sunlight: { type: String, required: true },
//         water: { type: String, required: true },
//         soilType: { type: String, required: true },
//         fertilizer: { type: String, required: true }
//     },
//     climateSoilRecommendations: [
//         {
//             climate: { type: String, required: true },
//             soilType: { type: String, required: true },
//             recommendations: {
//                 watering: { type: String, required: true },
//                 fertilization: { type: String, required: true },
//                 pestControl: { type: String, required: true }
//             }
//         }
//     ]
// });

// export const CareRecommendation = mongoose.model("CareRecommendation", CareRecommendationSchema);