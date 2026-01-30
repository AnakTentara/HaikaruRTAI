const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

const NVIDIA_KEY = process.env.NVIDIA_KEY;
const API_URL = 'https://ai.api.nvidia.com/v1/genai/nvidia/personaplex-7b-v1';

/**
 * PersonaPlex API Client
 * Note: Since this is a full-duplex speech-to-speech model, 
 * the actual implementation might vary based on whether the API
 * supports binary streaming over HTTP or WebSockets.
 */
async function sendAudioToPersonaPlex(audioBuffer) {
    try {
        // This is a placeholder for the actual NIM API call.
        // For Moshi-based full-duplex, NVIDIA NIM typically uses 
        // a streaming request or a series of frames.

        const response = await axios.post(API_URL, audioBuffer, {
            headers: {
                'Authorization': `Bearer ${NVIDIA_KEY}`,
                'Content-Type': 'audio/wav', // Adjust based on expected format (PCM/Opus)
                'Accept': 'audio/wav',
            },
            responseType: 'arraybuffer'
        });

        return response.data;
    } catch (error) {
        console.error('Error calling PersonaPlex API:', error.response ? error.response.data : error.message);
        throw error;
    }
}

module.exports = {
    sendAudioToPersonaPlex
};
