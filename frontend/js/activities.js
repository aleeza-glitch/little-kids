
 // =====================================
 // LITTLE KIDS - ACTIVITIES & DATABASE PROGRESS
 // STAR REWARDS + ACHIEVEMENT POPUPS
 // =====================================


 // =====================================
 // 1. DATABASE ACTIVITY PROGRESS SYSTEM
 // =====================================

const completedActivitiesThisSession = new Set();
const activitySaveRequests = new Map();

async function saveActivityProgress(activityId, activityName) {

    if (completedActivitiesThisSession.has(activityId)) {
        return {
            success: true,
            alreadyCompleted: true,
            unlockedAchievements: []
        };
    }

    if (activitySaveRequests.has(activityId)) {
        return activitySaveRequests.get(activityId);
    }

    const saveRequest = (async () => {

        const token = localStorage.getItem("littleKidsToken");
        const savedProfile = localStorage.getItem("littleKidsProfile");

        if (!token || !savedProfile) {
            alert("Please login and select a child profile first.");
            return { success: false };
        }

        let child;

        try {
            child = JSON.parse(savedProfile);
        } catch (error) {
            console.error("Child profile error:", error);
            return { success: false };
        }

        if (!child.childId) {
            alert("Please select a child profile first.");
            return { success: false };
        }

        try {

            const response = await fetch(
                "http://localhost:5000/api/progress/activity",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        childId: child.childId,
                        activityId: activityId,
                        activityName: activityName,
                        category: "Fun Activities",
                        starsEarned: 1,
                        durationMinutes: 0
                    })
                }
            );

            const result = await response.json();

            if (response.ok) {

                completedActivitiesThisSession.add(activityId);

                console.log(
                    "Activity progress saved:",
                    activityName
                );

                return result;
            }

            if (response.status === 409) {

                completedActivitiesThisSession.add(activityId);

                return {
                    success: false,
                    alreadyCompleted: true,
                    unlockedAchievements: [],
                    message: result.message
                };
            }

            console.error("Activity save failed:", result);

            alert(
                result.message ||
                "Activity progress could not be saved. Please try again."
            );

            return { success: false };

        } catch (error) {

            console.error("Activity API error:", error);

            alert("Unable to connect to the server.");

            return { success: false };
        }

    })();

    activitySaveRequests.set(activityId, saveRequest);

    try {
        return await saveRequest;
    } finally {
        activitySaveRequests.delete(activityId);
    }
}

window.saveActivityProgress = saveActivityProgress;


// =====================================
// 2. ACTIVITIES DATA
// =====================================

const activities = [
    {
        id: "drawing",
        title: "Drawing Board",
        emoji: "🎨",
        description: "Draw beautiful pictures!"
    },
    {
        id: "matching",
        title: "Matching Game",
        emoji: "🧩",
        description: "Match the correct objects!"
    },
    {
        id: "memory",
        title: "Memory Game",
        emoji: "🧠",
        description: "Find matching pairs!"
    },
    {
        id: "counting",
        title: "Counting Activity",
        emoji: "🔢",
        description: "Count the objects!"
    },
    {
        id: "colors",
        title: "Color Challenge",
        emoji: "🌈",
        description: "Learn and identify colors!"
    },
    {
        id: "puzzle",
        title: "Simple Puzzles",
        emoji: "🧩",
        description: "Complete the patterns!"
    }
];

const activitiesGrid = document.getElementById("activitiesGrid");
const activityPlayArea = document.getElementById("activityPlayArea");


// =====================================
// 3. DISPLAY ACTIVITIES
// =====================================

function displayActivities() {

    if (!activitiesGrid) {
        console.error("activitiesGrid element not found.");
        return;
    }

    activitiesGrid.innerHTML = "";

    activities.forEach(activity => {

        const card = document.createElement("button");

        card.className = "activity-card";
        card.type = "button";

        card.innerHTML = `
            <span class="activity-emoji">${activity.emoji}</span>
            <h3>${activity.title}</h3>
            <p>${activity.description}</p>
            <strong>Let's Play! ▶</strong>
        `;

        card.addEventListener("click", () => {
            openActivity(activity.id);
        });

        activitiesGrid.appendChild(card);
    });
}


