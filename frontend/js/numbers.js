
// =====================================
// LITTLE KIDS - NUMBERS LEARNING
// FRONTEND + MONGODB PROGRESS INTEGRATION
// =====================================

const numbersData = [
    { number: 1, word: "One", object: "Apple", emoji: "🍎" },
    { number: 2, word: "Two", object: "Chicks", emoji: "🐥" },
    { number: 3, word: "Three", object: "Stars", emoji: "⭐" },
    { number: 4, word: "Four", object: "Butterflies", emoji: "🦋" },
    { number: 5, word: "Five", object: "Strawberries", emoji: "🍓" },
    { number: 6, word: "Six", object: "Fish", emoji: "🐟" },
    { number: 7, word: "Seven", object: "Rainbows", emoji: "🌈" },
    { number: 8, word: "Eight", object: "Ladybugs", emoji: "🐞" },
    { number: 9, word: "Nine", object: "Candies", emoji: "🍬" },
    { number: 10, word: "Ten", object: "Balloons", emoji: "🎈" }
];

// =====================================
// NUMBER ANIMATION STYLES
// =====================================

function addNumberStyles() {

    if (document.getElementById("numberAnimationStyles")) return;

    const style = document.createElement("style");
    style.id = "numberAnimationStyles";

    style.textContent = `
        .number-card {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .number-card.active-number {
            transform: scale(1.08);
            box-shadow: 0 0 18px rgba(255, 180, 50, 0.8);
            border: 3px solid #ffb432;
            animation: numberPop 0.7s ease infinite alternate;
        }

        .number-digit {
            display: inline-block;
            transition: transform 0.3s ease;
        }

        .active-number .number-digit {
            animation: digitBounce 0.6s ease infinite alternate;
        }

        .number-objects {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            align-items: center;
            gap: 8px;
        }

        .number-object-item {
            display: inline-block;
            font-size: 1.8em;
            animation: objectFloat 1.2s ease-in-out infinite alternate;
        }

        .active-number .number-object-item {
            animation: objectBounce 0.45s ease infinite alternate;
        }

        .number-controls {
            display: flex;
            justify-content: center;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            margin: 20px 0;
        }

        .number-controls button,
        .number-controls select {
            padding: 10px 18px;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
        }

        .number-play-btn {
            background: #42c77a;
            color: white;
        }

        .number-stop-btn {
            background: #ff6464;
            color: white;
        }

        .number-repeat-select {
            background: white;
            border: 2px solid #42c77a !important;
        }

        @keyframes numberPop {
            from { transform: scale(1.04); }
            to { transform: scale(1.1); }
        }

        @keyframes digitBounce {
            from { transform: translateY(0); }
            to { transform: translateY(-10px); }
        }

        @keyframes objectFloat {
            from { transform: translateY(0) rotate(-5deg); }
            to { transform: translateY(-5px) rotate(5deg); }
        }

        @keyframes objectBounce {
            from { transform: translateY(0) scale(1); }
            to { transform: translateY(-12px) scale(1.15); }
        }
    `;

    document.head.appendChild(style);
}

// =====================================
// PLAYBACK CONTROLS
// =====================================

let numberSequenceRunning = false;
let numberSequenceToken = 0;

function createNumberControls() {

    const numberGrid = document.getElementById("numberGrid");

    if (!numberGrid) {
        console.error("Number grid not found!");
        return;
    }

    if (document.getElementById("numberControls")) return;

    const controls = document.createElement("div");
    controls.id = "numberControls";
    controls.className = "number-controls";

    controls.innerHTML = `
        <button type="button" id="playAllNumbers"
            class="number-play-btn">
            ▶ Play All
        </button>

        <label for="numberRepeatCount">Repeat:</label>

        <select id="numberRepeatCount" class="number-repeat-select">
            <option value="1">1 Time</option>
            <option value="2">2 Times</option>
            <option value="3">3 Times</option>
            <option value="5">5 Times</option>
        </select>

        <button type="button" id="stopAllNumbers"
            class="number-stop-btn">
            ■ Stop
        </button>
    `;

    numberGrid.parentNode.insertBefore(controls, numberGrid);

    document.getElementById("playAllNumbers")
        .addEventListener("click", playAllNumbers);

    document.getElementById("stopAllNumbers")
        .addEventListener("click", stopAllNumbers);
}

// =====================================
// SAVE NUMBER PROGRESS TO DATABASE
// =====================================

