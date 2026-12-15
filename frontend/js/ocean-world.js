
// =====================================
// LITTLE KIDS - OCEAN EXPLORER GAME
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const oceanObjects = document.querySelectorAll(".ocean-object");
    const oceanCount = document.getElementById("oceanCount");
    const oceanFeedback = document.getElementById("oceanFeedback");
    const oceanStars = document.getElementById("oceanStars");
    const oceanComplete = document.getElementById("oceanComplete");
    const oceanPlayAgain = document.getElementById("oceanPlayAgain");
    const oceanListen = document.getElementById("oceanListen");

    const missionId = "ocean-find-sea-animals";

    let foundAnimals = [];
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
        oceanStars.textContent = getProgress().stars;
    }

    // Voice function
    function speak(message) {
        if (!("speechSynthesis" in window)) {
            oceanFeedback.textContent = message;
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
            "Hello ocean explorer! Find three sea animals hiding in the ocean. Tap on three sea animals!"
        );
    }

    // Wrong selection
    function showHint() {
        oceanFeedback.textContent =
            "Oops! That's not a sea animal. Try another one! 😊";

        speak("That's not a sea animal. Try another one!");
    }

    // Save star only once
    function saveReward() {

        const progress = getProgress();

        if (!progress.completedMissions.includes(missionId)) {

            progress.completedMissions.push(missionId);
            progress.stars += 1;

            localStorage.setItem(
                "littleKidsDiscovery",
                JSON.stringify(progress)
            );

            oceanFeedback.textContent =
                "Amazing! You earned one star! ⭐";

        } else {

            oceanFeedback.textContent =
                "Amazing! You completed this mission again! ⭐";
        }

        updateStars();
    }

    // Complete mission
    function completeMission() {

        gameFinished = true;

        saveReward();

        oceanComplete.hidden = false;

        speak(
            "Hooray! You found all three sea animals! You are an amazing ocean explorer!"
        );

        oceanComplete.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    // Handle animal clicks
    oceanObjects.forEach((object) => {

        object.addEventListener("click", () => {

            if (gameFinished) return;

            const animalId = object.dataset.animal;

            // Shell is not a sea animal target
            if (animalId === "6") {
                showHint();
                return;
            }

            // Prevent repeated clicks
            if (foundAnimals.includes(animalId)) {
                oceanFeedback.textContent =
                    "You already found this animal! Find another one. 😊";
                return;
            }

            foundAnimals.push(animalId);

            object.disabled = true;
            object.style.background = "rgba(255,255,255,0.75)";
            object.style.opacity = "0.6";
            object.style.cursor = "default";

            oceanCount.textContent = foundAnimals.length;

            oceanFeedback.textContent =
                "Wonderful! You found a sea animal! 🐠";

            speak("Wonderful! You found a sea animal!");

            if (foundAnimals.length === 3) {
                completeMission();
            }

        });

    });

    // Listen button
    oceanListen.addEventListener("click", listenToMission);

    // Play again
    function resetGame() {

        foundAnimals = [];
        gameFinished = false;

        oceanCount.textContent = "0";

        oceanFeedback.textContent =
            "Find 3 sea animals! Good luck!";

        oceanComplete.hidden = true;

        oceanObjects.forEach((object) => {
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

        speak("Let's explore the ocean again! Find three sea animals!");
    }

    oceanPlayAgain.addEventListener("click", resetGame);

    // Initial setup
    updateStars();

});
