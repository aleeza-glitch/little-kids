
// ==========================================
// LITTLE KIDS - CHILD PROFILE SYSTEM
// FRONTEND + MONGODB BACKEND INTEGRATION
// ==========================================

const PROFILE_KEY = "littleKidsProfile";

// Get saved child profile
function getChildProfile() {
    const savedProfile = localStorage.getItem(PROFILE_KEY);

    if (!savedProfile) {
        return null;
    }

    try {
        return JSON.parse(savedProfile);
    } catch (error) {
        return null;
    }
}


// Save child profile in MongoDB
async function saveChildProfile(name, age) {

    name = name.trim();
    age = Number(age);

    if (
        name.length < 2 ||
        name.length > 30 ||
        !Number.isInteger(age) ||
        age < 3 ||
        age > 8
    ) {
        alert("Please enter a valid name and age between 3 and 8.");
        return;
    }

    if (!getToken()) {
        alert("Please login as a parent first.");
        window.location.href = "auth.html";
        return;
    }

    try {
        const savedProfile = getChildProfile();

        // Get existing children from MongoDB
        const childrenData = await apiRequest("/children");

        const children = childrenData.children || [];

        let child = null;

        // Find previously selected child using MongoDB ID
        if (savedProfile && savedProfile.childId) {
            child = children.find(
                item => item._id === savedProfile.childId
            );
        }

        // Otherwise find child using name and age
        if (!child) {
            child = children.find(item =>
                item.name.trim().toLowerCase() === name.toLowerCase() &&
                Number(item.age) === age
            );
        }

        // Update existing child
        if (child) {

            const updateData = await apiRequest(
                `/children/${child._id}`,
                "PUT",
                {
                    name,
                    age
                }
            );

            child = updateData.child;

        } else {

            // Create new child
            const createData = await apiRequest(
                "/children",
                "POST",
                {
                    name,
                    age
                }
            );

            child = createData.child;
        }

        if (!child || !child._id) {
            throw new Error("Child profile could not be saved.");
        }

        // Save child information locally
        const profile = {
            name: child.name,
            age: child.age,
            childId: child._id,
            avatar: child.avatar
        };

        localStorage.setItem(
            PROFILE_KEY,
            JSON.stringify(profile)
        );

        displayChildProfile();

        alert("Child profile saved successfully! 🎉");

    } catch (error) {
        console.error("Child Profile Error:", error);

        alert(
            error.message ||
            "Could not save profile. Please check your backend server."
        );
    }
}


// Display child profile
function displayChildProfile() {

    const profile = getChildProfile();

    const welcomeMessage = document.getElementById("childWelcome");
    const profileForm = document.getElementById("profileForm");
    const profileDisplay = document.getElementById("profileDisplay");

    if (!welcomeMessage || !profileForm || !profileDisplay) {
        return;
    }

    if (profile) {

        welcomeMessage.textContent =
            `Welcome, ${profile.name}! 🌈`;

        profileForm.hidden = true;
        profileDisplay.hidden = false;

        document.getElementById("profileName").textContent =
            profile.name;

        document.getElementById("profileAge").textContent =
            profile.age + " years old";

    } else {

        welcomeMessage.textContent =
            "Let's create your profile! 🌟";

        profileForm.hidden = false;
        profileDisplay.hidden = true;
    }
}


// Reset local child profile selection
function resetChildProfile() {

    const profile = getChildProfile();

    if (!profile) {
        displayChildProfile();
        return;
    }

    // Keep MongoDB record safe
    localStorage.removeItem(PROFILE_KEY);

    displayChildProfile();
}


// Load profile when page opens
document.addEventListener(
    "DOMContentLoaded",
    displayChildProfile
);


// Make functions available to other JavaScript files
window.saveChildProfile = saveChildProfile;
window.getChildProfile = getChildProfile;
window.displayChildProfile = displayChildProfile;
window.resetChildProfile = resetChildProfile;
