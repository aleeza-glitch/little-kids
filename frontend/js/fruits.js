
// =====================================
// LITTLE KIDS - FRUITS LEARNING
// FRONTEND + MONGODB PROGRESS
// =====================================

const fruitsData = [
    { name: "Apple", emoji: "🍎" },
    { name: "Banana", emoji: "🍌" },
    { name: "Mango", emoji: "🥭" },
    { name: "Orange", emoji: "🍊" },
    { name: "Grapes", emoji: "🍇" },
    { name: "Watermelon", emoji: "🍉" },
    { name: "Strawberry", emoji: "🍓" },
    { name: "Pineapple", emoji: "🍍" },
    { name: "Cherry", emoji: "🍒" },
    { name: "Peach", emoji: "🍑" },
    { name: "Pear", emoji: "🍐" },
    { name: "Coconut", emoji: "🥥" }
];

let fruitSequenceToken = 0;
let currentFruitIndex = -1;

// =====================================
// SAVE FRUIT PROGRESS
// =====================================

async function saveFruitProgress(fruit) {

    if (typeof window.completeLesson !== "function") {
        console.error("Progress system is not available!");
        return false;
    }

    return await window.completeLesson(
        `fruit-${fruit.name.toLowerCase()}`,
        `${fruit.name} Fruit`,
        "Fruits",
        { silentReward: true }
    );
}

// =====================================
// DISPLAY FRUITS
// =====================================

function displayFruits() {

    const fruitsGrid = document.getElementById("fruitsGrid");

    if (!fruitsGrid) {
        console.error("Fruits grid not found!");
        return;
    }

    // Create controls only once
    if (!document.getElementById("fruitControls")) {

        const controls = document.createElement("div");

        controls.id = "fruitControls";
        controls.className = "learning-controls";

        controls.innerHTML = `
            <button id="playAllFruits" type="button">
                ▶ Play All
            </button>

            <label for="fruitRepeatCount">
                Repeat:
            </label>

            <select id="fruitRepeatCount">
                <option value="1">1 Time</option>
                <option value="2">2 Times</option>
                <option value="3">3 Times</option>
                <option value="5">5 Times</option>
            </select>

            <button id="stopAllFruits" type="button">
                ⏹ Stop
            </button>
        `;

        fruitsGrid.parentNode.insertBefore(
            controls,
            fruitsGrid
        );

        document.getElementById("playAllFruits")
            .addEventListener("click", playAllFruits);

        document.getElementById("stopAllFruits")
            .addEventListener("click", stopAllFruits);
    }

    fruitsGrid.innerHTML = "";

    fruitsData.forEach((fruit, index) => {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "fruit-card";
        card.dataset.index = index;

        card.innerHTML = `
            <div class="fruit-emoji">
                ${fruit.emoji}
            </div>

            <div class="fruit-name">
                ${fruit.name}
            </div>

            <span class="listen-text">
                🔊 Tap to Listen
            </span>
        `;

        card.setAttribute(
            "aria-label",
            `${fruit.name}. Tap to listen.`
        );

        card.addEventListener("click", async () => {

            stopAllFruits();

            highlightFruit(index);

            if (typeof window.speakText === "function") {
                window.speakText(fruit.name);
            } else {
                console.error("Audio function is not available!");
            }

            await saveFruitProgress(fruit);

            setTimeout(() => {
                card.classList.remove("active-fruit");
            }, 1800);

        });

        fruitsGrid.appendChild(card);

    });

}

// =====================================
// HIGHLIGHT ACTIVE FRUIT
// =====================================

function highlightFruit(index) {

    const cards = document.querySelectorAll(".fruit-card");

    cards.forEach(card => {
        card.classList.remove("active-fruit");
    });

    const activeCard = document.querySelector(
        `.fruit-card[data-index="${index}"]`
    );

    if (activeCard) {
        activeCard.classList.add("active-fruit");
    }

    currentFruitIndex = index;
}

// =====================================
// PLAY ALL FRUITS
// =====================================

function playAllFruits() {

    if (!("speechSynthesis" in window)) {
        console.error("Speech synthesis is not supported!");
        return;
    }

    stopAllFruits();

    const repeatCount = Number(
        document.getElementById("fruitRepeatCount")?.value || 1
    );

    const token = fruitSequenceToken;

    let currentIndex = 0;
    let currentRound = 1;

    function speakNextFruit() {

        if (token !== fruitSequenceToken) {
            return;
        }

        if (currentIndex >= fruitsData.length) {

            currentRound++;

            if (currentRound > repeatCount) {
                currentFruitIndex = -1;
                return;
            }

            currentIndex = 0;
        }

        const fruit = fruitsData[currentIndex];

        highlightFruit(currentIndex);

        const utterance = new SpeechSynthesisUtterance(
            fruit.name
        );

        utterance.lang = "en-US";
        utterance.rate = 0.85;
        utterance.pitch = 1.15;

        utterance.onend = async () => {

            if (token !== fruitSequenceToken) {
                return;
            }

            await saveFruitProgress(fruit);

            if (token !== fruitSequenceToken) {
                return;
            }

            currentIndex++;

            setTimeout(speakNextFruit, 400);
        };

        utterance.onerror = (event) => {
            console.error("Fruit audio error:", event.error);
        };

        window.speechSynthesis.speak(utterance);
    }

    speakNextFruit();
}

// =====================================
// STOP FRUIT AUDIO
// =====================================

function stopAllFruits() {

    fruitSequenceToken++;

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    document.querySelectorAll(".fruit-card").forEach(card => {
        card.classList.remove("active-fruit");
    });

    currentFruitIndex = -1;
}

// =====================================
// LOAD FRUITS
// =====================================

document.addEventListener("DOMContentLoaded", displayFruits);

window.fruitsData = fruitsData;
window.displayFruits = displayFruits;
window.playAllFruits = playAllFruits;
window.stopAllFruits = stopAllFruits;
