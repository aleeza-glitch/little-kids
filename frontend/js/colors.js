
// =====================================
// LITTLE KIDS - COLORS LEARNING
// FRONTEND + MONGODB PROGRESS INTEGRATION
// =====================================

const colorsData = [
    { name: "Red", value: "#FF4B4B", emoji: "🍎" },
    { name: "Blue", value: "#3498DB", emoji: "🐬" },
    { name: "Yellow", value: "#FFD93D", emoji: "🌞" },
    { name: "Green", value: "#45C96B", emoji: "🍀" },
    { name: "Orange", value: "#FF9633", emoji: "🍊" },
    { name: "Pink", value: "#FF85B3", emoji: "🌸" },
    { name: "Purple", value: "#A66BDB", emoji: "🍇" },
    { name: "Brown", value: "#A66A43", emoji: "🐻" },
    { name: "Black", value: "#252525", emoji: "🐈‍⬛" },
    { name: "White", value: "#FFFFFF", emoji: "☁️" }
];

// =====================================
// COLOR ANIMATION STYLES
// =====================================

function addColorStyles() {

    if (document.getElementById("colorAnimationStyles")) return;

    const style = document.createElement("style");
    style.id = "colorAnimationStyles";

    style.textContent = `
        .color-card {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .color-card.active-color {
            transform: scale(1.08);
            box-shadow: 0 0 20px rgba(255, 180, 50, 0.8);
            border: 3px solid #ffb432;
            animation: colorPop 0.7s ease infinite alternate;
        }

        .color-circle {
            transition: transform 0.3s ease;
        }

        .active-color .color-circle {
            animation: colorBounce 0.6s ease infinite alternate;
        }

        .color-card .color-emoji {
            display: inline-block;
            font-size: 30px;
        }

        .active-color .color-emoji {
            animation: emojiDance 0.5s ease infinite alternate;
        }

        .color-controls {
            display: flex;
            justify-content: center;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            margin: 20px 0;
        }

        .color-controls button,
        .color-controls select {
            padding: 10px 18px;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
        }

        .color-play-btn {
            background: #42c77a;
            color: white;
        }

        .color-stop-btn {
            background: #ff6464;
            color: white;
        }

        .color-repeat-select {
            background: white;
            border: 2px solid #42c77a !important;
        }

        @keyframes colorPop {
            from { transform: scale(1.04); }
            to { transform: scale(1.1); }
        }

        @keyframes colorBounce {
            from { transform: scale(1); }
            to { transform: scale(1.18); }
        }

        @keyframes emojiDance {
            from { transform: translateY(0) rotate(-8deg); }
            to { transform: translateY(-10px) rotate(8deg); }
        }
    `;

    document.head.appendChild(style);
}

// =====================================
// COLOR PLAYBACK CONTROLS
// =====================================

let colorSequenceRunning = false;
let colorSequenceToken = 0;

function createColorControls() {

    const colorsGrid = document.getElementById("colorsGrid");

    if (!colorsGrid || document.getElementById("colorControls")) return;

    const controls = document.createElement("div");
    controls.id = "colorControls";
    controls.className = "color-controls";

    controls.innerHTML = `
        <button type="button" id="playAllColors"
            class="color-play-btn">
            ▶ Play All
        </button>

        <label for="colorRepeatCount">Repeat:</label>

        <select id="colorRepeatCount" class="color-repeat-select">
            <option value="1">1 Time</option>
            <option value="2">2 Times</option>
            <option value="3">3 Times</option>
            <option value="5">5 Times</option>
        </select>

        <button type="button" id="stopAllColors"
            class="color-stop-btn">
            ■ Stop
        </button>
    `;

    colorsGrid.parentNode.insertBefore(controls, colorsGrid);

    document.getElementById("playAllColors")
        .addEventListener("click", playAllColors);

    document.getElementById("stopAllColors")
        .addEventListener("click", stopAllColors);
}

// =====================================
// SAVE COLOR PROGRESS TO DATABASE
// =====================================

