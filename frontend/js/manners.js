
// =============================================
// LITTLE KIDS - GOOD MANNERS WITH ANIMATED STORIES
// FRONTEND + MONGODB PROGRESS INTEGRATION
// =============================================

const mannersLessons = [

    {
        id: "please-thankyou",
        title: "Please & Thank You",
        emoji: "🙏",
        color: "#FFE4A8",
        description: "Learn to say Please and Thank You.",
        scenes: [
            {
                characters: ["👧", "🍎"],
                text: "Sara wants an apple. She asks her mother for one.",
                voice: "Sara wants an apple. She asks her mother for one."
            },
            {
                characters: ["👧", "👩", "🍎"],
                text: "Sara says, Please may I have an apple?",
                voice: "Sara says, Please may I have an apple?"
            },
            {
                characters: ["👧", "👩", "🍎", "❤️"],
                text: "Her mother gives her an apple. Sara says, Thank you!",
                voice: "Her mother gives her an apple. Sara says, Thank you! Always say please when asking and thank you when receiving."
            }
        ],
        question: "What should we say when someone gives us something?",
        options: ["Go away", "Thank you", "Nothing"],
        answer: "Thank you"
    },

    {
        id: "saying-sorry",
        title: "Saying Sorry",
        emoji: "🥺",
        color: "#F9D5E5",
        description: "Learn to say sorry when you make a mistake.",
        scenes: [
            {
                characters: ["👦", "🧸"],
                text: "Ali is playing with his friend and accidentally breaks his toy.",
                voice: "Ali is playing with his friend and accidentally breaks his friend's toy."
            },
            {
                characters: ["👦", "👧", "💔"],
                text: "His friend feels sad. Ali understands that he made a mistake.",
                voice: "His friend feels sad. Ali understands that he made a mistake."
            },
            {
                characters: ["👦", "👧", "❤️"],
                text: "Ali says, I am sorry. He helps fix the toy.",
                voice: "Ali says, I am sorry. He helps fix the toy. Saying sorry shows that we care about others."
            }
        ],
        question: "What should we say after making a mistake?",
        options: ["I am sorry", "Thank you", "Goodbye"],
        answer: "I am sorry"
    },

    {
        id: "sharing-toys",
        title: "Sharing Toys",
        emoji: "🧸",
        color: "#D7F5DC",
        description: "Learn to share and play together.",
        scenes: [
            {
                characters: ["👦", "🚗"],
                text: "Ahmed is playing with his favourite toy car.",
                voice: "Ahmed is playing with his favourite toy car."
            },
            {
                characters: ["👧", "👦", "🚗"],
                text: "His friend wants to play too. Ahmed decides to share.",
                voice: "His friend wants to play too. Ahmed decides to share his toy."
            },
            {
                characters: ["👦", "👧", "🚗", "😊"],
                text: "They play together and have lots of fun!",
                voice: "They play together and have lots of fun. Sharing makes everyone happy!"
            }
        ],
        question: "What should we do with our toys?",
        options: ["Hide them", "Share them", "Break them"],
        answer: "Share them"
    },

    {
        id: "washing-hands",
        title: "Washing Hands",
        emoji: "🧼",
        color: "#D7EEFF",
        description: "Learn to keep your hands clean.",
        scenes: [
            {
                characters: ["👧", "🍪"],
                text: "Mia wants to eat a snack after playing outside.",
                voice: "Mia wants to eat a snack after playing outside."
            },
            {
                characters: ["👧", "🚰", "🧼"],
                text: "First, she washes her hands with soap and water.",
                voice: "First, she washes her hands with soap and water. She rubs her hands carefully."
            },
            {
                characters: ["👧", "✨", "🍎"],
                text: "Her hands are clean! Now she can enjoy her snack.",
                voice: "Her hands are clean! Now she can enjoy her snack. Always wash your hands before eating."
            }
        ],
        question: "What should we use to wash our hands?",
        options: ["Mud", "Soap and water", "Paint"],
        answer: "Soap and water"
    },

    {
        id: "respect-elders",
        title: "Respect Elders",
        emoji: "👵",
        color: "#E9DEFF",
        description: "Learn to be kind and respectful to elders.",
        scenes: [
            {
                characters: ["👦", "👵"],
                text: "Hamza sees his grandmother entering the room.",
                voice: "Hamza sees his grandmother entering the room."
            },
            {
                characters: ["👦", "👵", "❤️"],
                text: "He greets her politely and offers to help her.",
                voice: "He greets her politely and offers to help her."
            },
            {
                characters: ["👦", "👵", "😊"],
                text: "His grandmother smiles. Hamza learns to respect and care for elders.",
                voice: "His grandmother smiles. Hamza learns to respect and care for elders. We should always speak kindly to older people."
            }
        ],
        question: "How should we treat our elders?",
        options: ["Rudely", "With respect", "Ignore them"],
        answer: "With respect"
    },

    {
        id: "excuse-me",
        title: "Saying Excuse Me",
        emoji: "🙋",
        color: "#FFF0C9",
        description: "Learn when to say Excuse Me.",
        scenes: [
            {
                characters: ["👦", "👩"],
                text: "Usman wants to ask his teacher a question.",
                voice: "Usman wants to ask his teacher a question."
            },
            {
                characters: ["👦", "👩", "🙋"],
                text: "His teacher is talking. Usman politely says, Excuse me.",
                voice: "His teacher is talking. Usman politely says, Excuse me."
            },
            {
                characters: ["👦", "👩", "⭐"],
                text: "The teacher listens to him. Usman learns to use polite words.",
                voice: "The teacher listens to him. Usman learns to use polite words. We say excuse me when we need someone's attention."
            }
        ],
        question: "What should we say when we need someone's attention?",
        options: ["Excuse me", "Be quiet", "Go away"],
        answer: "Excuse me"
    }
];


