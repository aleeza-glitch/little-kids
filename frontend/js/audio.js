
// =====================================
// LITTLE KIDS - AUDIO AND VOICE SYSTEM
// =====================================

let currentUtterance = null;
let lastSpokenText = "";
let lastSpokenLanguage = "en-US";

// Check browser speech support
function isSpeechSupported() {
    return (
        "speechSynthesis" in window &&
        "SpeechSynthesisUtterance" in window
    );
}

// Speak any text
function speakText(text, language = "en-US") {

    if (!isSpeechSupported()) {
        alert("Sorry! Your browser does not support voice.");
        return;
    }

    if (!text || !text.trim()) return;

    // Stop previous speech
    window.speechSynthesis.cancel();

    lastSpokenText = text;
    lastSpokenLanguage = language;

    currentUtterance = new SpeechSynthesisUtterance(text);

    currentUtterance.lang = language;
    currentUtterance.rate = 0.85;
    currentUtterance.pitch = 1.1;
    currentUtterance.volume = 1;

    // Select available voice
    const voices = window.speechSynthesis.getVoices();

    const selectedVoice = voices.find(voice =>
        voice.lang.toLowerCase() === language.toLowerCase()
    );

    if (selectedVoice) {
        currentUtterance.voice = selectedVoice;
    }

    window.speechSynthesis.speak(currentUtterance);
}

// Speak English
function speakEnglish(text) {
    speakText(text, "en-US");
}

// Speak Urdu (kept for compatibility)
function speakUrdu(text) {
    speakText(text, "ur-PK");
}

// Pause current speech
function pauseSpeech() {

    if (isSpeechSupported() &&
        window.speechSynthesis.speaking &&
        !window.speechSynthesis.paused) {

        window.speechSynthesis.pause();
    }
}

// Resume paused speech
function resumeSpeech() {

    if (isSpeechSupported() &&
        window.speechSynthesis.paused) {

        window.speechSynthesis.resume();
    }
}

// Stop voice completely
function stopSpeech() {

    if (isSpeechSupported()) {
        window.speechSynthesis.cancel();
        currentUtterance = null;
    }
}

// Replay last spoken text
function replaySpeech() {

    if (lastSpokenText) {
        speakText(lastSpokenText, lastSpokenLanguage);
    }
}

// Repeat voice
function repeatSpeech(text, language = "en-US") {
    speakText(text, language);
}

// Make functions available to all pages
window.speakText = speakText;
window.speakEnglish = speakEnglish;
window.speakUrdu = speakUrdu;
window.stopSpeech = stopSpeech;
window.repeatSpeech = repeatSpeech;
window.pauseSpeech = pauseSpeech;
window.resumeSpeech = resumeSpeech;
window.replaySpeech = replaySpeech;
window.isSpeechSupported = isSpeechSupported;

// Load available voices
if (isSpeechSupported()) {

    window.speechSynthesis.getVoices();

    window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
    };
}
