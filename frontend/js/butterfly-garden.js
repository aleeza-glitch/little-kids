
// =======================================
// LITTLE KIDS - BUTTERFLY GARDEN GAME
// =======================================

document.addEventListener("DOMContentLoaded", () => {

    const butterflies = document.querySelectorAll(".garden-object[data-butterfly]");
    const butterflyCount = document.getElementById("butterflyCount");
    const butterflyFeedback = document.getElementById("butterflyFeedback");
    const butterflyStars = document.getElementById("butterflyStars");
    const butterflyComplete = document.getElementById("butterflyComplete");
    const butterflyPlayAgain = document.getElementById("butterflyPlayAgain");
    const butterflyListen = document.getElementById("butterflyListen");

    const missionId = "butterfly-garden-find-butterflies";

    let foundButterflies = [];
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
        butterflyStars.textContent = getProgress().stars;
    }

    // Voice function
    function speak(message) {
        if (!("speechSynthesis" in window)) {
            butterflyFeedback.textContent = message;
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
            "Welcome to Butterfly Garden! Help Bee find three beautiful butterflies. Tap on three butterflies!"
        );
    }

    // Wrong selection
    function showHint() {
        butterflyFeedback.textContent =
            "That's a busy little bee! Find a butterfly instead. 🐝";

        speak("That's a bee! Find a butterfly instead.");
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

            butterflyFeedback.textContent =
                "Amazing! You earned one star! ⭐";

        } else {

            butterflyFeedback.textContent =
                "Amazing! You completed this mission again! ⭐";
        }

        updateStars();
    }

    // Complete mission
    function completeMission() {

        gameFinished = true;

        saveReward();

        butterflyComplete.hidden = false;

        speak(
            "Hooray! You found three beautiful butterflies! You are a wonderful garden explorer!"
        );

        butterflyComplete.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    // Butterfly click events
    butterflies.forEach((object) => {

        object.addEventListener("click", () => {

            if (gameFinished) return;

            const butterflyId = object.dataset.butterfly;

            // Bee is not a butterfly
            if (butterflyId === "6") {
                showHint();
                return;
            }

            // Prevent duplicate collection
            if (foundButterflies.includes(butterflyId)) {

                butterflyFeedback.textContent =
                    "You already found this butterfly! Find another one. 🦋";

                return;
            }

            foundButterflies.push(butterflyId);

            object.disabled = true;
            object.style.opacity = "0.45";
            object.style.transform = "scale(0.8)";

            butterflyCount.textContent = foundButterflies.length;

            butterflyFeedback.textContent =
                "Wonderful! You found a butterfly! 🦋";

            speak("Wonderful! You found a butterfly!");

            if (foundButterflies.length === 3) {
                completeMission();
            }

        });

    });

    // Listen button
    butterflyListen.addEventListener("click", listenToMission);

    // Reset game
    function resetGame() {

        foundButterflies = [];
        gameFinished = false;

        butterflyCount.textContent = "0";

        butterflyFeedback.textContent =
            "Find 3 butterflies in the garden! 🦋";

        butterflyComplete.hidden = true;

        butterflies.forEach((object) => {

            object.disabled = false;
            object.style.opacity = "";
            object.style.transform = "";

        });

        updateStars();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        speak("Let's explore the garden again! Find three butterflies!");
    }

    butterflyPlayAgain.addEventListener("click", resetGame);

    // Initial setup
    updateStars();

});