// =====================================
// 4. OPEN ACTIVITY
// =====================================

function openActivity(activityId) {

    const activity = activities.find(
        item => item.id === activityId
    );

    if (!activity || !activityPlayArea || !activitiesGrid) {
        return;
    }

    activitiesGrid.hidden = true;
    activityPlayArea.hidden = false;

    const games = {
        drawing: showDrawing,
        matching: showMatching,
        memory: showMemory,
        counting: showCounting,
        colors: showColors,
        puzzle: showPuzzle
    };

    games[activityId]();
}


// =====================================
// 5. BACK TO ACTIVITIES
// =====================================

function backToActivities() {

    if (!activityPlayArea || !activitiesGrid) return;

    activityPlayArea.hidden = true;
    activityPlayArea.innerHTML = "";

    activitiesGrid.hidden = false;
}


// =====================================
// 6. ACTIVITY HEADER
// =====================================

function activityHeader(title) {

    return `
        <button
            class="activity-back-button"
            onclick="backToActivities()">

            ← Back to Activities

        </button>

        <h2>${title}</h2>
    `;
}


// =====================================
// 7. COMMON COMPLETION + REWARD SYSTEM
// =====================================

const activityRewardRequests = new Map();

async function showActivityCompletion(
    activityId,
    activityName,
    title,
    message
) {

    if (activityRewardRequests.has(activityId)) {
        return activityRewardRequests.get(activityId);
    }

    const completionRequest = (async () => {

        const result = await saveActivityProgress(
            activityId,
            activityName
        );

        if (
            !result ||
            (!result.success && !result.alreadyCompleted)
        ) {

            activityPlayArea.innerHTML = `
                ${activityHeader(title)}

                <h1>🎉</h1>

                <h2>${message}</h2>

                <p>
                    Your activity is complete, but progress
                    could not be saved yet.
                </p>

                <button id="retryActivitySave">
                    Try Saving Again
                </button>

                <button onclick="backToActivities()">
                    Back to Activities
                </button>
            `;

            document
                .getElementById("retryActivitySave")
                .addEventListener("click", () => {

                    showActivityCompletion(
                        activityId,
                        activityName,
                        title,
                        message
                    );
                });

            return;
        }

        // UPDATE STAR BADGE
        if (
            result.progress &&
            typeof window.updateProgressBadge === "function"
        ) {

            window.updateProgressBadge(
                result.progress.totalStars
            );
        }

        // SHOW NEW ACHIEVEMENTS
        const unlockedAchievements =
            result.alreadyCompleted
                ? []
                : (result.unlockedAchievements || []);

        if (
            typeof window.showAchievementReward === "function"
        ) {

            unlockedAchievements.forEach((achievement, index) => {

                window.showAchievementReward(
                    achievement,
                    index * 3500
                );

            });
        }

        // FINAL COMPLETION SCREEN
        activityPlayArea.innerHTML = `

            ${activityHeader(title)}

            <div class="activity-completion">

                <h1>🎉🌟🎉</h1>

                <h2>${message}</h2>

                <h2>⭐ Amazing Work! ⭐</h2>

                <p>
                    You completed this activity successfully!
                </p>

                <p>
                    Your progress has been saved! 💖
                </p>

                <h1>🏆</h1>

                <button onclick="backToActivities()">
                    Play More Games 🎮
                </button>

            </div>
        `;

    })();

    activityRewardRequests.set(activityId, completionRequest);

    try {
        return await completionRequest;
    } finally {
        activityRewardRequests.delete(activityId);
    }
}


// =====================================
// 8. DRAWING BOARD
// =====================================

