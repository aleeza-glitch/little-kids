
// =============================================
// LITTLE KIDS - PROGRESS AND REWARDS SYSTEM
// MongoDB + Stars + Automatic Achievements
// =============================================

const STORAGE_KEY = "littleKidsProgress";

// =============================================
// CHILD PROFILE
// =============================================

function getChildInfo() {
    try {
        return JSON.parse(
            localStorage.getItem("littleKidsProfile")
        );
    } catch (error) {
        return null;
    }
}

// =============================================
// LOCAL PROGRESS
// =============================================

function getProgress() {
    try {
        const savedProgress = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        return savedProgress || {
            completedLessons: [],
            stars: 0
        };

    } catch (error) {
        return {
            completedLessons: [],
            stars: 0
        };
    }
}

function saveProgress(progress) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(progress)
    );
}

// =============================================
// UPDATE STAR BADGE
// =============================================

function updateProgressBadge(totalStars = null) {

    const progress = getProgress();

    let badge = document.getElementById("littleKidsStars");

    if (!badge) {

        badge = document.createElement("div");
        badge.id = "littleKidsStars";

        badge.style.cssText = `
            position: fixed;
            top: 90px;
            right: 15px;
            z-index: 9999;
            background: #fff2a8;
            color: #7545c8;
            padding: 10px 18px;
            border-radius: 25px;
            font-size: 17px;
            font-weight: bold;
            box-shadow: 0 4px 12px rgba(0,0,0,0.12);
            font-family: 'Baloo 2', sans-serif;
        `;

        document.body.appendChild(badge);
    }

    const stars = totalStars !== null
        ? totalStars
        : progress.stars;

    badge.textContent = `⭐ ${stars} Stars`;
}

// =============================================
// LOAD PROGRESS FROM MONGODB
// =============================================

async function loadProgressFromDatabase() {

    const child = getChildInfo();

    if (!getToken() || !child || !child.childId) {
        console.warn("Login or child profile is missing.");
        updateProgressBadge();
        return;
    }

    try {

        const data = await apiRequest(
            `/progress/${child.childId}`
        );

        const progress = data.progress || {};

        saveProgress({
            completedLessons: (
                progress.completedLessons || []
            ).map(lesson => lesson.lessonId),

            stars: progress.totalStars || 0
        });

        updateProgressBadge(progress.totalStars || 0);

        console.log("Progress loaded from MongoDB.");

    } catch (error) {

        console.error(
            "Progress loading error:",
            error
        );
    }
}

// =============================================
// COMPLETE LESSON
// =============================================

async function completeLesson(
    lessonId,
    lessonName = null,
    category = null,
    options = {}
) {

    if (!lessonId) {
        console.error("Lesson ID is required.");
        return false;
    }

    const child = getChildInfo();

    if (!getToken() || !child || !child.childId) {
        console.error(
            "Parent login or child profile is missing."
        );
        return false;
    }

    const progress = getProgress();

    // Prevent duplicate completion locally
    if (
        progress.completedLessons.includes(
            String(lessonId)
        )
    ) {
        return false;
    }

    const finalLessonName = lessonName ||
        String(lessonId)
            .replace(/[-_]/g, " ")
            .replace(/\b\w/g, letter => letter.toUpperCase());

    const finalCategory = category || "Learning";

    const lessonData = {
        childId: child.childId,
        lessonId: String(lessonId),
        lessonName: finalLessonName,
        category: finalCategory,
        starsEarned: 1,
        durationMinutes: 0
    };

    try {

        const data = await apiRequest(
            "/progress/lesson",
            "POST",
            lessonData
        );

        const updatedProgress = data.progress;

        if (!updatedProgress) {
            throw new Error(
                "Progress response was not received."
            );
        }

        // Update local cache after database success
        const newProgress = getProgress();

        if (
            !newProgress.completedLessons.includes(
                String(lessonId)
            )
        ) {
            newProgress.completedLessons.push(
                String(lessonId)
            );
        }

        newProgress.stars =
            updatedProgress.totalStars;

        saveProgress(newProgress);

        updateProgressBadge(
            updatedProgress.totalStars
        );

        // Show normal star reward
        if (!options.silentReward) {
            showStarReward(
                "Great Job! You earned a star!"
            );
        }

        // Show newly unlocked achievements
        const achievements = data.unlockedAchievements || [];

        achievements.forEach((achievement, index) => {
            showAchievementReward(
                achievement,
                index * 3500
            );
        });

        console.log(
            "Lesson saved successfully:",
            lessonId
        );

        if (achievements.length > 0) {
            console.log(
                "New achievements unlocked:",
                achievements
            );
        }

        return true;

    } catch (error) {

        // If backend says already completed, refresh database data
        if (
            error.message &&
            error.message.toLowerCase().includes("already")
        ) {
            await loadProgressFromDatabase();
        }

        console.error(
            "Lesson completion error:",
            error
        );

        return false;
    }
}