// =============================================
// ELEMENTS AND CURRENT LESSON
// =============================================

let currentManner = null;
let currentSceneIndex = 0;
let currentMannerQuiz = false;
let mannerSpeechToken = 0;

const mannersGrid = document.getElementById("mannersGrid");
const mannerPlayArea = document.getElementById("mannerPlayArea");


// =============================================
// DISPLAY ALL MANNERS
// =============================================

function displayManners() {

    if (!mannersGrid) return;

    mannersGrid.innerHTML = "";

    mannersLessons.forEach((manner, index) => {

        const card = document.createElement("div");

        card.className = "manner-card";
        card.style.setProperty("--card-color", manner.color);
        card.style.animationDelay = `${index * 0.12}s`;

        card.innerHTML = `
            <div class="manner-card-emoji">${manner.emoji}</div>
            <h3>${manner.title}</h3>
            <p>${manner.description}</p>
            <button class="manner-start-btn" type="button">
                Let's Learn! <span>✨</span>
            </button>
        `;

        card.querySelector("button").addEventListener("click", () => {
            startMannerLesson(manner.id);
        });

        mannersGrid.appendChild(card);
    });
}


// =============================================
// START A STORY
// =============================================

function startMannerLesson(id) {

    const selected = mannersLessons.find(item => item.id === id);

    if (!selected) return;

    stopMannerStory();

    currentManner = selected;
    currentSceneIndex = 0;
    currentMannerQuiz = false;

    if (mannersGrid) {
        mannersGrid.style.display = "none";
    }

    if (mannerPlayArea) {
        mannerPlayArea.style.display = "block";
        mannerPlayArea.innerHTML = `
            <div class="manner-story-wrapper">

                <button class="manner-back-btn" onclick="backToManners()">
                    ← Back to Manners
                </button>

                <h2 class="manner-story-title">
                    ${currentManner.emoji} ${currentManner.title}
                </h2>

                <div id="mannerStoryContent"></div>

            </div>
        `;
    }

    showMannerScene();
}


// =============================================
// SHOW STORY SCENE
// =============================================

