const video = document.getElementById("video");
const canvas = document.getElementById("canvas");

const ctx = canvas.getContext("2d");

const fpsText = document.getElementById("fps");
const objectsText = document.getElementById("objects");

let model;

async function setupCamera() {

    const stream = await navigator.mediaDevices.getUserMedia({

        video: {
            facingMode: "environment"
        },

        audio: false
    });

    video.srcObject = stream;

    return new Promise((resolve) => {

        video.onloadedmetadata = () => {
            resolve(video);
        };

    });
}

async function loadModel() {

    model = await cocoSsd.load();

    console.log("AI Model Loaded");
}

function drawPredictions(predictions) {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let objectCount = predictions.length;

    predictions.forEach((prediction) => {

        const x = prediction.bbox[0];
        const y = prediction.bbox[1];
        const width = prediction.bbox[2];
        const height = prediction.bbox[3];

        const label = prediction.class;

        const confidence = Math.round(
            prediction.score * 100
        );

        ctx.strokeStyle = "#00FF00";
        ctx.lineWidth = 3;

        ctx.strokeRect(
            x,
            y,
            width,
            height
        );

        ctx.fillStyle = "#00FF00";

        ctx.font = "18px Arial";

        ctx.fillText(
            label + " " + confidence + "%",
            x,
            y > 20 ? y - 5 : y + 20
        );
    });

    objectsText.innerText =
        "Objects: " + objectCount;
}

async function detectObjects() {

    let prevTime = performance.now();

    async function detect() {

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const predictions =
            await model.detect(video);

        drawPredictions(predictions);

        const currentTime =
            performance.now();

        const fps =
            1000 / (currentTime - prevTime);

        prevTime = currentTime;

        fpsText.innerText =
            "FPS: " + Math.round(fps);

        requestAnimationFrame(detect);
    }

    detect();
}

async function main() {

    await setupCamera();

    video.play();

    await loadModel();

    detectObjects();
}

main();
