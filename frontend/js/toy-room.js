
// =====================================
// LITTLE KIDS - TOY ROOM GAME
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const toyObjects = document.querySelectorAll(".toy-object");
    const toyCount = document.getElementById("toyCount");
    const toyFeedback = document.getElementById("toyFeedback");
    const toyStars = document.getElementById("toyStars");
    const toyComplete = document.getElementById("toyComplete");
    const toyPlayAgain = document.getElementById("toyPlayAgain");
    const toyListen = document.getElementById("toyListen");

    const missionId = "toy-room-find-toys";

    let foundToys = [];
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

    // Show stars
    function updateStars() {
        const progress = getProgress();
        toyStars.textContent = progress.stars;
    }

    // Voice instructions
    function speak(message) {
        if (!("speechSynthesis" in window)) {
            toyFeedback.textContent = message;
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
        speak("Hello little explorer! Help Teddy find three toys. Tap on three toys in the room!");
    }

    // Wrong selection
    function showHint() {
        toyFeedback.textContent =
            "Oops! That's not a toy. Try another object! 😊";

        speak("That's not a toy. Try another object!");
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

            toyFeedback.textContent =
                "Amazing! You earned one star! ⭐";

        } else {
            toyFeedback.textContent =
                "Amazing! You completed this mission again! ⭐";
        }

        updateStars();
    }

    // Complete mission
    function completeMission() {
        gameFinished = true;

        saveReward();

        toyComplete.hidden = false;

        speak("Hooray! You found all three toys! Great job, little explorer!");

        toyComplete.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    // Handle toy clicks
    toyObjects.forEach((object) => {

        object.addEventListener("click", () => {

            if (gameFinished) return;

            const toyId = object.dataset.toy;

            // Flower is a distractor, not a toy
            if (toyId === "6") {
                showHint();
                return;
            }

            // Prevent selecting the same toy twice
            if (foundToys.includes(toyId)) {
                toyFeedback.textContent =
                    "You already found this toy! Find another one. 😊";
                return;
            }

            foundToys.push(toyId);

            object.disabled = true;
            object.classList.add("toy-found");
            object.style.background = "#c9f7d5";
            object.style.opacity = "0.65";
            object.style.cursor = "default";

            toyCount.textContent = foundToys.length;

            toyFeedback.textContent =
                "Great job! You found a toy! 🎉";

            speak("Great job! You found a toy!");

            if (foundToys.length === 3) {
                completeMission();
            }

        });

    });

    // Listen button
    toyListen.addEventListener("click", listenToMission);

    // Reset game
    function resetGame() {

        foundToys = [];
        gameFinished = false;

        toyCount.textContent = "0";
        toyFeedback.textContent =
            "Find any 3 toys! Tap on them.";

        toyComplete.hidden = true;

        toyObjects.forEach((object) => {
            object.disabled = false;
            object.classList.remove("toy-found");
            object.style.background = "";
            object.style.opacity = "";
            object.style.cursor = "";
        });

        updateStars();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        speak("Let's play again! Find three toys!");
    }

    toyPlayAgain.addEventListener("click", resetGame);

    // Initial setup
    updateStars();

});
