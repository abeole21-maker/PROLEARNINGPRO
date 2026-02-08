require('dotenv').config({ path: '.env.local' });

const apiKey = process.env.GEMINI_API_KEY;
const fetch = require('node-fetch');

async function listModels() {
    try {
        const url = `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`;
        console.log('Fetching models from:', url.replace(apiKey, 'API_KEY_HIDDEN'));

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            console.error('Error response:', data);
            return;
        }

        console.log('\nAvailable models:');
        data.models.forEach(model => {
            console.log(`- ${model.name}`);
            console.log(`  Supported methods: ${model.supportedGenerationMethods.join(', ')}`);
        });
    } catch (error) {
        console.error('Error listing models:', error);
    }
}

listModels();
