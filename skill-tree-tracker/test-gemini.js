require('dotenv').config({ path: '.env.local' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY;

console.log('API Key exists:', !!apiKey);
console.log('API Key length:', apiKey ? apiKey.length : 0);

if (!apiKey) {
    console.error('GEMINI_API_KEY not found in environment');
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function test() {
    try {
        console.log('Creating model...');
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        console.log('Sending test prompt...');
        const result = await model.generateContent('Say hello in JSON format: {"greeting": "hello"}');
        const response = await result.response;
        const text = response.text();

        console.log('Success! Response:', text);
    } catch (error) {
        console.error('Error:', error.message);
        console.error('Full error:', error);
    }
}

test();
