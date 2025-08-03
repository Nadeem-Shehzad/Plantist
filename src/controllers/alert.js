import cron from "node-cron";
import axios from "axios";
import User from "../models/user.js"; 
import Alert from "../models/alert.js"; 

const sendPlantAlert = async (user, message) => {
  console.log(`Alert for user ${user.name}: ${message}`);
  await Alert.create({
    userId: user._id,
    message,
    sentAt: new Date(),
  });
};

// Schedule the cron job: run every day at 9 AM
cron.schedule("0 9 * * *", async () => {
  console.log("Sending daily plant care alerts...");

  const users = await User.find({});

  for (let user of users) {

    const tasks = await user.tasks; 

    tasks.forEach(async (task) => {
      if (task.type === "watering") {
        const message = `Reminder: It's time to water your plants today! 🌱`;
        await sendPlantAlert(user, message);
      }
    });
  }
});



// part - 2 
// const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY"; // Replace with your OpenWeatherMap API Key

// // Function to fetch weather data based on user location
// const getWeather = async (location) => {
//   try {
//     const response = await axios.get(
//       `http://api.openweathermap.org/data/2.5/weather?lat=${location.lat}&lon=${location.lon}&appid=${API_KEY}&units=metric`
//     );
//     return response.data;
//   } catch (error) {
//     console.error("Error fetching weather data", error);
//     return null;
//   }
// };

// // Function to send weather alerts to users
// const sendWeatherAlert = async (user, weatherData) => {
//   // Example: If the temperature is above 35°C, send an alert
//   if (weatherData.main.temp > 35) {
//     const message = `Warning! Today's temperature is above 35°C. Please move your plants to a cooler spot. 🌞`;
//     console.log(`Weather alert for ${user.name}: ${message}`);
//     await Alert.create({
//       userId: user._id,
//       message,
//       sentAt: new Date(),
//     });
//   }
// };

// // Schedule the cron job: run every day at 8 AM (before the main plant alerts)
// cron.schedule("0 8 * * *", async () => {
//   console.log("Fetching weather data for users...");

//   // Fetch users who have location data
//   const users = await User.find({ location: { $exists: true, $ne: null } });

//   for (let user of users) {
//     const weatherData = await getWeather(user.location.coordinates);

//     if (weatherData) {
//       // Send weather alerts based on the fetched weather data
//       await sendWeatherAlert(user, weatherData);
//     }
//   }
// });
