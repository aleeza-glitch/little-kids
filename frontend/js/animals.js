
// =====================================
// LITTLE KIDS - ANIMALS LEARNING
// FRONTEND + MONGODB PROGRESS
// =====================================

const animalsData = [
    { name: "Lion", emoji: "🦁" },
    { name: "Elephant", emoji: "🐘" },
    { name: "Monkey", emoji: "🐵" },
    { name: "Rabbit", emoji: "🐰" },
    { name: "Cat", emoji: "🐱" },
    { name: "Dog", emoji: "🐶" },
    { name: "Giraffe", emoji: "🦒" },
    { name: "Zebra", emoji: "🦓" },
    { name: "Tiger", emoji: "🐯" },
    { name: "Bear", emoji: "🐻" },
    { name: "Fox", emoji: "🦊" },
    { name: "Panda", emoji: "🐼" }
];

// =====================================
// SAVE ANIMAL PROGRESS
// =====================================

async function saveAnimalProgress(animal) {

    if (typeof window.completeLesson !== "function") {
        console.error("Progress system is not available!");
        return false;
    }

    return await window.completeLesson(
        `animal-${animal.name.toLowerCase()}`,
        `${animal.name} Animal`,
        "Animals",
        { silentReward: true }
    );
}

// =====================================
// ANIMAL ANIMATION STYLES
// =====================================

function addAnimalStyles() {

    if (document.getElementById("animalAnimationStyles")) return;

    const style = document.createElement("style");
    style.id = "animalAnimationStyles";

    style.textContent = `
        .animal-card {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .animal-card.active-animal {
            transform: scale(1.08);
            box-shadow: 0 0 20px rgba(255, 180, 50, 0.8);
            border: 3px solid #ffb432;
            animation: animalPop 0.7s ease infinite alternate;
        }

        .animal-emoji {
            display: inline-block;
            font-size: 55px;
            transition: transform 0.3s ease;
        }

        .active-animal .animal-emoji {
            animation: animalBounce 0.5s ease infinite alternate;
        }

        .animal-controls {
            display: flex;
            justify-content: center;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
            margin: 20px 0;
        }

        .animal-controls button,
        .animal-controls select {
            padding: 10px 18px;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: bold;
            cursor: pointer;
        }

        .animal-play-btn {
            background: #42c77a;
            color: white;
        }

        .animal-stop-btn {
            background: #ff6464;
            color: white;
        }

        .animal-repeat-select {
            background: white;
            border: 2px solid #42c77a !important;
        }

        @keyframes animalPop {
            from { transform: scale(1.04); }
            to { transform: scale(1.1); }
        }

        @keyframes animalBounce {
            from { transform: translateY(0) rotate(-5deg); }
            to { transform: translateY(-12px) rotate(5deg); }
        }
    `;

    document.head.appendChild(style);
}

// =====================================
// ANIMAL PLAYBACK CONTROLS
// =====================================

let animalSequenceRunning = false;
let animalSequenceToken = 0;

function createAnimalControls() {

    const animalsGrid = document.getElementById("animalsGrid");

    if (!animalsGrid || document.getElementById("animalControls")) return;

    const controls = document.createElement("div");
    controls.id = "animalControls";
    controls.className = "animal-controls";

    controls.innerHTML = `
        <button type="button" id="playAllAnimals"
            class="animal-play-btn">
            ▶ Play All
        </button>

        <label for="animalRepeatCount">Repeat:</label>

        <select id="animalRepeatCount" class="animal-repeat-select">
            <option value="1">1 Time</option>
            <option value="2">2 Times</option>
            <option value="3">3 Times</option>
            <option value="5">5 Times</option>
        </select>

        <button type="button" id="stopAllAnimals"
            class="animal-stop-btn">
            ■ Stop
        </button>
    `;

    animalsGrid.parentNode.insertBefore(controls, animalsGrid);

    document.getElementById("playAllAnimals")
        .addEventListener("click", playAllAnimals);

    document.getElementById("stopAllAnimals")
        .addEventListener("click", stopAllAnimals);
}

