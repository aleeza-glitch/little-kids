
// =====================================
// LITTLE KIDS - FRUIT MARKET GAME
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const fruitObjects = document.querySelectorAll(".fruit-object");
    const fruitCount = document.getElementById("fruitCount");
    const fruitFeedback = document.getElementById("fruitFeedback");
    const fruitStars = document.getElementById("fruitStars");
    const fruitComplete = document.getElementById("fruitComplete");
    const fruitPlayAgain = document.getElementById("fruitPlayAgain");
    const fruitListen = document.getElementById("fruitListen");

    const missionId = "fruit-market-collect-fruits";

    let collectedFruits = [];
    let gameFinished = false;

    // Load saved progress
    function getProgress() {
        try {
            const saved = JSON.parse(
                localStorage.getItem("littleKidsDiscovery")
            );

            if (!saved || typeof saved !== "object") {
                return {
                    stars: 0,
                    completedMissions: []
                };
            }

            return {
                stars: Number(saved.stars) || 0,
                completedMissions: Array.isArray(saved.completedMissions)
                    ? saved.completedMissions
                    : []
            };

        } catch (error) {
            return {
                stars: 0,
                completedMissions: []
            };
        }
    }

    // Update stars
    function updateStars() {
        fruitStars.textContent = getProgress().stars;
    }

    // Voice function
    function speak(message) {
        if (!("speechSynthesis" in window)) {
            fruitFeedback.textContent = message;
            return;
        }

        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(message);
        speech.lang = "en-US";
        speech.rate = 0.85;
        speech.pitch = 1.2;

        window.speechSynthesis.speak(speech);
    }

    // Mission instructions
    function listenToMission() {
        speak(
            "Hello little shopper! Help Monkey collect three delicious fruits. Tap on three fruits in the market!"
        );
    }

    // Wrong selection
    function showHint() {
        fruitFeedback.textContent =
            "Oops! That's a vegetable. Try finding a fruit! 😊";

        speak("That's a vegetable. Try finding a fruit!");
    }

    // Save reward only once
    function saveReward() {

        const progress = getProgress();

        if (!progress.completedMissions.includes(missionId)) {

            progress.completedMissions.push(missionId);
            progress.stars += 1;

            localStorage.setItem(
                "littleKidsDiscovery",
                JSON.stringify(progress)
            );

            fruitFeedback.textContent =
                "Amazing! You earned one star! ⭐";

        } else {

            fruitFeedback.textContent =
                "Amazing! You completed this mission again! ⭐";
        }

        updateStars();
    }

    // Complete mission
    function completeMission() {

        gameFinished = true;

        saveReward();

        fruitComplete.hidden = false;

        speak(
            "Hooray! You collected three delicious fruits! Great job, little shopper!"
        );

        fruitComplete.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    // Handle fruit clicks
    fruitObjects.forEach((object) => {

        object.addEventListener("click", () => {

            if (gameFinished) return;

            const fruitId = object.dataset.fruit;

            // Carrot is a vegetable, not a fruit target
            if (fruitId === "5") {
                showHint();
                return;
            }

            // Prevent collecting the same fruit twice
            if (collectedFruits.includes(fruitId)) {
                fruitFeedback.textContent =
                    "You already collected this fruit! Find another one. 😊";
                return;
            }

            collectedFruits.push(fruitId);

            object.disabled = true;
            object.style.background = "#d5f7d9";
            object.style.opacity = "0.6";
            object.style.cursor = "default";

            fruitCount.textContent = collectedFruits.length;

            fruitFeedback.textContent =
                "Wonderful! You collected a fruit! 🍎";

            speak("Wonderful! You collected a fruit!");

            if (collectedFruits.length === 3) {
                completeMission();
            }

        });

    });

    // Listen button
    fruitListen.addEventListener("click", listenToMission);

    // Play again
    function resetGame() {

        collectedFruits = [];
        gameFinished = false;

        fruitCount.textContent = "0";

        fruitFeedback.textContent =
            "Find 3 fruits in the market!";

        fruitComplete.hidden = true;

        fruitObjects.forEach((object) => {
            object.disabled = false;
            object.style.background = "";
            object.style.opacity = "";
            object.style.cursor = "";
        });

        updateStars();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        speak("Let's shop again! Collect three fruits!");
    }

    fruitPlayAgain.addEventListener("click", resetGame);

    // Initial setup
    updateStars();

});
