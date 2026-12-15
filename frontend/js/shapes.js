
// =====================================
// LITTLE KIDS - SHAPES LEARNING
// FRONTEND + MONGODB PROGRESS
// =====================================

const shapesData = [
    {
        name: "Circle",
        color: "#FF5B5B",
        svg: `<circle cx="60" cy="60" r="48" fill="#FF5B5B"/>`
    },
    {
        name: "Square",
        color: "#3998F5",
        svg: `<rect x="12" y="12" width="96" height="96" rx="8" fill="#3998F5"/>`
    },
    {
        name: "Triangle",
        color: "#FFC83D",
        svg: `<polygon points="60,8 112,108 8,108" fill="#FFC83D"/>`
    },
    {
        name: "Rectangle",
        color: "#45C77A",
        svg: `<rect x="5" y="28" width="110" height="64" rx="8" fill="#45C77A"/>`
    },
    {
        name: "Oval",
        color: "#B477E8",
        svg: `<ellipse cx="60" cy="60" rx="53" ry="36" fill="#B477E8"/>`
    },
    {
        name: "Star",
        color: "#FFB52E",
        svg: `<polygon points="60,5 74,43 115,43 82,68 94,110 60,85 26,110 5,43 46,43" fill="#FFB52E"/>`
    },
    {
        name: "Heart",
        color: "#FF75A9",
        svg: `<path d="M60 108 C45 90 8 65 8 38 C8 8 45 2 60 30 C75 2 112 8 112 38 C112 65 75 90 60 108Z" fill="#FF75A9"/>`
    },
    {
        name: "Diamond",
        color: "#40C9C9",
        svg: `<polygon points="60,5 112,60 60,115 8,60" fill="#40C9C9"/>`
    },
    {
        name: "Pentagon",
        color: "#F28B45",
        svg: `<polygon points="60,5 115,45 94,110 26,110 5,45" fill="#F28B45"/>`
    }
];

// =====================================
// SAVE SHAPE PROGRESS
// =====================================

async function saveShapeProgress(shape) {

    if (typeof window.completeLesson !== "function") {
        console.error("Progress system is not available!");
        return false;
    }

    return await window.completeLesson(
        `shape-${shape.name.toLowerCase()}`,
        `${shape.name} Shape`,
        "Shapes",
        { silentReward: true }
    );
}

// =====================================
// SHAPE ANIMATION STYLES
// =====================================

function addShapeStyles() {

    if (document.getElementById("shapeAnimationStyles")) return;

    const style = document.createElement("style");
    style.id = "shapeAnimationStyles";

    style.textContent = `
        .shape-card {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .shape-card.active-shape {
            transform: scale(1.08);
            box-shadow: 0 0 20px rgba(255, 180, 50, 0.8);
            border: 3px solid #ffb432;
            animation: shapePop 0.7s ease infinite alternate;
        }

        .shape-visual svg {
            width: 130px;
            height: 130px;
            transition: transform 0.3s ease;
        }

        .active-shape .shape-visual svg {
            animation: shapeBounce 0.6s ease infinite alternate;
        }

        .shape-controls {
            display: flex;
            justify-content: center;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            margin: 20px 0;
        }

        .shape-controls button,
        .shape-controls select {
            padding: 10px 18px;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
        }

        .shape-play-btn {
            background: #42c77a;
            color: white;
        }

        .shape-stop-btn {
            background: #ff6464;
            color: white;
        }

        .shape-repeat-select {
            background: white;
            border: 2px solid #42c77a !important;
        }

        @keyframes shapePop {
            from { transform: scale(1.04); }
            to { transform: scale(1.1); }
        }

        @keyframes shapeBounce {
            from { transform: translateY(0) rotate(-3deg); }
            to { transform: translateY(-10px) rotate(3deg); }
        }
    `;

    document.head.appendChild(style);
}

// =====================================
// SHAPE PLAYBACK CONTROLS
// =====================================

let shapeSequenceRunning = false;
let shapeSequenceToken = 0;