// =============================================
// ACHIEVEMENT CELEBRATION
// =============================================

function showAchievementReward(
    achievement,
    delay = 0
) {

    if (!achievement || !achievement.title) {
        return;
    }

    setTimeout(() => {

        const oldReward = document.getElementById(
            "littleKidsAchievement"
        );

        if (oldReward) {
            oldReward.remove();
        }

        const reward = document.createElement("div");

        reward.id = "littleKidsAchievement";

        reward.style.cssText = `
            position: fixed;
            top: 35%;
            left: 50%;
            transform: translate(-50%, -50%);
            z-index: 10001;
            width: min(85%, 360px);
            background: linear-gradient(135deg, #fff0a8, #ffd6ed);
            color: #7545c8;
            padding: 25px 20px;
            border-radius: 25px;
            text-align: center;
            font-family: 'Baloo 2', sans-serif;
            box-shadow: 0 8px 25px rgba(0,0,0,0.18);
            animation: rewardPop 0.5s ease;
        `;

        const icon = document.createElement("div");
        icon.textContent = "🏆";
        icon.style.fontSize = "48px";

        const heading = document.createElement("h2");
        heading.textContent = "New Achievement!";
        heading.style.margin = "8px 0";
        heading.style.fontSize = "23px";

        const title = document.createElement("h3");
        title.textContent = achievement.title;
        title.style.margin = "8px 0";
        title.style.fontSize = "21px";

        const description = document.createElement("p");
        description.textContent = achievement.description;
        description.style.margin = "8px 0";
        description.style.fontSize = "16px";

        reward.appendChild(icon);
        reward.appendChild(heading);
        reward.appendChild(title);
        reward.appendChild(description);

        document.body.appendChild(reward);

        const message = `Congratulations! You unlocked ${achievement.title}!`;

        if (typeof window.speakText === "function") {
            window.speakText(message, "en-US");
        }

        setTimeout(() => {
            reward.remove();
        }, 3200);

    }, delay);
}

// =============================================
// STAR REWARD MESSAGE AND VOICE
// =============================================

function showStarReward(
    message = "Great Job! You earned a star!"
) {

    const oldReward = document.getElementById(
        "littleKidsReward"
    );

    if (oldReward) {
        oldReward.remove();
    }

    const reward = document.createElement("div");

    reward.id = "littleKidsReward";
    reward.textContent = `⭐ ${message}`;

    reward.style.cssText = `
        position: fixed;
        top: 35%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 10000;
        background: #fff2a8;
        color: #7545c8;
        padding: 20px 25px;
        border-radius: 20px;
        font-size: 20px;
        font-weight: bold;
        text-align: center;
        box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        animation: rewardPop 0.5s ease;
    `;

    document.body.appendChild(reward);

    if (typeof window.speakText === "function") {
        window.speakText(message, "en-US");
    } else {
        console.warn(
            "Speech function is not available."
        );
    }

    setTimeout(() => {
        reward.remove();
    }, 3000);
}

// =============================================
// GET TOTAL STARS
// =============================================

function getTotalStars() {
    return getProgress().stars;
}

// =============================================
// GET COMPLETED LESSONS
// =============================================

function getCompletedLessons() {
    return getProgress().completedLessons;
}

// =============================================
// RESET LOCAL PROGRESS CACHE
// Does not delete MongoDB records
// =============================================

function resetLocalProgress() {
    localStorage.removeItem(STORAGE_KEY);
    updateProgressBadge(0);
}

// =============================================
// PAGE INITIALIZATION
// =============================================

document.addEventListener(
    "DOMContentLoaded",
    function () {
        updateProgressBadge();
        loadProgressFromDatabase();
    }
);

// =============================================
// GLOBAL FUNCTIONS
// =============================================

window.completeLesson = completeLesson;
window.getTotalStars = getTotalStars;
window.getCompletedLessons = getCompletedLessons;
window.updateProgressBadge = updateProgressBadge;
window.loadProgressFromDatabase = loadProgressFromDatabase;
window.showStarReward = showStarReward;
window.showAchievementReward = showAchievementReward;
window.resetLocalProgress = resetLocalProgress;
