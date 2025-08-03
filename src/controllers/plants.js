import axios from 'axios';
import FormData from 'form-data';
import asyncHandler from "express-async-handler";

import { Plant } from "../models/plant.js";
import { plantsData } from "../config/plantsData.js";
import { fetchYouTubeVideoLinks, fetchResourceLinks } from '../utils/utils.js';

import { GoogleGenerativeAI } from "@google/generative-ai";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const gemini_model = "gemini-2.0-flash"; //"gemini-1.5-pro"; 


export const addPlants = asyncHandler(async (req, res) => {
   await Plant.insertMany(plantsData);
   res.status(200).json({ success: true, msg: 'Plant data inserted successfully!' });
});


export const addPlant = asyncHandler(async (req, res) => {
   
   const plantData = req.body;
   console.log(plantData);
   const plant = await Plant.create(plantData);
   console.log("**********");
   res.status(201).json({ status: true, messgae: 'Add single Plant', data: plant });
});


export const updatePlant = asyncHandler(async (req, res) => {
   const { _id } = req.params;

   const plant = await Plant.findById(_id);
   if (!plant) {
      res.status(404);
      throw new Error("Plant not found!");
   }

   const updatedPlant = await Plant.findByIdAndUpdate(
      _id,
      req.body,
      { new: true }
   );

   res.status(200).json({
      success: true,
      message: "Plant deleted successfully!",
      data: updatedPlant
   });
});


export const deletePlant = asyncHandler(async (req, res) => {
   const { _id } = req.params;

   const plant = await Plant.findById(_id);
   if (!plant) {
      res.status(404);
      throw new Error("Plant not found!");
   }

   await Plant.findByIdAndDelete(_id);

   res.status(200).json({
      success: true,
      message: "Plant deleted successfully!"
   });
});


export const getPlants = asyncHandler(async (req, res) => {
   const allPlants = await Plant.find({});
   res.status(200).json(allPlants);
});

export const getPlant = asyncHandler(async (req, res) => {
   const id = req.params._id;
   const plant = await Plant.findById(id);
   if(!plant){
      res.status(404);
      throw new Error('Plant not Found!');
   }
   res.status(200).json(plant);
});


export const searchPlant = asyncHandler(async (req, res) => {
   console.log(`Body >>> ${req.body.search}`);

   const searchKey = req.body.search;
   if (!searchKey) {
      return res.status(400).json({ success: false, message: "Search term is required" });
   }
   try {
      const data = await Plant.find({
         '$or': [
            { 'name': { $regex: searchKey, $options: 'i' } },
            { 'scientific_name': { $regex: searchKey, $options: 'i' } },
            { 'type': { $regex: searchKey, $options: 'i' } },
            { 'age': { $regex: searchKey, $options: 'i' } },
            { 'growth_stage': { $regex: searchKey, $options: 'i' } },
         ]
      });

      if (data.length === 0) {
         return res.status(404).json({ success: false, message: "No plants found" });
      }

      res.status(200).json({ success: true, data });
   } catch (error) {
      console.error("Error searching plants:", error);
      res.status(500).json({ success: false, message: "Server error" });
   }
});