function showMannerScene() {

    if (!currentManner || !mannerPlayArea) return;

    currentMannerQuiz = false;

    const scene = currentManner.scenes[currentSceneIndex];
    const content = document.getElementById("mannerStoryContent");

    if (!content || !scene) return;

    const progress = ((currentSceneIndex + 1) /
        currentManner.scenes.length) * 100;

    content.innerHTML = `
        <div class="manner-progress">
            <div class="manner-progress-fill"
                 style="width:${progress}%"></div>
        </div>

        <p class="manner-scene-count">
            Scene ${currentSceneIndex + 1} of ${currentManner.scenes.length}
        </p>

        <div class="manner-scene animated-scene">

            <div class="manner-scene-sun">☀️</div>
            <div class="manner-scene-cloud cloud-one">☁️</div>
            <div class="manner-scene-cloud cloud-two">☁️</div>

            <div class="manner-characters">
                ${scene.characters.map((character, index) => `
                    <span class="manner-character character-${index + 1}">
                        ${character}
                    </span>
                `).join("")}
            </div>

            <div class="manner-ground">🌼 🌱 🌼 🌱 🌼</div>

        </div>

        <div class="manner-story-text">
            <p>${scene.text}</p>
        </div>

        <div class="manner-audio-controls">
            <button onclick="listenMannerScene()">🔊 Listen</button>
            <button onclick="pauseMannerSpeech()">⏸ Pause</button>
            <button onclick="resumeMannerSpeech()">▶ Resume</button>
            <button onclick="replayMannerScene()">🔁 Replay</button>
            <button onclick="stopMannerStory()">⏹ Stop</button>
        </div>

        <div class="manner-navigation">

            <button
                onclick="previousMannerScene()"
                ${currentSceneIndex === 0 ? "disabled" : ""}>
                ← Previous
            </button>

            <button onclick="nextMannerScene()">
                ${currentSceneIndex === currentManner.scenes.length - 1
                    ? "Start Quiz 🎯"
                    : "Next Scene →"}
            </button>

        </div>
    `;

    listenMannerScene();
}


// =============================================
// STORY AUDIO CONTROLS
// =============================================

function listenMannerScene() {

    if (!currentManner || currentMannerQuiz) return;

    const scene = currentManner.scenes[currentSceneIndex];

    if (scene && window.speakText) {
        mannerSpeechToken++;
        window.speakText(scene.voice);
    }
}

function pauseMannerSpeech() {

    if (window.pauseSpeech) {
        window.pauseSpeech();
    }
}

function resumeMannerSpeech() {

    if (window.resumeSpeech) {
        window.resumeSpeech();
    }
}

function replayMannerScene() {
    listenMannerScene();
}

function stopMannerStory() {

    mannerSpeechToken++;

    if (window.stopSpeech) {
        window.stopSpeech();
    }
}


// =============================================
// SCENE NAVIGATION
// =============================================

function nextMannerScene() {

    stopMannerStory();

    if (!currentManner) return;

    if (currentSceneIndex < currentManner.scenes.length - 1) {

        currentSceneIndex++;
        showMannerScene();

    } else {

        showMannerQuiz();
    }
}

function previousMannerScene() {

    if (currentSceneIndex <= 0) return;

    stopMannerStory();

    currentSceneIndex--;
    showMannerScene();
}


// =============================================
// QUIZ
// =============================================

function showMannerQuiz() {

    stopMannerStory();

    if (!currentManner || !mannerPlayArea) return;

    currentMannerQuiz = true;

    const content = document.getElementById("mannerStoryContent");

    if (!content) return;

    content.innerHTML = `
        <div class="manner-quiz animated-scene">

            <div class="quiz-emoji">🧠✨</div>

            <h2>Let's Test What You Learned!</h2>

            <p class="manner-question">
                ${currentManner.question}
            </p>

            <div class="manner-options">
                ${currentManner.options.map((option, index) => `
                    <button
                        class="manner-option"
                        onclick="checkMannerAnswer(${index})">
                        ${option}
                    </button>
                `).join("")}
            </div>

            <div id="mannerQuizFeedback"></div>

        </div>
    `;

    if (window.speakText) {
        window.speakText(currentManner.question);
    }
}


