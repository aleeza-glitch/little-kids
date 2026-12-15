
// ===================================
// LITTLE KIDS - SHAPE WORLD GAME
// ===================================

document.addEventListener("DOMContentLoaded", () => {

    const shapeObjects = document.querySelectorAll(".shape-object");
    const shapeCount = document.getElementById("shapeCount");
    const shapeFeedback = document.getElementById("shapeFeedback");
    const shapeStars = document.getElementById("shapeStars");
    const shapeComplete = document.getElementById("shapeComplete");
    const shapePlayAgain = document.getElementById("shapePlayAgain");
    const shapeListen = document.getElementById("shapeListen");

    const missionId = "shape-world-find-shapes";

    let foundCircles = [];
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
        shapeStars.textContent = getProgress().stars;
    }

    // Voice function
    function speak(message) {

        if (!("speechSynthesis" in window)) {
            shapeFeedback.textContent = message;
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
            "Welcome to Shape World! Help Robot find three circles. Tap on three circles!"
        );
    }

    // Wrong answer hint
    function showHint(shapeName) {

        shapeFeedback.textContent =
            "That's a " + shapeName + "! Find a circle instead. 😊";

        speak(
            "That's a " + shapeName + ". Find a circle instead!"
        );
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

            shapeFeedback.textContent =
                "Amazing! You earned one star! ⭐";

        } else {

            shapeFeedback.textContent =
                "Amazing! You completed this mission again! ⭐";
        }

        updateStars();
    }

    // Complete mission
    function completeMission() {

        gameFinished = true;

        saveReward();

        shapeComplete.hidden = false;

        speak(
            "Hooray! You found all three circles! You are a shape superstar!"
        );

        shapeComplete.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    // Shape click events
    shapeObjects.forEach((object) => {

        object.addEventListener("click", () => {

            if (gameFinished) return;

            const shapeType = object.dataset.shape;

            // Wrong shape selected
            if (shapeType !== "circle") {

                showHint(shapeType);
                return;
            }

            // Prevent duplicate collection
            if (foundCircles.includes(object)) {

                shapeFeedback.textContent =
                    "You already found this circle! Find another one. 🔴";

                return;
            }

            foundCircles.push(object);

            object.disabled = true;
            object.style.opacity = "0.35";
            object.style.transform = "scale(0.8)";

            shapeCount.textContent = foundCircles.length;

            shapeFeedback.textContent =
                "Wonderful! You found a circle! 🔴";

            speak("Wonderful! You found a circle!");

            if (foundCircles.length === 3) {
                completeMission();
            }

        });

    });

    // Listen button
    shapeListen.addEventListener("click", listenToMission);

    // Reset game
    function resetGame() {

        foundCircles = [];
        gameFinished = false;

        shapeCount.textContent = "0";

        shapeFeedback.textContent =
            "Find 3 circles in Shape World! 🔴";

        shapeComplete.hidden = true;

        shapeObjects.forEach((object) => {

            object.disabled = false;
            object.style.opacity = "";
            object.style.transform = "";

        });

        updateStars();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        speak("Let's play again! Find three circles!");
    }

    shapePlayAgain.addEventListener("click", resetGame);

    // Initial setup
    updateStars();

});