// Care recommendations
export const plantCare = async (req, res) => {
   try {
      const { plant, location, climate, soil } = req.body;

      if (!plant || !location || !climate || !soil) {
         return res.status(400).json({ error: "Please provide plant name, location, climate, and soil type." });
      }

      const prompt = `For a ${plant} plant growing in ${climate} climate with ${soil} soil and location is ${location}, provide:
        - Best watering schedule.
        - Recommended fertilizer type and application frequency.
        - Common pests and how to control them. 
        and give only one best line for each watering, fertilizer and pests 
        The response must be structured as follows:
        {   
            "water": "Short watering guidelines",
            "fertilizer": "Short fertilizer application guidelines",
            "pest_control": "Short pest control strategies"   
        }`;

      const model = genAI.getGenerativeModel({ model: gemini_model });
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();

      const jsonData = extractJSON(responseText);
      if (!jsonData) throw new Error("Invalid JSON format from AI");

      res.json({ plant, location, climate, soil, recommendations: jsonData });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
};

// custom function 
function extractJSON(text) {
   const match = text.match(/\{.*\}/s); // Find JSON-like content
   return match ? JSON.parse(match[0]) : null;
}


// AI Plant Educational Articles generation
export const getEducationalResource = async (req, res) => {
   try {
      const { topic } = req.body;
      if (!topic) return res.status(400).json({ error: 'Topic is required' });

      const prompt = `
         As a gardening expert, provide a helpful and concise educational article on the topic:
         '${topic}'. Include:
         - A brief introduction (3–5 lines)
         - 3 key points or tips
         - A conclusion (2–3 lines)
         - A YouTube video title directly related to the topic
         - A resource title (website or PDF) directly related to the topic
   
         Format response as JSON:
         {
            "title": "Topic Title",
            "introduction": "Short intro",
            "tips": ["Tip 1", "Tip 2", "Tip 3"],
            "conclusion": "Final advice",
            "video_title": "Exact video title",
            "resource_title": "Exact resource title"
         }
      `;

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();

      const data = extractJSON(responseText);

      const videoLinks = await fetchYouTubeVideoLinks(data.video_title);
      const resourceLinks = await fetchResourceLinks(data.resource_title);

      const fullData = {
         title: data.title,
         introduction: data.introduction,
         tips: data.tips,
         conclusion: data.conclusion,
         resource_link: resourceLinks,
         video_links: videoLinks
      };

      res.status(200).json(fullData);
   } catch (error) {
      console.error('Error generating resource:', error.message);
      res.status(500).json({ error: 'Failed to generate educational resource' });
   }
};


// AI plant-identification
export const identifyPlant = async (req, res) => {
   try {
      if (!req.file) {
         return res.status(400).json({ message: 'No image file provided.' });
      }
      
      const formData = new FormData();
      formData.append('images', req.file.buffer, {
         filename: req.file.originalname,
         contentType: req.file.mimetype,
      });

      console.log(`Step 1 completed...`);
      
      formData.append('modifiers', JSON.stringify(['crops_health']));
      formData.append('plant_language', 'en');
      formData.append('plant_details', JSON.stringify([
         'common_names',
         'taxonomy',
         'url',
         'description',
         'wiki_description',
         'care_guides'
      ]));

      const response = await axios.post('https://api.plant.id/v2/identify', formData, {
         headers: {
            'Api-Key': process.env.PLANT_ID_API_KEY,
            ...formData.getHeaders(),
         },
      });
      
      const plantData = response.data;
      
      if (plantData.suggestions && plantData.suggestions.length > 0) {
         const topPlant = plantData.suggestions[0];
         const details = topPlant.plant_details;
         const plantInfo = {
            plant_name: topPlant.plant_name,
            probability: topPlant.probability,
            scientific_name: details?.scientific_name || '',
            genus: details?.structured_name?.genus || '',
            species: details?.structured_name?.species || '',
            //image_url: plantData.images[0]?.url || '',
            description: details?.wiki_description?.value || 'Description not available.',
            care: details?.care_guides || 'No care info available.',
            diseases: topPlant?.diseases || 'No disease info available.',
         };
         return res.status(200).json({
            message: 'Plant identified successfully!',
            plant: plantInfo,
         });

      } else {
         return res.status(404).json({ message: 'No suggestions found. Try another image.' });
      }
      
   } catch (error) {
      console.error('Error identifying plant:', error.message);
      return res.status(500).json({ message: 'Error identifying plant.', error: error.message });
   }
};

// AI garden-planner
export const gardenPlanner = async (req, res) => {
   try {
      const { area, sunlight, soil, goal } = req.body;

      if (!area || !sunlight || !soil || !goal) {
         return res.status(400).json({ error: "Please provide area, sunlight, soil type, and goal (e.g., vegetables)." });
      }

      const prompt = `
         You are a gardening planner assistant. Help plan a simple garden based on the user's input:
         - Area: ${`${area} feet`} 
         - Sunlight: ${sunlight}
         - Soil: ${soil}
         - Goal: ${goal}

         Provide the plan in this format:
         {
         "layout_idea": "Describe how to arrange the plants in the area.",
         "recommended_plants": ["Plant 1", "Plant 2", "Plant 3"],
         "planting_schedule": [
            { "month": "Month 1", "activities": "What to do" },
            { "month": "Month 2", "activities": "What to do" }
         ]
         }
         Keep the advice simple, helpful, and beginner-friendly.
      `;

      const model = genAI.getGenerativeModel({ model: gemini_model });
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();

      const jsonData = extractJSON(responseText);
      if (!jsonData) throw new Error("AI response not in expected format");

      res.json({
         message: "Garden planning complete",
         data: jsonData,
      });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
};


// AI plant-dieseas diagnose
export const identifyDieseasAndGetTreatment = async (req, res) => {
   try {
      if (!req.file) {
         return res.status(400).json({ message: 'No image file provided.' });
      }

      // Create formData for both requests
      const formData = new FormData();
      formData.append('images', req.file.buffer, {
         filename: req.file.originalname,
         contentType: req.file.mimetype,
      });
      formData.append('plant_language', 'en');
      formData.append('modifiers', JSON.stringify(['crops_fast', 'prune_diseases']));

      console.log(`Step 1 completed...`);

      // Identify Plant Name
      const identifyRes = await axios.post(
         'https://api.plant.id/v2/identify',
         formData,
         {
            headers: {
               'Api-Key': process.env.PLANT_ID_API_KEY,
               ...formData.getHeaders(),
            },
         }
      );

      const plantName =
         identifyRes.data?.suggestions?.[0]?.plant_details?.scientific_name ||
         identifyRes.data?.suggestions?.[0]?.plant_name ||
         'Unknown Plant';

      console.log(`Step 2 completed...`);

      // Recreate formData for health assessment (needs to be re-appended)
      const healthForm = new FormData();
      healthForm.append('images', req.file.buffer, {
         filename: req.file.originalname,
         contentType: req.file.mimetype,
      });

      healthForm.append('modifiers', JSON.stringify(['crops_fast', 'prune_diseases']));
      healthForm.append('plant_language', 'en');

      const healthRes = await axios.post(
         'https://api.plant.id/v2/health_assessment',
         healthForm,
         {
            headers: {
               'Api-Key': process.env.PLANT_ID_API_KEY,
               ...healthForm.getHeaders(),
            },
         }
      );

      const health = healthRes.data?.health_assessment;
      const diseasesFiltered = health.diseases
         .filter(d => d.probability > 0.50)
         .map(d => d.name);

      // if no disease found   
      if (!diseasesFiltered.length) {
         return res.status(200).json({
            message: `No high-confidence diseases found for ${plantName}.`,
            plant_name: plantName,
            is_healthy: health.is_healthy,
            // image_url: data.images?.[0]?.url || '',
            diseases: [],
         });
      }

      console.log(`Step 3 completed...`);

      // Ask Gemini for care + treatment suggestions
      const prompt = `
         You are a gardening expert. The plant is ${plantName}.
         It has been diagnosed with the following diseases: ${diseasesFiltered.join(', ')}.

         For each disease, suggest the best organic vs chemical treatment method in one short sentence.

         Also, provide one-line general care tips including:
         - watering
         - fertilizer

         Respond in JSON format like this:
         {
         "treatment": {
            "disease1": {
              "chemical": "treatment advice",
              "organic": "treatment advice"
            },
            "disease2": {
              "chemical": "treatment advice",
              "organic": "treatment advice"
            }
         },
         "care": {
            "water": "watering tip",
            "fertilizer": "fertilizer tip"
         }
        }
      `;

      const model = genAI.getGenerativeModel({ model: gemini_model });
      const geminiRes = await model.generateContent(prompt);
      const rawText = geminiRes.response.text();

      const suggestionsData = extractJSON(rawText);

      console.log(`Step 4 completed...`);

      if (!suggestionsData) {
         return res.status(500).json({ message: 'Invalid response from AI.' });
      }

      return res.status(200).json({
         message: 'Plant assessment and care completed.',
         plant: plantName,
         //image_url: healthRes.data.images?.[0]?.url || '',
         is_healthy: health?.is_healthy,
         is_healthy_probability: health?.is_healthy_probability,
         diseases: diseasesFiltered,
         suggestions: suggestionsData,
      });
   } catch (error) {
      console.error('Error:', error.message);
      return res.status(500).json({
         message: 'Something went wrong',
         error: error.message,
      });
   }
};