// =============================================
// CHECK QUIZ ANSWER
// =============================================

function checkMannerAnswer(index) {

    if (!currentManner || !currentMannerQuiz) return;

    const selectedAnswer = currentManner.options[index];
    const feedback = document.getElementById("mannerQuizFeedback");
    const buttons = document.querySelectorAll(".manner-option");

    if (!feedback) return;

    buttons.forEach(button => {
        button.disabled = true;
    });

    if (selectedAnswer === currentManner.answer) {

        feedback.innerHTML = `
            <div class="manner-correct">
                <div class="feedback-emoji">🎉⭐</div>
                <h3>Excellent! Correct Answer!</h3>
                <p>You are learning good manners!</p>
                <button onclick="finishMannerLesson()">
                    Finish Lesson 🏆
                </button>
            </div>
        `;

        if (window.speakText) {
            window.speakText("Excellent! That is the correct answer. Well done!");
        }

    } else {

        feedback.innerHTML = `
            <div class="manner-wrong">
                <div class="feedback-emoji">🤗</div>
                <h3>Oops! Try Again!</h3>
                <p>Don't worry. You can do it!</p>
                <button onclick="retryMannerQuiz()">
                    Try Again
                </button>
            </div>
        `;

        if (window.speakText) {
            window.speakText("Oops! Try again. You can do it!");
        }
    }
}


// =============================================
// RETRY QUIZ
// =============================================

function retryMannerQuiz() {
    showMannerQuiz();
}


// =============================================
// COMPLETE LESSON - MONGODB INTEGRATION
// =============================================

async function finishMannerLesson() {

    stopMannerStory();

    if (!currentManner) return;

    const completedManner = currentManner;

    // Save completed lesson to MongoDB
    if (typeof window.completeLesson === "function") {

        await window.completeLesson(
            `manner-${completedManner.id}`,
            completedManner.title,
            "Good Manners",
            { silentReward: true }
        );

    } else {
        console.error("Progress system is not available!");
    }

    if (mannerPlayArea) {
        mannerPlayArea.innerHTML = `
            <div class="manner-completion animated-scene">

                <div class="completion-stars">🌟🎉🌟</div>
                <div class="completion-trophy">🏆</div>

                <h2>Congratulations!</h2>

                <p>You completed ${completedManner.title}!</p>

                <p>Keep practicing your good manners!</p>

                <button onclick="backToManners()">
                    Learn More Manners ❤️
                </button>

            </div>
        `;
    }

    if (window.speakText) {
        window.speakText(
            "Congratulations! You completed this lesson. Keep practicing good manners!"
        );
    }
}


// =============================================
// BACK TO MANNERS
// =============================================

function backToManners() {

    stopMannerStory();

    currentManner = null;
    currentSceneIndex = 0;
    currentMannerQuiz = false;

    if (mannerPlayArea) {
        mannerPlayArea.style.display = "none";
        mannerPlayArea.innerHTML = "";
    }

    if (mannersGrid) {
        mannersGrid.style.display = "grid";
    }
}


// =============================================
// INITIALIZE
// =============================================

displayManners();


// =============================================
// GLOBAL FUNCTIONS
// =============================================

window.mannersLessons = mannersLessons;
window.displayManners = displayManners;
window.startMannerLesson = startMannerLesson;
window.nextMannerScene = nextMannerScene;
window.previousMannerScene = previousMannerScene;
window.listenMannerScene = listenMannerScene;
window.pauseMannerSpeech = pauseMannerSpeech;
window.resumeMannerSpeech = resumeMannerSpeech;
window.replayMannerScene = replayMannerScene;
window.stopMannerStory = stopMannerStory;
window.showMannerQuiz = showMannerQuiz;
window.checkMannerAnswer = checkMannerAnswer;
window.retryMannerQuiz = retryMannerQuiz;
window.finishMannerLesson = finishMannerLesson;
window.backToManners = backToManners;