async function saveColorProgress(color) {

    if (typeof window.completeLesson !== "function") {
        console.error("Progress system is not loaded!");
        return false;
    }

    try {

        const result = await window.completeLesson(
            `color-${color.name.toLowerCase()}`,
            `${color.name} Color`,
            "Colors",
            { silentReward: true }
        );

        console.log(
            `${color.name} color progress result:`,
            result
        );

        return result;

    } catch (error) {

        console.error(
            `${color.name} color progress error:`,
            error
        );

        return false;
    }
}

// =====================================
// DISPLAY COLOR CARDS
// =====================================

function displayColors() {

    const colorsGrid = document.getElementById("colorsGrid");

    if (!colorsGrid) {
        console.error("Colors grid not found!");
        return;
    }

    addColorStyles();
    createColorControls();

    colorsGrid.innerHTML = "";

    colorsData.forEach((color) => {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "color-card";

        card.innerHTML = `
            <div
                class="color-circle"
                style="background-color: ${color.value};"
                aria-hidden="true">
            </div>

            <div class="color-name">
                ${color.name}
            </div>

            <div class="color-emoji" style="margin-top: 8px;">
                ${color.emoji}
            </div>

            <span class="listen-text">
                🔊 Tap to Listen
            </span>
        `;

        card.setAttribute(
            "aria-label",
            `${color.name} color. Tap to listen.`
        );

        card.addEventListener("click", async () => {

            stopAllColors();

            card.classList.add("active-color");

            if (typeof window.speakText === "function") {
                window.speakText(color.name);
            } else {
                console.error("Audio function is not available!");
            }

            // Save progress to MongoDB
            await saveColorProgress(color);

            setTimeout(() => {
                card.classList.remove("active-color");
            }, 1800);

        });

        colorsGrid.appendChild(card);

    });

}

// =====================================
// PLAY ALL COLORS
// =====================================

function playAllColors() {

    if (!("speechSynthesis" in window)) {
        console.error("Speech synthesis is not supported!");
        return;
    }

    stopAllColors();

    const repeatCount = Number(
        document.getElementById("colorRepeatCount")?.value || 1
    );

    colorSequenceRunning = true;

    const currentToken = colorSequenceToken;

    let currentIndex = 0;
    let currentRepeat = 1;

    function speakNextColor() {

        if (!colorSequenceRunning ||
            currentToken !== colorSequenceToken) {
            return;
        }

        const color = colorsData[currentIndex];

        document.querySelectorAll(".color-card").forEach(card => {
            card.classList.remove("active-color");
        });

        const activeCard = document.querySelectorAll(".color-card")[currentIndex];

        if (activeCard) {
            activeCard.classList.add("active-color");

            activeCard.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        }

        const utterance = new SpeechSynthesisUtterance(color.name);

        utterance.lang = "en-US";
        utterance.rate = 0.85;
        utterance.pitch = 1.15;

        utterance.onend = async () => {

            if (!colorSequenceRunning ||
                currentToken !== colorSequenceToken) {
                return;
            }

            // Save each color only once
            await saveColorProgress(color);

            if (!colorSequenceRunning ||
                currentToken !== colorSequenceToken) {
                return;
            }

            currentIndex++;

            if (currentIndex >= colorsData.length) {

                currentIndex = 0;
                currentRepeat++;

                if (currentRepeat > repeatCount) {
                    stopAllColors();
                    return;
                }
            }

            setTimeout(speakNextColor, 450);
        };

        utterance.onerror = (event) => {
            console.error("Color audio error:", event.error);
            stopAllColors();
        };

        window.speechSynthesis.speak(utterance);
    }

    speakNextColor();
}

// =====================================
// STOP COLOR AUDIO
// =====================================

function stopAllColors() {

    colorSequenceRunning = false;
    colorSequenceToken++;

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    document.querySelectorAll(".color-card").forEach(card => {
        card.classList.remove("active-color");
    });
}

// =====================================
// INITIALIZE
// =====================================

document.addEventListener("DOMContentLoaded", displayColors);

window.colorsData = colorsData;
window.displayColors = displayColors;
window.playAllColors = playAllColors;
window.stopAllColors = stopAllColors;
