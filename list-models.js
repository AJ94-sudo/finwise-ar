require('dotenv').config({ path: '.env.local' });

async function listModels() {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}
listModels();
