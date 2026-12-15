
 // =====================================
 // LITTLE KIDS - ALPHABET LEARNING
 // Play All + Repeat + Stop + Rewards
 // =====================================

const alphabetData = [
    { letter: "A", word: "Apple", emoji: "🍎" },
    { letter: "B", word: "Ball", emoji: "⚽" },
    { letter: "C", word: "Cat", emoji: "🐱" },
    { letter: "D", word: "Dog", emoji: "🐶" },
    { letter: "E", word: "Elephant", emoji: "🐘" },
    { letter: "F", word: "Fish", emoji: "🐟" },
    { letter: "G", word: "Grapes", emoji: "🍇" },
    { letter: "H", word: "House", emoji: "🏠" },
    { letter: "I", word: "Ice Cream", emoji: "🍦" },
    { letter: "J", word: "Juice", emoji: "🧃" },
    { letter: "K", word: "Kite", emoji: "🪁" },
    { letter: "L", word: "Lion", emoji: "🦁" },
    { letter: "M", word: "Monkey", emoji: "🐵" },
    { letter: "N", word: "Nest", emoji: "🪺" },
    { letter: "O", word: "Orange", emoji: "🍊" },
    { letter: "P", word: "Parrot", emoji: "🦜" },
    { letter: "Q", word: "Queen", emoji: "👑" },
    { letter: "R", word: "Rabbit", emoji: "🐰" },
    { letter: "S", word: "Sun", emoji: "☀️" },
    { letter: "T", word: "Tiger", emoji: "🐯" },
    { letter: "U", word: "Umbrella", emoji: "☂️" },
    { letter: "V", word: "Van", emoji: "🚐" },
    { letter: "W", word: "Whale", emoji: "🐳" },
    { letter: "X", word: "Xylophone", emoji: "🎼" },
    { letter: "Y", word: "Yo-Yo", emoji: "🪀" },
    { letter: "Z", word: "Zebra", emoji: "🦓" }
];

// =====================================
// VARIABLES
// =====================================

let alphabetPlaying = false;
let alphabetRepeatCount = 1;
let currentAlphabetIndex = 0;
let currentAlphabetRound = 0;
let alphabetSessionId = 0;

// =====================================
// ANIMATION STYLES
// =====================================

function addAlphabetStyles() {

    if (document.getElementById("alphabetAnimationStyles")) return;

    const style = document.createElement("style");

    style.id = "alphabetAnimationStyles";

    style.textContent = `
        .letter-card {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .letter-card:hover {
            transform: translateY(-6px) scale(1.04);
        }

        .letter-card.active-alphabet {
            transform: scale(1.10);
            outline: 4px solid #8b5cf6;
            box-shadow: 0 0 20px rgba(139,92,246,0.5);
            animation: alphabetBounce 0.65s ease infinite alternate;
        }

        .active-alphabet .letter-emoji {
            animation: alphabetEmoji 0.7s ease infinite alternate;
        }

        @keyframes alphabetBounce {
            from { transform: scale(1.05); }
            to { transform: scale(1.13); }
        }

        @keyframes alphabetEmoji {
            from { transform: rotate(-10deg) scale(1); }
            to { transform: rotate(10deg) scale(1.25); }
        }

        .alphabet-controls {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: center;
            gap: 12px;
            margin: 20px auto;
            padding: 15px;
        }

        .alphabet-controls button,
        .alphabet-controls select {
            padding: 12px 20px;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
        }

        .alphabet-play-btn {
            background: #22c55e;
            color: white;
        }

        .alphabet-stop-btn {
            background: #ef4444;
            color: white;
        }

        .alphabet-controls select {
            background: #f3e8ff;
            color: #6b21a8;
        }

        .alphabet-status {
            width: 100%;
            text-align: center;
            font-weight: bold;
            color: #7c3aed;
            margin-top: 5px;
        }

        @media (prefers-reduced-motion: reduce) {
            .letter-card,
            .letter-card.active-alphabet,
            .active-alphabet .letter-emoji {
                animation: none !important;
                transition: none !important;
            }
        }
    `;

    document.head.appendChild(style);
}

// =====================================
// CREATE CONTROLS
// =====================================

function createAlphabetControls() {

    const alphabetGrid = document.getElementById("alphabetGrid");

    if (!alphabetGrid || document.getElementById("alphabetControls")) return;

    const controls = document.createElement("div");

    controls.id = "alphabetControls";
    controls.className = "alphabet-controls";

    controls.innerHTML = `
        <button type="button" id="playAllAlphabets"
            class="alphabet-play-btn">
            ▶ Play All
        </button>

        <label for="alphabetRepeat">Repeat:</label>

        <select id="alphabetRepeat">
            <option value="1">1 Time</option>
            <option value="2">2 Times</option>
            <option value="3">3 Times</option>
            <option value="5">5 Times</option>
        </select>

        <button type="button" id="stopAlphabets"
            class="alphabet-stop-btn">
            ■ Stop
        </button>

        <div id="alphabetStatus" class="alphabet-status"
            aria-live="polite">
            Ready to learn A–Z!
        </div>
    `;

    alphabetGrid.parentNode.insertBefore(controls, alphabetGrid);

    document.getElementById("playAllAlphabets")
        .addEventListener("click", playAllAlphabets);

    document.getElementById("stopAlphabets")
        .addEventListener("click", stopAlphabets);

    document.getElementById("alphabetRepeat")
        .addEventListener("change", function () {
            alphabetRepeatCount = Number(this.value);
        });
}

// =====================================
// DISPLAY ALPHABET CARDS
// =====================================

