
// =====================================
// LITTLE KIDS - DISCOVERY WORLD
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const worldStars = document.getElementById("worldStars");
    const worldProgressStars = document.getElementById("worldProgressStars");
    const worldCompleted = document.getElementById("worldCompleted");
    const startWorldBtn = document.getElementById("startWorldBtn");

    // Load saved discovery progress
    function getDiscoveryProgress() {
        try {
            const savedProgress = JSON.parse(
                localStorage.getItem("littleKidsDiscovery")
            );

            if (!savedProgress || typeof savedProgress !== "object") {
                return {
                    stars: 0,
                    completedMissions: []
                };
            }

            return {
                stars: Number(savedProgress.stars) || 0,
                completedMissions: Array.isArray(savedProgress.completedMissions)
                    ? savedProgress.completedMissions
                    : []
            };

        } catch (error) {
            console.error("Could not load discovery progress:", error);

            return {
                stars: 0,
                completedMissions: []
            };
        }
    }

    // Update progress on Discovery homepage
    function updateDiscoveryProgress() {

        const progress = getDiscoveryProgress();

        if (worldStars) {
            worldStars.textContent = progress.stars;
        }

        if (worldProgressStars) {
            worldProgressStars.textContent = progress.stars;
        }

        if (worldCompleted) {
            worldCompleted.textContent =
                progress.completedMissions.length;
        }
    }

    // Start Exploring button
    if (startWorldBtn) {
        startWorldBtn.addEventListener("click", () => {

            const worldsSection = document.getElementById("worlds");

            if (worldsSection) {
                worldsSection.scrollIntoView({
                    behavior: "smooth"
                });
            }
        });
    }

    // Refresh progress when returning to this page
    window.addEventListener("storage", updateDiscoveryProgress);

    updateDiscoveryProgress();

});
