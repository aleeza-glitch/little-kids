
// =============================================
// LITTLE KIDS - FUN ACTIVITIES
// WITH MONGODB PROGRESS INTEGRATION
// =============================================

const games = [
    {
        id: "alphabet",
        title: "Alphabet Quiz",
        emoji: "🔤",
        description: "Learn your ABCs!"
    },
    {
        id: "number",
        title: "Number Quiz",
        emoji: "🔢",
        description: "Test your counting skills!"
    },
    {
        id: "animal",
        title: "Animal Guessing",
        emoji: "🐾",
        description: "Guess the animal!"
    },
    {
        id: "fruit",
        title: "Fruit Quiz",
        emoji: "🍎",
        description: "Recognize yummy fruits!"
    },
    {
        id: "color",
        title: "Color Guessing",
        emoji: "🎨",
        description: "Find the right color!"
    },
    {
        id: "brain",
        title: "Brain Challenge",
        emoji: "🧠",
        description: "Complete the pattern!"
    }
];

const gamesGrid = document.getElementById("gamesGrid");
const gamePlayArea = document.getElementById("gamePlayArea");

// =============================================
// DISPLAY GAMES
// =============================================

function displayGames() {
    gamesGrid.innerHTML = "";

    games.forEach(game => {
        const card = document.createElement("button");
        card.className = "game-card";
        card.type = "button";

        card.innerHTML = `
            <span class="game-emoji">${game.emoji}</span>
            <h3>${game.title}</h3>
            <p>${game.description}</p>
            <strong>Play Now ▶</strong>
        `;

        card.addEventListener("click", () => {
            openGame(game.id);
        });

        gamesGrid.appendChild(card);
    });
}

// =============================================
// GAME NAVIGATION
// =============================================

function gameHeader(title) {
    return `
        <button class="game-back-button" onclick="backToGames()">
            ← Back to Games
        </button>
        <h2>${title}</h2>
    `;
}

function backToGames() {
    gamePlayArea.hidden = true;
    gamePlayArea.innerHTML = "";
    gamesGrid.hidden = false;
}

function openGame(gameId) {
    gamesGrid.hidden = true;
    gamePlayArea.hidden = false;

    const gameFunctions = {
        alphabet: startAlphabetQuiz,
        number: startNumberQuiz,
        animal: startAnimalQuiz,
        fruit: startFruitQuiz,
        color: startColorQuiz,
        brain: startBrainChallenge
    };

    if (gameFunctions[gameId]) {
        gameFunctions[gameId]();
    }
}

// =============================================
// QUIZ SYSTEM + MONGODB PROGRESS
// =============================================

function createQuiz(questions, title, gameId) {

    let current = 0;
    let score = 0;
    let isSaving = false;

    // Save completed game to MongoDB
    async function finishGame() {

        if (isSaving) return;

        isSaving = true;

        gamePlayArea.innerHTML = `
            ${gameHeader("🏆 Game Completed!")}
            <h2>Well Done! 🎉</h2>

            <p style="font-size:25px">
                Your Score: ${score} / ${questions.length} ⭐
            </p>

            <p>Saving your progress...</p>
        `;

        let saveMessage = "";

        try {

            if (typeof window.completeLesson === "function") {

                await window.completeLesson(
                    `fun-${gameId}`,
                    title,
                    "Fun Activities",
                    { silentReward: true }
                );

                saveMessage = "Your progress has been saved! ⭐";

            } else {

                saveMessage = "Progress system is not available.";

                console.error("completeLesson() is not available!");

            }

        } catch (error) {

            console.error("Game progress error:", error);

            saveMessage = "Progress could not be saved. Please try again later.";

        }

        gamePlayArea.innerHTML = `
            ${gameHeader("🏆 Game Completed!")}

            <h2>Well Done! 🎉</h2>

            <p style="font-size:25px">
                Your Score: ${score} / ${questions.length} ⭐
            </p>

            <p>Keep learning and playing!</p>

            <p class="game-feedback">
                ${saveMessage}
            </p>

            <button onclick="backToGames()">
                Play More Games
            </button>

            <button onclick="restartCurrentGame()">
                Play Again
            </button>
        `;
    }

    // Display question
    function render() {

        if (current >= questions.length) {
            finishGame();
            return;
        }

        const q = questions[current];

        gamePlayArea.innerHTML = `
            ${gameHeader(title)}

            <p>Question ${current + 1} of ${questions.length}</p>

            <h1 style="font-size:65px; margin:25px">
                ${q.emoji || ""}
            </h1>

            <h3>${q.question}</h3>

            <div class="game-options">
                ${q.options.map(option => `
                    <button class="quiz-option">
                        ${option}
                    </button>
                `).join("")}
            </div>

            <p class="game-feedback" id="gameFeedback">
                Choose your answer! 😊
            </p>
        `;

        const buttons = gamePlayArea.querySelectorAll(".quiz-option");

        buttons.forEach(button => {

            button.addEventListener("click", () => {
                checkAnswer(button.textContent.trim());
            });

        });
    }

    // Check answer
    function checkAnswer(answer) {

        const q = questions[current];

        const feedback = document.getElementById("gameFeedback");

        const buttons = gamePlayArea.querySelectorAll(".quiz-option");

        buttons.forEach(button => {
            button.disabled = true;
        });

        if (answer === q.answer) {

            score++;

            feedback.textContent = "Correct Answer! Amazing! ⭐";

            feedback.style.color = "green";

        } else {

            feedback.textContent = `Good Try! Correct answer: ${q.answer}`;

            feedback.style.color = "red";

        }

        setTimeout(() => {

            current++;

            render();

        }, 1300);
    }

    // Restart current game
    window.restartCurrentGame = () => {
        createQuiz(questions, title, gameId);
    };

    render();
}