function createShapeControls() {

    const shapesGrid = document.getElementById("shapesGrid");

    if (!shapesGrid || document.getElementById("shapeControls")) return;

    const controls = document.createElement("div");
    controls.id = "shapeControls";
    controls.className = "shape-controls";

    controls.innerHTML = `
        <button type="button" id="playAllShapes"
            class="shape-play-btn">
            ▶ Play All
        </button>

        <label for="shapeRepeatCount">Repeat:</label>

        <select id="shapeRepeatCount" class="shape-repeat-select">
            <option value="1">1 Time</option>
            <option value="2">2 Times</option>
            <option value="3">3 Times</option>
            <option value="5">5 Times</option>
        </select>

        <button type="button" id="stopAllShapes"
            class="shape-stop-btn">
            ■ Stop
        </button>
    `;

    shapesGrid.parentNode.insertBefore(controls, shapesGrid);

    document.getElementById("playAllShapes")
        .addEventListener("click", playAllShapes);

    document.getElementById("stopAllShapes")
        .addEventListener("click", stopAllShapes);
}

// =====================================
// DISPLAY SHAPES
// =====================================

function displayShapes() {

    const shapesGrid = document.getElementById("shapesGrid");

    if (!shapesGrid) {
        console.error("Shapes grid not found!");
        return;
    }

    addShapeStyles();
    createShapeControls();

    shapesGrid.innerHTML = "";

    shapesData.forEach((shape, index) => {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "shape-card";
        card.dataset.shapeIndex = index;

        card.innerHTML = `
            <div class="shape-visual">
                <svg viewBox="0 0 120 120"
                     xmlns="http://www.w3.org/2000/svg"
                     role="img"
                     aria-label="${shape.name}">
                    ${shape.svg}
                </svg>
            </div>

            <div class="shape-name">
                ${shape.name}
            </div>

            <span class="listen-text">
                🔊 Tap to Listen
            </span>
        `;

        card.setAttribute(
            "aria-label",
            `${shape.name}. Tap to listen.`
        );

        card.addEventListener("click", async () => {

            stopAllShapes();

            card.classList.add("active-shape");

            if (typeof window.speakText === "function") {
                window.speakText(shape.name);
            } else {
                console.error("Audio function is not available!");
            }

            await saveShapeProgress(shape);

            setTimeout(() => {
                card.classList.remove("active-shape");
            }, 1800);

        });

        shapesGrid.appendChild(card);

    });

}

// =====================================
// PLAY ALL SHAPES
// =====================================

function playAllShapes() {

    if (!("speechSynthesis" in window)) {
        console.error("Speech synthesis is not supported!");
        return;
    }

    stopAllShapes();

    const repeatCount = Number(
        document.getElementById("shapeRepeatCount")?.value || 1
    );

    shapeSequenceRunning = true;

    const currentToken = shapeSequenceToken;

    let currentIndex = 0;
    let currentRepeat = 1;

    function speakNextShape() {

        if (!shapeSequenceRunning ||
            currentToken !== shapeSequenceToken) {
            return;
        }

        const shape = shapesData[currentIndex];

        document.querySelectorAll(".shape-card").forEach(card => {
            card.classList.remove("active-shape");
        });

        const activeCard = document.querySelector(
            `.shape-card[data-shape-index="${currentIndex}"]`
        );

        if (activeCard) {
            activeCard.classList.add("active-shape");

            activeCard.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        }

        const utterance = new SpeechSynthesisUtterance(shape.name);

        utterance.lang = "en-US";
        utterance.rate = 0.85;
        utterance.pitch = 1.15;

        utterance.onend = async () => {

            if (!shapeSequenceRunning ||
                currentToken !== shapeSequenceToken) {
                return;
            }

            await saveShapeProgress(shape);

            if (!shapeSequenceRunning ||
                currentToken !== shapeSequenceToken) {
                return;
            }

            currentIndex++;

            if (currentIndex >= shapesData.length) {

                currentIndex = 0;
                currentRepeat++;

                if (currentRepeat > repeatCount) {
                    stopAllShapes();
                    return;
                }
            }

            setTimeout(speakNextShape, 450);
        };

        utterance.onerror = (event) => {
            console.error("Shape audio error:", event.error);
            stopAllShapes();
        };

        window.speechSynthesis.speak(utterance);
    }

    speakNextShape();
}

// =====================================
// STOP SHAPE AUDIO
// =====================================

function stopAllShapes() {

    shapeSequenceRunning = false;
    shapeSequenceToken++;

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    document.querySelectorAll(".shape-card").forEach(card => {
        card.classList.remove("active-shape");
    });
}

// =====================================
// INITIALIZE
// =====================================

document.addEventListener("DOMContentLoaded", displayShapes);

window.shapesData = shapesData;
window.displayShapes = displayShapes;
window.playAllShapes = playAllShapes;
window.stopAllShapes = stopAllShapes;
