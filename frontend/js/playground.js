
document.addEventListener("DOMContentLoaded", function () {

    const objects = document.querySelectorAll(".play-object");
    const foundCount = document.getElementById("foundCount");
    const feedback = document.getElementById("feedbackMessage");
    const progressFill = document.getElementById("progressFill");
    const completionPanel = document.getElementById("completionPanel");
    const gameStars = document.getElementById("gameStars");
    const listenButton = document.getElementById("listenMission");
    const playAgainButton = document.getElementById("playAgainBtn");

    let foundObjects = 0;
    let missionCompleted = false;
    let earnedStar = false;

    const totalObjects = 2;

    // Load saved Discovery progress
    function getSavedProgress() {
        try {
            return JSON.parse(
                localStorage.getItem("littleKidsDiscovery") || "{}"
            );
        } catch (error) {
            return {};
        }
    }

    function saveStar() {
        const progress = getSavedProgress();

        if (!Array.isArray(progress.completedMissions)) {
            progress.completedMissions = [];
        }

        if (!progress.completedMissions.includes("color-hunt-red")) {
            progress.completedMissions.push("color-hunt-red");
        }

        progress.stars = (Number(progress.stars) || 0) + 1;

        localStorage.setItem(
            "littleKidsDiscovery",
            JSON.stringify(progress)
        );

        gameStars.textContent = progress.stars;
    }

    function loadStars() {
        const progress = getSavedProgress();
        gameStars.textContent = Number(progress.stars) || 0;
    }

    // Speak mission instructions
    function speakText(message) {

        if (!("speechSynthesis" in window)) {
            feedback.textContent =
                "Your browser does not support voice instructions.";
            return;
        }

        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(message);
        speech.lang = "en-US";
        speech.rate = 0.85;
        speech.pitch = 1.1;

        window.speechSynthesis.speak(speech);
    }

    listenButton.addEventListener("click", function () {
        speakText("Find two red objects in the playground. Tap the red apple and the red ball.");
    });

    // Handle object selection
    objects.forEach(function (object) {

        object.addEventListener("click", function () {

            if (missionCompleted || object.classList.contains("found")) {
                return;
            }

            const isCorrect = object.dataset.correct === "true";

            if (isCorrect) {

                object.classList.add("found");
                object.disabled = true;

                foundObjects++;

                foundCount.textContent =
                    foundObjects + " / " + totalObjects + " Found";

                progressFill.style.width =
                    (foundObjects / totalObjects * 100) + "%";

                feedback.textContent =
                    foundObjects === totalObjects
                        ? "🎉 Wonderful! You found both red objects!"
                        : "🌟 Great job! Find one more red object!";

                speakText(
                    foundObjects === totalObjects
                        ? "Amazing! You found both red objects!"
                        : "Well done! Find one more red object!"
                );

                if (foundObjects === totalObjects) {
                    completeMission();
                }

            } else {

                object.classList.remove("wrong");

                // Restart the animation when the same object is clicked again
                void object.offsetWidth;
                object.classList.add("wrong");

                feedback.textContent =
                    "😊 Good try! That's not red. Look for a red object!";

                speakText("Good try! Look for something red.");
            }

        });

    });

    // Complete mission and award a star
    function completeMission() {

        missionCompleted = true;

        if (!earnedStar) {
            earnedStar = true;
            saveStar();
        }

        completionPanel.classList.remove("hidden");

        feedback.textContent =
            "🏆 Mission completed! You are a Super Explorer!";

        speakText(
            "Congratulations! You completed the color hunt and earned one star!"
        );
    }

    // Reset the game
    function resetGame() {

        foundObjects = 0;
        missionCompleted = false;

        objects.forEach(function (object) {
            object.classList.remove("found", "wrong");
            object.disabled = false;
        });

        foundCount.textContent = "0 / 2 Found";
        progressFill.style.width = "0%";

        feedback.textContent =
            "👀 Look around and find the red objects!";

        completionPanel.classList.add("hidden");

        window.speechSynthesis?.cancel();
    }

    playAgainButton.addEventListener("click", resetGame);

    // Start
    loadStars();

});