// =====================================
// DISPLAY ANIMALS
// =====================================

function displayAnimals() {

    const animalsGrid = document.getElementById("animalsGrid");

    if (!animalsGrid) {
        console.error("Animals grid not found!");
        return;
    }

    addAnimalStyles();
    createAnimalControls();

    animalsGrid.innerHTML = "";

    animalsData.forEach((animal, index) => {

        const card = document.createElement("button");

        card.type = "button";
        card.className = "animal-card";
        card.dataset.animalIndex = index;

        card.innerHTML = `
            <div class="animal-emoji">
                ${animal.emoji}
            </div>

            <div class="animal-name">
                ${animal.name}
            </div>

            <span class="listen-text">
                🔊 Tap to Listen
            </span>
        `;

        card.setAttribute(
            "aria-label",
            `${animal.name}. Tap to listen.`
        );

        card.addEventListener("click", async () => {

            stopAllAnimals();

            card.classList.add("active-animal");

            if (typeof window.speakText === "function") {
                window.speakText(animal.name);
            } else {
                console.error("Audio function is not available!");
            }

            await saveAnimalProgress(animal);

            setTimeout(() => {
                card.classList.remove("active-animal");
            }, 1800);

        });

        animalsGrid.appendChild(card);

    });

}

// =====================================
// PLAY ALL ANIMALS
// =====================================

function playAllAnimals() {

    if (!("speechSynthesis" in window)) {
        console.error("Speech synthesis is not supported!");
        return;
    }

    stopAllAnimals();

    const repeatCount = Number(
        document.getElementById("animalRepeatCount")?.value || 1
    );

    animalSequenceRunning = true;

    const currentToken = animalSequenceToken;

    let currentIndex = 0;
    let currentRepeat = 1;

    function speakNextAnimal() {

        if (!animalSequenceRunning ||
            currentToken !== animalSequenceToken) {
            return;
        }

        const animal = animalsData[currentIndex];

        document.querySelectorAll(".animal-card").forEach(card => {
            card.classList.remove("active-animal");
        });

        const activeCard = document.querySelector(
            `.animal-card[data-animal-index="${currentIndex}"]`
        );

        if (activeCard) {
            activeCard.classList.add("active-animal");

            activeCard.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
        }

        const utterance = new SpeechSynthesisUtterance(animal.name);

        utterance.lang = "en-US";
        utterance.rate = 0.85;
        utterance.pitch = 1.15;

        utterance.onend = async () => {

            if (!animalSequenceRunning ||
                currentToken !== animalSequenceToken) {
                return;
            }

            await saveAnimalProgress(animal);

            if (!animalSequenceRunning ||
                currentToken !== animalSequenceToken) {
                return;
            }

            currentIndex++;

            if (currentIndex >= animalsData.length) {

                currentIndex = 0;
                currentRepeat++;

                if (currentRepeat > repeatCount) {
                    stopAllAnimals();
                    return;
                }
            }

            setTimeout(speakNextAnimal, 450);
        };

        utterance.onerror = (event) => {
            console.error("Animal audio error:", event.error);
            stopAllAnimals();
        };

        window.speechSynthesis.speak(utterance);
    }

    speakNextAnimal();
}

// =====================================
// STOP ANIMAL AUDIO
// =====================================

function stopAllAnimals() {

    animalSequenceRunning = false;
    animalSequenceToken++;

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    document.querySelectorAll(".animal-card").forEach(card => {
        card.classList.remove("active-animal");
    });
}

// =====================================
// INITIALIZE
// =====================================

document.addEventListener("DOMContentLoaded", displayAnimals);

window.animalsData = animalsData;
window.displayAnimals = displayAnimals;
window.playAllAnimals = playAllAnimals;
window.stopAllAnimals = stopAllAnimals;