async function saveNumberProgress(item) {

    if (typeof window.completeLesson !== "function") {
        console.error("Progress system is not loaded!");
        return;
    }

    try {

        const result = await window.completeLesson(
            `number-${item.number}`,
            `${item.word} ${item.object}`,
            "Numbers",
            { silentReward: true }
        );

        console.log(
            `Number ${item.number} progress result:`,
            result
        );

    } catch (error) {

        console.error(
            `Number ${item.number} progress error:`,
            error
        );
    }
}

// =====================================
// DISPLAY NUMBER CARDS
// =====================================

function displayNumbers() {

    const numberGrid = document.getElementById("numberGrid");

    if (!numberGrid) {
        console.error("Number grid not found!");
        return;
    }

    addNumberStyles();
    createNumberControls();

    numberGrid.innerHTML = "";

    numbersData.forEach((item) => {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "number-card";
        card.dataset.number = item.number;

        const objects = Array.from(
            { length: item.number },
            () => `<span class="number-object-item">${item.emoji}</span>`
        ).join("");

        card.innerHTML = `
            <span class="number-digit">${item.number}</span>

            <div class="number-word">
                ${item.word} ${item.object}
            </div>

            <div class="number-objects">
                ${objects}
            </div>

            <span class="listen-text">
                🔊 Tap to Listen
            </span>
        `;

        card.setAttribute(
            "aria-label",
            `${item.word} ${item.object}. Tap to listen.`
        );

        card.addEventListener("click", async () => {

            stopAllNumbers();

            card.classList.add("active-number");

            const speech = `${item.word} ${item.object}`;

            if (typeof window.speakText === "function") {
                window.speakText(speech);
            } else {
                console.error("Audio function is not available!");
            }

            // Save progress to MongoDB
            await saveNumberProgress(item);

            setTimeout(() => {
                card.classList.remove("active-number");
            }, 1800);

        });

        numberGrid.appendChild(card);

    });

}

// =====================================
// PLAY ALL NUMBERS
// =====================================

function playAllNumbers() {

    if (!("speechSynthesis" in window)) {
        console.error("Speech synthesis is not supported!");
        return;
    }

    stopAllNumbers();

    const repeatCount = Number(
        document.getElementById("numberRepeatCount")?.value || 1
    );

    numberSequenceRunning = true;

    const currentToken = numberSequenceToken;

    let currentIndex = 0;
    let currentRepeat = 1;

    function speakNextNumber() {

        if (!numberSequenceRunning ||
            currentToken !== numberSequenceToken) {
            return;
        }

        const item = numbersData[currentIndex];

        document.querySelectorAll(".number-card").forEach(card => {
            card.classList.remove("active-number");
        });

        const activeCard = document.querySelector(
            `.number-card[data-number="${item.number}"]`
        );

        if (activeCard) {
            activeCard.classList.add("active-number");

            activeCard.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        }

        const utterance = new SpeechSynthesisUtterance(
            `${item.word} ${item.object}`
        );

        utterance.lang = "en-US";
        utterance.rate = 0.85;
        utterance.pitch = 1.15;

        utterance.onend = async () => {

            if (!numberSequenceRunning ||
                currentToken !== numberSequenceToken) {
                return;
            }

            // Save each number only once in the backend
            await saveNumberProgress(item);

            if (!numberSequenceRunning ||
                currentToken !== numberSequenceToken) {
                return;
            }

            currentIndex++;

            if (currentIndex >= numbersData.length) {

                currentIndex = 0;
                currentRepeat++;

                if (currentRepeat > repeatCount) {
                    stopAllNumbers();
                    return;
                }
            }

            setTimeout(speakNextNumber, 450);
        };

        utterance.onerror = (event) => {
            console.error("Number audio error:", event.error);
            stopAllNumbers();
        };

        window.speechSynthesis.speak(utterance);
    }

    speakNextNumber();
}

// =====================================
// STOP NUMBER AUDIO
// =====================================

function stopAllNumbers() {

    numberSequenceRunning = false;
    numberSequenceToken++;

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    document.querySelectorAll(".number-card").forEach(card => {
        card.classList.remove("active-number");
    });
}

// =====================================
// INITIALIZE
// =====================================

document.addEventListener("DOMContentLoaded", displayNumbers);

window.numbersData = numbersData;
window.displayNumbers = displayNumbers;
window.playAllNumbers = playAllNumbers;
window.stopAllNumbers = stopAllNumbers;