function showDrawing() {

    activityPlayArea.innerHTML = `

        ${activityHeader("🎨 Drawing Board")}

        <p>Use your finger or mouse to draw!</p>

        <div>

            <label for="brushColor">Choose Color:</label>

            <input
                type="color"
                id="brushColor"
                value="#7545c8"
            >

            <label for="brushSize">Brush Size:</label>

            <input
                type="range"
                id="brushSize"
                min="2"
                max="25"
                value="6"
            >

        </div>

        <canvas
            id="drawingCanvas"
            class="drawing-canvas">
        </canvas>

        <button id="clearDrawing">
            Clear Drawing 🧹
        </button>

        <button id="finishDrawing">
            Finish Drawing ⭐
        </button>

        <p class="activity-feedback" id="drawingFeedback">
            Happy Drawing!
        </p>
    `;

    const canvas = document.getElementById("drawingCanvas");
    const ctx = canvas.getContext("2d");

    let drawing = false;
    let hasDrawn = false;

    function resizeCanvas() {

        const rect = canvas.getBoundingClientRect();

        const pixelRatio = window.devicePixelRatio || 1;

        canvas.width = rect.width * pixelRatio;
        canvas.height = rect.height * pixelRatio;

        ctx.setTransform(
            pixelRatio,
            0,
            0,
            pixelRatio,
            0,
            0
        );
    }

    resizeCanvas();

    function getPosition(event) {

        const rect = canvas.getBoundingClientRect();

        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };
    }

    canvas.addEventListener("pointerdown", event => {

        drawing = true;
        hasDrawn = true;

        canvas.setPointerCapture(event.pointerId);

        const pos = getPosition(event);

        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    });

    canvas.addEventListener("pointermove", event => {

        if (!drawing) return;

        const pos = getPosition(event);

        ctx.strokeStyle =
            document.getElementById("brushColor").value;

        ctx.lineWidth =
            document.getElementById("brushSize").value;

        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    });

    canvas.addEventListener("pointerup", () => {
        drawing = false;
    });

    canvas.addEventListener("pointercancel", () => {
        drawing = false;
    });

    document
        .getElementById("clearDrawing")
        .addEventListener("click", () => {

            ctx.clearRect(
                0,
                0,
                canvas.width,
                canvas.height
            );

            hasDrawn = false;

            document.getElementById(
                "drawingFeedback"
            ).textContent = "Canvas cleared! Draw again 😊";
        });

    document
        .getElementById("finishDrawing")
        .addEventListener("click", async () => {

            if (!hasDrawn) {

                document.getElementById(
                    "drawingFeedback"
                ).textContent =
                    "Please draw something first! 🎨";

                return;
            }

            await showActivityCompletion(
                "drawing",
                "Drawing Board",
                "🎉 Drawing Complete!",
                "Beautiful Drawing! Great Job! 🎨"
            );
        });
}


// =====================================
// 9. MATCHING GAME
// =====================================

function showMatching() {

    const questions = [
        {
            emoji: "🐱",
            answer: "Cat",
            options: ["Dog", "Cat", "Lion"]
        },
        {
            emoji: "🍎",
            answer: "Apple",
            options: ["Banana", "Mango", "Apple"]
        },
        {
            emoji: "🐟",
            answer: "Fish",
            options: ["Fish", "Bird", "Rabbit"]
        }
    ];

    let current = 0;
    let completionStarted = false;

    function render() {

        if (current >= questions.length) {

            if (!completionStarted) {

                completionStarted = true;

                showActivityCompletion(
                    "matching",
                    "Matching Game",
                    "🎉 Matching Complete!",
                    "Wonderful Work! You matched all the objects! ⭐"
                );
            }

            return;
        }

        const q = questions[current];

        activityPlayArea.innerHTML = `

            ${activityHeader("🧩 Matching Game")}

            <p>Choose the correct name for this picture.</p>

            <h1 style="font-size:90px">
                ${q.emoji}
            </h1>

            <div class="activity-options">

                ${q.options.map(option => `
                    <button onclick="checkMatching('${option}')">
                        ${option}
                    </button>
                `).join("")}

            </div>

            <p class="activity-feedback" id="matchFeedback">
                Question ${current + 1} of ${questions.length}
            </p>
        `;
    }

    window.checkMatching = function(answer) {

        if (current >= questions.length || completionStarted) return;

        const q = questions[current];

        const feedback = document.getElementById("matchFeedback");

        if (answer === q.answer) {

            feedback.textContent = "Correct! Great Job! ⭐";
            feedback.style.color = "green";

            current++;

            setTimeout(render, 900);

        } else {

            feedback.textContent = "Try Again! 😊";
            feedback.style.color = "red";
        }
    };

    render();
}