// =============================================
// 1. ALPHABET QUIZ
// =============================================

function startAlphabetQuiz() {

    const questions = [
        {
            emoji: "🍎",
            question: "A is for?",
            options: ["Apple", "Ball", "Cat"],
            answer: "Apple"
        },
        {
            emoji: "🐱",
            question: "Which letter starts Cat?",
            options: ["A", "C", "D"],
            answer: "C"
        },
        {
            emoji: "🐘",
            question: "Which letter starts Elephant?",
            options: ["E", "B", "F"],
            answer: "E"
        },
        {
            emoji: "🐶",
            question: "Which letter starts Dog?",
            options: ["C", "D", "G"],
            answer: "D"
        }
    ];

    createQuiz(questions, "🔤 Alphabet Quiz", "alphabet");
}

// =============================================
// 2. NUMBER QUIZ
// =============================================

function startNumberQuiz() {

    const questions = [
        {
            emoji: "🍎 🍎",
            question: "How many apples?",
            options: ["1", "2", "3"],
            answer: "2"
        },
        {
            emoji: "⭐ ⭐ ⭐",
            question: "How many stars?",
            options: ["2", "3", "4"],
            answer: "3"
        },
        {
            emoji: "🦋 🦋 🦋 🦋",
            question: "How many butterflies?",
            options: ["3", "4", "5"],
            answer: "4"
        },
        {
            emoji: "🐥",
            question: "How many chicks?",
            options: ["1", "2", "3"],
            answer: "1"
        }
    ];

    createQuiz(questions, "🔢 Number Quiz", "number");
}

// =============================================
// 3. ANIMAL GUESSING
// =============================================

function startAnimalQuiz() {

    const questions = [
        {
            emoji: "🦁",
            question: "Which animal is this?",
            options: ["Lion", "Tiger", "Cat"],
            answer: "Lion"
        },
        {
            emoji: "🐘",
            question: "Which animal has a long trunk?",
            options: ["Dog", "Elephant", "Rabbit"],
            answer: "Elephant"
        },
        {
            emoji: "🐵",
            question: "Which animal is this?",
            options: ["Monkey", "Bear", "Fox"],
            answer: "Monkey"
        },
        {
            emoji: "🦒",
            question: "Which animal has a long neck?",
            options: ["Zebra", "Giraffe", "Tiger"],
            answer: "Giraffe"
        }
    ];

    createQuiz(questions, "🐾 Animal Guessing", "animal");
}

// =============================================
// 4. FRUIT QUIZ
// =============================================

function startFruitQuiz() {

    const questions = [
        {
            emoji: "🍌",
            question: "Which fruit is yellow?",
            options: ["Apple", "Banana", "Grapes"],
            answer: "Banana"
        },
        {
            emoji: "🍉",
            question: "Which fruit is this?",
            options: ["Watermelon", "Mango", "Pear"],
            answer: "Watermelon"
        },
        {
            emoji: "🥭",
            question: "Which fruit is this?",
            options: ["Orange", "Peach", "Mango"],
            answer: "Mango"
        },
        {
            emoji: "🍍",
            question: "Which fruit has a spiky outside?",
            options: ["Pineapple", "Cherry", "Apple"],
            answer: "Pineapple"
        }
    ];

    createQuiz(questions, "🍎 Fruit Quiz", "fruit");
}

// =============================================
// 5. COLOR GUESSING
// =============================================

function startColorQuiz() {

    const questions = [
        {
            emoji: "🔴",
            question: "What color is this?",
            options: ["Red", "Blue", "Green"],
            answer: "Red"
        },
        {
            emoji: "🔵",
            question: "What color is this?",
            options: ["Yellow", "Blue", "Pink"],
            answer: "Blue"
        },
        {
            emoji: "🟡",
            question: "What color is this?",
            options: ["Purple", "Orange", "Yellow"],
            answer: "Yellow"
        },
        {
            emoji: "🟢",
            question: "What color is this?",
            options: ["Green", "Red", "Black"],
            answer: "Green"
        }
    ];

    createQuiz(questions, "🎨 Color Guessing", "color");
}

// =============================================
// 6. BRAIN CHALLENGE
// =============================================

function startBrainChallenge() {

    const questions = [
        {
            emoji: "🐶 🐱 🐶 🐱 ❓",
            question: "What comes next?",
            options: ["🐶", "🐱", "🐰"],
            answer: "🐶"
        },
        {
            emoji: "⭐ 🌙 ⭐ 🌙 ❓",
            question: "What comes next?",
            options: ["☀️", "⭐", "🌙"],
            answer: "⭐"
        },
        {
            emoji: "🍎 🍌 🍎 🍌 ❓",
            question: "What comes next?",
            options: ["🍇", "🍎", "🍌"],
            answer: "🍎"
        },
        {
            emoji: "🔴 🔵 🔴 🔵 ❓",
            question: "What comes next?",
            options: ["🟢", "🔴", "🟡"],
            answer: "🔴"
        }
    ];

    createQuiz(questions, "🧠 Brain Challenge", "brain");
}

// =============================================
// START GAMES
// =============================================

document.addEventListener("DOMContentLoaded", () => {
    displayGames();
});

// Make functions available globally
window.openGame = openGame;
window.backToGames = backToGames;
