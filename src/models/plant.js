import mongoose from "mongoose";

const plantSchema = new mongoose.Schema({
    name: { type: String, required: true },
    scientific_name: { type: String, required: true },
    type: { type: String, enum: ["Flower", "Vegetable", "Fruit"], required: true },
    characteristics: {
        height: String,
        leaf_color: String,
        blooming_season: String
    },
    care_requirements: {
        sunlight: String,
        water: String,
        soil_type: String,
        fertilizer: String
    },
    growth_stage: {
        type: String,
        enum: ["Seedling", "Vegetative", "Budding", "Flowering", "Fruiting"],
        required: true
    },
    age: { type: String, enum: ["Seeding", "Young", "Mature", "Old"], required: true }
});

export const Plant = mongoose.model("Plant", plantSchema);