// =====================================
// 10. MEMORY GAME
// =====================================

function showMemory() {

    const symbols = ["🐱", "🐶", "🍎", "🍌"];

    let cards = [...symbols, ...symbols].map(
        (symbol, index) => ({
            id: index,
            symbol,
            matched: false,
            revealed: false
        })
    );

    cards.sort(() => Math.random() - 0.5);

    let firstCard = null;
    let locked = false;
    let matches = 0;
    let completionStarted = false;

    function render() {

        activityPlayArea.innerHTML = `

            ${activityHeader("🧠 Memory Game")}

            <p>Find two matching pictures!</p>

            <div class="activity-options" id="memoryCards">

                ${cards.map(card => `

                    <button
                        style="
                            font-size:35px;
                            width:90px;
                            height:90px;
                            background:${card.matched ? '#b8edbd' : '#8054d9'}
                        "
                        onclick="flipMemoryCard(${card.id})">

                        ${card.revealed || card.matched
                            ? card.symbol
                            : "❔"}

                    </button>

                `).join("")}

            </div>

            <p class="activity-feedback">
                Matches: ${matches} / ${symbols.length}
            </p>
        `;
    }

    window.flipMemoryCard = function(id) {

        if (locked || completionStarted) return;

        const card = cards.find(item => item.id === id);

        if (!card || card.revealed || card.matched) return;

        card.revealed = true;

        if (!firstCard) {

            firstCard = card;

            render();

            return;
        }

        const secondCard = card;

        render();

        if (firstCard.symbol === secondCard.symbol) {

            firstCard.matched = true;
            secondCard.matched = true;

            firstCard = null;

            matches++;

            setTimeout(async () => {

                if (matches === symbols.length) {

                    completionStarted = true;

                    await showActivityCompletion(
                        "memory",
                        "Memory Game",
                        "🎉 You Won!",
                        "Amazing Memory! You found all matching pairs! ⭐"
                    );

                } else {

                    render();
                }

            }, 600);

        } else {

            locked = true;

            const previousCard = firstCard;

            setTimeout(() => {

                previousCard.revealed = false;
                secondCard.revealed = false;

                firstCard = null;

                locked = false;

                render();

            }, 1000);
        }
    };

    render();
}


// =====================================
// 11. COUNTING ACTIVITY
// =====================================

function showCounting() {

    const questions = [
        { emoji: "🍎", count: 3 },
        { emoji: "⭐", count: 5 },
        { emoji: "🦋", count: 2 },
        { emoji: "🐟", count: 4 }
    ];

    let current = 0;
    let completionStarted = false;

    function render() {

        if (current >= questions.length) {

            if (!completionStarted) {

                completionStarted = true;

                showActivityCompletion(
                    "counting",
                    "Counting Activity",
                    "🎉 Counting Complete!",
                    "Excellent Counting! You completed all questions! ⭐"
                );
            }

            return;
        }

        const q = questions[current];

        activityPlayArea.innerHTML = `

            ${activityHeader("🔢 Counting Activity")}

            <p>Count the objects and choose the correct number.</p>

            <h1 style="font-size:65px; line-height:1.7">
                ${Array(q.count).fill(q.emoji).join(" ")}
            </h1>

            <div class="activity-options">

                ${[1, 2, 3, 4, 5, 6].map(number => `
                    <button onclick="checkCounting(${number})">
                        ${number}
                    </button>
                `).join("")}

            </div>

            <p class="activity-feedback" id="countFeedback">
                Question ${current + 1} of ${questions.length}
            </p>
        `;
    }

    window.checkCounting = function(number) {

        if (current >= questions.length || completionStarted) return;

        const feedback = document.getElementById("countFeedback");

        if (number === questions[current].count) {

            feedback.textContent = "Correct! Well Done! ⭐";
            feedback.style.color = "green";

            current++;

            setTimeout(render, 900);

        } else {

            feedback.textContent = "Let's count again! 😊";
            feedback.style.color = "red";
        }
    };

    render();
}


