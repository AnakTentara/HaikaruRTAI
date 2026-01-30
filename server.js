const fastify = require('fastify')({ logger: true });
const path = require('path');
const dotenv = require('dotenv');
const axios = require('axios');
const api = require('./api');

dotenv.config();

const NVIDIA_KEY = process.env.NVIDIA_KEY;
const API_URL = 'https://ai.api.nvidia.com/v1/genai/nvidia/personaplex-7b-v1';

fastify.register(require('@fastify/static'), {
    root: path.join(__dirname, 'public'),
    prefix: '/',
});

fastify.register(require('@fastify/websocket'));

fastify.register(async function (fastify) {
    fastify.get('/ws', { websocket: true }, (connection, req) => {
        const socket = connection.socket || connection;
        fastify.log.info('Client connected to HaikaruRTAI via WebSocket');

        socket.on('message', async (message) => {
            if (typeof message === 'string') {
                socket.send(JSON.stringify({ type: 'status', message: 'HaikaruRTAI Handshake Successful' }));
                return;
            }

            try {
                // Proxy audio data to PersonaPlex
                const aiAudioResponse = await api.sendAudioToPersonaPlex(message);

                // Stream response back to client
                socket.send(aiAudioResponse);
            } catch (err) {
                fastify.log.error('PersonaPlex API Error:', err.message);
            }
        });

        socket.on('close', () => {
            fastify.log.info('Client disconnected from HaikaruRTAI');
        });
    });
});

const start = async () => {
    try {
        await fastify.listen({ port: 3000, host: '0.0.0.0' });
        console.log('HaikaruRTAI is running on http://localhost:3000');
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();
