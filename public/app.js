let socket;
let audioContext;
let processor;
let input;
let globalStream;

const callBtn = document.getElementById('call-btn');
const statusText = document.getElementById('status');
const subStatusText = document.getElementById('sub-status');
const canvas = document.getElementById('visualizer');
const canvasCtx = canvas.getContext('2d');
const card = document.querySelector('.call-card');

let isCalling = false;

// Visualizer animation
function draw() {
    requestAnimationFrame(draw);
    if (!isCalling) return;

    // TODO: Implement actual audio visualizer using AnalyserNode
    // Placeholder animation for now
    const width = canvas.width;
    const height = canvas.height;
    canvasCtx.clearRect(0, 0, width, height);
    canvasCtx.fillStyle = '#76b900';

    for (let i = 0; i < 50; i++) {
        const h = Math.random() * height;
        canvasCtx.fillRect(i * 10, (height - h) / 2, 4, h);
    }
}
draw();

callBtn.addEventListener('click', async () => {
    if (!isCalling) {
        startCall();
    } else {
        endCall();
    }
});

async function startCall() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        globalStream = stream;

        socket = new WebSocket(`ws://${window.location.host}/ws`);

        socket.onopen = () => {
            console.log('Connected to server');
            isCalling = true;
            callBtn.classList.add('active');
            callBtn.querySelector('.text').textContent = 'End Call';
            statusText.textContent = 'In Call';
            card.classList.add('calling');

            setupAudioStreaming(stream);
        };

        socket.onmessage = async (event) => {
            if (event.data instanceof Blob) {
                // Binary audio data from AI
                const arrayBuffer = await event.data.arrayBuffer();
                playAIAudio(arrayBuffer);
            } else {
                const data = JSON.parse(event.data);
                if (data.type === 'status') {
                    subStatusText.textContent = data.message;
                }
            }
        };

        socket.onclose = () => {
            endCall();
        };

    } catch (err) {
        console.error('Error accessing microphone:', err);
        alert('Microphone access denied or error occurred.');
    }
}

async function playAIAudio(arrayBuffer) {
    const buffer = await audioContext.decodeAudioData(arrayBuffer);
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start();
}

function setupAudioStreaming(stream) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
    input = audioContext.createMediaStreamSource(stream);

    // Using ScriptProcessor for now as it's simpler for a starting point, 
    // will move to AudioWorklet for even lower latency if needed.
    processor = audioContext.createScriptProcessor(4096, 1, 1);

    input.connect(processor);
    processor.connect(audioContext.destination);

    processor.onaudioprocess = (e) => {
        if (!isCalling) return;
        const inputData = e.inputBuffer.getChannelData(0);
        // Convert to 16-bit PCM if needed by API, or send as Float32
        socket.send(inputData.buffer);
    };
}

function endCall() {
    isCalling = false;
    if (socket) socket.close();
    if (audioContext) audioContext.close();
    if (globalStream) {
        globalStream.getTracks().forEach(track => track.stop());
    }

    callBtn.classList.remove('active');
    callBtn.querySelector('.text').textContent = 'Start Call';
    statusText.textContent = 'Call Ended';
    card.classList.remove('calling');
    subStatusText.textContent = 'Persona: Natural Assistant';
}

// Resize canvas
function resize() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
}
window.addEventListener('resize', resize);
resize();
