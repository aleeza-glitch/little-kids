
// =====================================
// LITTLE KIDS - BACKEND API CONNECTION
// =====================================

const API_BASE_URL = "http://localhost:5000/api";

// Save login token
function saveToken(token) {
    localStorage.setItem("littleKidsToken", token);
}

// Get saved token
function getToken() {
    return localStorage.getItem("littleKidsToken");
}

// Remove login token
function removeToken() {
    localStorage.removeItem("littleKidsToken");
}

// Common API request function
async function apiRequest(endpoint, method = "GET", data = null) {
    try {
        const headers = {
            "Content-Type": "application/json"
        };

        const token = getToken();

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const options = {
            method,
            headers
        };

        if (data !== null) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            options
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Something went wrong!"
            );
        }

        return result;

    } catch (error) {
        console.error("API Error:", error.message);
        throw error;
    }
}