// =====================================
// 12. COLOR CHALLENGE
// =====================================

function showColors() {

    const questions = [
        { name: "Red", color: "#ff3333" },
        { name: "Blue", color: "#3399ff" },
        { name: "Yellow", color: "#ffdd33" },
        { name: "Green", color: "#33bb66" }
    ];

    let current = 0;
    let completionStarted = false;

    function render() {

        if (current >= questions.length) {

            if (!completionStarted) {

                completionStarted = true;

                showActivityCompletion(
                    "colors",
                    "Color Challenge",
                    "🌈 Color Challenge Complete!",
                    "You Know Your Colors! Fantastic Work! ⭐"
                );
            }

            return;
        }

        const q = questions[current];

        activityPlayArea.innerHTML = `

            ${activityHeader("🌈 Color Challenge")}

            <p>Which color is this?</p>

            <div style="
                width:150px;
                height:150px;
                border-radius:50%;
                background:${q.color};
                margin:25px auto;
                border:5px solid #eee;
            "></div>

            <div class="activity-options">

                ${["Red", "Blue", "Yellow", "Green"].map(name => `
                    <button onclick="checkColor('${name}')">
                        ${name}
                    </button>
                `).join("")}

            </div>

            <p class="activity-feedback" id="colorFeedback">
                Question ${current + 1} of ${questions.length}
            </p>
        `;
    }

    window.checkColor = function(name) {

        if (current >= questions.length || completionStarted) return;

        const feedback = document.getElementById("colorFeedback");

        if (name === questions[current].name) {

            feedback.textContent = "Correct Color! 🌟";
            feedback.style.color = "green";

            current++;

            setTimeout(render, 900);

        } else {

            feedback.textContent = "Try another color! 😊";
            feedback.style.color = "red";
        }
    };

    render();
}


// =====================================
// 13. SIMPLE PUZZLES
// =====================================

function showPuzzle() {

    const questions = [
        {
            sequence: "🐶 🐱 🐶 🐱 ❓",
            answer: "🐶",
            options: ["🐶", "🐱", "🐰"]
        },
        {
            sequence: "🍎 🍌 🍎 🍌 ❓",
            answer: "🍎",
            options: ["🍇", "🍎", "🍌"]
        },
        {
            sequence: "⭐ 🌙 ⭐ 🌙 ❓",
            answer: "⭐",
            options: ["☀️", "🌙", "⭐"]
        }
    ];

    let current = 0;
    let completionStarted = false;

    function render() {

        if (current >= questions.length) {

            if (!completionStarted) {

                completionStarted = true;

                showActivityCompletion(
                    "puzzle",
                    "Simple Puzzles",
                    "🎉 Puzzle Complete!",
                    "You Solved Every Puzzle! You are a Little Genius! 🏆"
                );
            }

            return;
        }

        const q = questions[current];

        activityPlayArea.innerHTML = `

            ${activityHeader("🧩 Simple Puzzles")}

            <p>Look at the pattern. What comes next?</p>

            <h1 style="font-size:45px; margin:30px 0">
                ${q.sequence}
            </h1>

            <div class="activity-options">

                ${q.options.map(option => `
                    <button
                        style="font-size:35px"
                        onclick="checkPuzzle('${option}')">

                        ${option}

                    </button>
                `).join("")}

            </div>

            <p class="activity-feedback" id="puzzleFeedback">
                Puzzle ${current + 1} of ${questions.length}
            </p>
        `;
    }

    window.checkPuzzle = function(answer) {

        if (current >= questions.length || completionStarted) return;

        const feedback = document.getElementById("puzzleFeedback");

        if (answer === questions[current].answer) {

            feedback.textContent = "Correct! Super Smart! ⭐";
            feedback.style.color = "green";

            current++;

            setTimeout(render, 900);

        } else {

            feedback.textContent = "Think Again! 😊";
            feedback.style.color = "red";
        }
    };

    render();
}


// =====================================
// 14. START ACTIVITIES
// =====================================

document.addEventListener("DOMContentLoaded", () => {
    displayActivities();
});

window.openActivity = openActivity;
window.backToActivities = backToActivities;