function displayAlphabets() {

    const alphabetGrid = document.getElementById("alphabetGrid");

    if (!alphabetGrid) {
        console.error("Alphabet grid not found!");
        return;
    }

    addAlphabetStyles();
    createAlphabetControls();

    alphabetGrid.innerHTML = "";

    alphabetData.forEach((item, index) => {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "letter-card";
        card.id = `alphabet-card-${index}`;

        card.innerHTML = `
            <strong>${item.letter} ${item.letter.toLowerCase()}</strong>
            <div class="letter-emoji">${item.emoji}</div>
            <div class="letter-word">
                ${item.letter} for ${item.word}
            </div>
            <span>🔊 Tap to Listen</span>
        `;

        card.setAttribute(
            "aria-label",
            `${item.letter} for ${item.word}. Tap to listen.`
        );

        card.addEventListener("click", () => {
            playIndividualAlphabet(item, index);
        });

        alphabetGrid.appendChild(card);
    });
}

// =====================================
// HIGHLIGHT ALPHABET
// =====================================

function highlightAlphabet(index) {

    document.querySelectorAll(".letter-card")
        .forEach(card => card.classList.remove("active-alphabet"));

    const activeCard = document.getElementById(
        `alphabet-card-${index}`
    );

    if (activeCard) {
        activeCard.classList.add("active-alphabet");

        activeCard.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }
}

// =====================================
// INDIVIDUAL ALPHABET
// =====================================

function playIndividualAlphabet(item, index) {

    stopAlphabets();

    const utterance = new SpeechSynthesisUtterance(
        `${item.letter}. ${item.letter} for ${item.word}.`
    );

    utterance.lang = "en-US";
    utterance.rate = 0.85;
    utterance.pitch = 1.15;

    highlightAlphabet(index);

    utterance.onend = async function () {

        // Save lesson without interrupting the feedback voice
        if (typeof window.completeLesson === "function") {
            await window.completeLesson(
                `alphabet-${item.letter}`,
                `${item.letter} for ${item.word}`,
                "Alphabets",
                { silentReward: true }
            );
        }

        // Individual feedback
        if (typeof window.speakText === "function") {
            window.speakText("Well done! Excellent work!", "en-US");
        }
    };

    utterance.onerror = function () {
        console.error("Individual alphabet voice error.");
    };

    window.speechSynthesis.speak(utterance);
}

// =====================================
// PLAY ALL ALPHABETS
// =====================================

function playAllAlphabets() {

    if (!("speechSynthesis" in window)) {
        alert("Sorry! Your browser does not support voice reading.");
        return;
    }

    stopAlphabets();

    alphabetSessionId++;

    alphabetRepeatCount = Number(
        document.getElementById("alphabetRepeat").value
    );

    currentAlphabetIndex = 0;
    currentAlphabetRound = 1;
    alphabetPlaying = true;

    speakNextAlphabet(alphabetSessionId);
}

// =====================================
// SPEAK NEXT ALPHABET
// =====================================

async function speakNextAlphabet(sessionId) {

    if (!alphabetPlaying || sessionId !== alphabetSessionId) return;

    // All 26 alphabets completed in this round
    if (currentAlphabetIndex >= alphabetData.length) {

        currentAlphabetIndex = 0;
        currentAlphabetRound++;

        if (currentAlphabetRound > alphabetRepeatCount) {

            alphabetPlaying = false;

            const status = document.getElementById("alphabetStatus");

            if (status) {
                status.textContent =
                    "🎉 Amazing! You completed all alphabets!";
            }

            // ONE final reward after the complete session
            if (typeof window.showStarReward === "function") {
                window.showStarReward(
                    "Amazing! You learned all the alphabets! Great job!"
                );
            }

            return;
        }
    }

    const item = alphabetData[currentAlphabetIndex];

    highlightAlphabet(currentAlphabetIndex);

    const status = document.getElementById("alphabetStatus");

    if (status) {
        status.textContent =
            `Reading ${item.letter} - ${item.word} | Round ${currentAlphabetRound}/${alphabetRepeatCount}`;
    }

    const utterance = new SpeechSynthesisUtterance(
        `${item.letter}. ${item.letter} for ${item.word}.`
    );

    utterance.lang = "en-US";
    utterance.rate = 0.85;
    utterance.pitch = 1.15;

    utterance.onend = async function () {

        if (!alphabetPlaying || sessionId !== alphabetSessionId) return;

        // Save each alphabet, but do not play its reward voice
        if (typeof window.completeLesson === "function") {

            await window.completeLesson(
                `alphabet-${item.letter}`,
                `${item.letter} for ${item.word}`,
                "Alphabets",
                { silentReward: true }
            );
        }

        if (!alphabetPlaying || sessionId !== alphabetSessionId) return;

        currentAlphabetIndex++;

        speakNextAlphabet(sessionId);
    };

    utterance.onerror = function () {

        if (sessionId !== alphabetSessionId) return;

        alphabetPlaying = false;

        const status = document.getElementById("alphabetStatus");

        if (status) {
            status.textContent =
                "Voice error! Please press Play again.";
        }
    };

    window.speechSynthesis.speak(utterance);
}

// =====================================
// STOP ALPHABET READING
// =====================================

function stopAlphabets() {

    alphabetPlaying = false;
    alphabetSessionId++;

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    document.querySelectorAll(".letter-card")
        .forEach(card => card.classList.remove("active-alphabet"));

    const status = document.getElementById("alphabetStatus");

    if (status) {
        status.textContent =
            "Reading stopped. Press Play to start again.";
    }
}

// =====================================
// INITIALIZE
// =====================================

document.addEventListener("DOMContentLoaded", displayAlphabets);

// GLOBAL ACCESS
window.alphabetData = alphabetData;
window.displayAlphabets = displayAlphabets;
window.playAllAlphabets = playAllAlphabets;
window.stopAlphabets = stopAlphabets;
window.playIndividualAlphabet = playIndividualAlphabet;
