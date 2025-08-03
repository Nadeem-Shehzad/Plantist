import axios from 'axios';

const GOOGLE_SEARCH_API_KEY = process.env.GOOGLE_API_KEY;
const GOOGLE_SEARCH_ENGINE_ID = process.env.CUSTOM_SEARCH_ENGINE_ID;


export const fetchYouTubeVideoLinks = async (title) => {
   try {
      const response = await axios.get(
         `https://www.googleapis.com/youtube/v3/search`,
         {
            params: {
               q: title,
               part: 'snippet',
               type: 'video',
               key: GOOGLE_SEARCH_API_KEY,
               maxResults: 3, // fetch 3 results
            },
         }
      );

      const videoLinks = response.data.items.map((item) => {
         const videoId = item.id.videoId;
         return videoId ? `https://www.youtube.com/watch?v=${videoId}` : null;
      }).filter(link => link !== null);

      return videoLinks;
   } catch (error) {
      console.error('YouTube API Error:', error.message);
      return [];
   }
};


export const fetchResourceLinks = async (topic) => {
   try {
      const response = await axios.get(`https://www.googleapis.com/customsearch/v1`, {
         params: {
            key: GOOGLE_SEARCH_API_KEY,
            cx: GOOGLE_SEARCH_ENGINE_ID,
            q: topic,
            num: 3,
         },
      });

      const items = response.data.items || [];
      const resourceLinks = items.map(item => item.link);
      return resourceLinks;
   } catch (error) {
      console.error('Google Custom Search API Error:', error.message);
      return [];
   }
};



// custom error function
export const errorMsg = (errors) => {
   const fieldName = errors.array()[0].path;
   const errorMsg = errors.array()[0].msg;
   const error = `${fieldName}: ${errorMsg}`;

   return error;
}