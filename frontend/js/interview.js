
// HireGenius - Mock Interview JavaScript

const languageSelect = document.getElementById("interviewLanguage");
const typeSelect = document.getElementById("interviewType");
const difficultySelect = document.getElementById("difficulty");
const modeSelect = document.getElementById("interviewMode");

const startBtn = document.getElementById("startInterviewBtn");
const speakBtn = document.getElementById("speakQuestionBtn");
const voiceBtn = document.getElementById("startVoiceBtn");
const stopBtn = document.getElementById("stopVoiceBtn");
const submitBtn = document.getElementById("submitAnswerBtn");

const questionText = document.getElementById("questionText");
const questionNumber = document.getElementById("questionNumber");
const answerInput = document.getElementById("answerInput");
const interviewStatus = document.getElementById("interviewStatus");
const voiceStatus = document.getElementById("voiceStatus");
const answerFeedback = document.getElementById("answerFeedback");
const answerHistory = document.getElementById("answerHistory");
const progressBar = document.getElementById("interviewProgress");
const progressText = document.getElementById("progressText");
const interviewTimer = document.getElementById("interviewTimer");
const sessionLive = document.getElementById("sessionLive");

let questions = [];
let currentQuestion = 0;
let answers = [];
let recognition = null;
let interviewStarted = false;
let elapsedSeconds = 0;
let interviewTimerInterval = null;

const languageNames = {
    "en-IN": "English",
    "te-IN": "Telugu",
    "hi-IN": "Hindi",
    "ta-IN": "Tamil",
    "kn-IN": "Kannada"
};
const languageCodes = Object.fromEntries(
    Object.entries(languageNames).map(([code, name]) => [name, code])
);

const savedLanguage = localStorage.getItem("interviewLanguage");
if (savedLanguage && languageCodes[savedLanguage]) {
    languageSelect.value = languageCodes[savedLanguage];
}

languageSelect.addEventListener("change", function () {
    localStorage.setItem("interviewLanguage", languageNames[this.value] || "English");
});

const requestedMode = new URLSearchParams(window.location.search).get("mode");
if (requestedMode === "text" || requestedMode === "voice") {
    modeSelect.value = requestedMode;
}

function updateInterviewTimer() {
    elapsedSeconds += 1;
    const minutes = Math.floor(elapsedSeconds / 60).toString().padStart(2, "0");
    const seconds = (elapsedSeconds % 60).toString().padStart(2, "0");
    interviewTimer.textContent = minutes + ":" + seconds;
}

function startInterviewTimer() {
    window.clearInterval(interviewTimerInterval);
    elapsedSeconds = 0;
    interviewTimer.textContent = "00:00";
    sessionLive.textContent = "In progress";
    sessionLive.classList.add("is-live");
    interviewTimerInterval = window.setInterval(updateInterviewTimer, 1000);
}

function stopInterviewTimer() {
    window.clearInterval(interviewTimerInterval);
    interviewTimerInterval = null;
    sessionLive.textContent = "Session complete";
    sessionLive.classList.remove("is-live");
}


// Start interview

// Start interview using Gemini AI
startBtn.addEventListener("click", async function () {
    const selectedLanguage = languageSelect.value;

    const role = localStorage.getItem("jobRole") || "Software Developer";

    const language = languageNames[selectedLanguage] || "English";

    const interviewType = typeSelect.value;
    const difficulty = difficultySelect.value;

    startBtn.disabled = true;
    interviewStatus.textContent = "Gemini AI is generating your questions...";
    sessionLive.textContent = "Connecting";
    sessionLive.classList.remove("is-live");

    try {
        const response = await fetch(
            "https://hiregenius-041k.onrender.com/api/questions/generate",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    role,
                    interviewType,
                    difficulty,
                    language
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Question generation failed.");
        }

        questions = data.questions
            .split("\n")
            .map(q => q.replace(/^\s*\d+[\.\)]\s*/, "").trim())
            .filter(q => q.length > 0);

        if (questions.length === 0) {
            throw new Error("No questions were generated.");
        }

        currentQuestion = 0;
        answers = [];
        interviewStarted = true;

        answerHistory.innerHTML = "";
        answerInput.value = "";
        answerFeedback.textContent = "";

        interviewStatus.textContent = "Your AI-powered interview has started!";

        showQuestion();
        startInterviewTimer();

    } catch (error) {
        console.error("Interview Error:", error);
        interviewStatus.textContent = error.message;
        sessionLive.textContent = "Ready to retry";
    } finally {
        startBtn.disabled = false;
    }
});


// Display current question
function showQuestion() {
    if (currentQuestion >= questions.length) {
        finishInterview();
        return;
    }

    questionText.textContent = questions[currentQuestion];
    questionNumber.textContent =
        "Question " + (currentQuestion + 1) + " of " + questions.length;

    answerInput.value = "";
    answerFeedback.textContent = "";
    updateProgress();
}

// Submit answer
submitBtn.addEventListener("click", function () {
    if (!interviewStarted) {
        answerFeedback.textContent = "Please start your interview first.";
        return;
    }

    const answer = answerInput.value.trim();

    if (!answer) {
        answerFeedback.textContent = "Please enter or speak your answer.";
        return;
    }

    answers.push({
        question: questions[currentQuestion],
        answer: answer
    });

    const historyItem = document.createElement("div");
    historyItem.className = "dashboard-card";

    const questionHeading = document.createElement("h3");
    questionHeading.textContent =
        "Question " + (currentQuestion + 1);

    const questionParagraph = document.createElement("p");
    questionParagraph.textContent = questions[currentQuestion];

    const answerParagraph = document.createElement("p");
    answerParagraph.textContent = "Your answer: " + answer;

    historyItem.append(
        questionHeading,
        questionParagraph,
        answerParagraph
    );

    answerHistory.appendChild(historyItem);

    currentQuestion++;

    if (currentQuestion < questions.length) {
        showQuestion();
    } else {
        finishInterview();
    }
});

// Speak the current question
speakBtn.addEventListener("click", function () {
    if (!interviewStarted) {
        voiceStatus.textContent = "Start the interview first.";
        return;
    }

    if (!("speechSynthesis" in window)) {
        voiceStatus.textContent = "Text-to-speech is not supported in this browser.";
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(
        questions[currentQuestion]
    );

    speech.lang = languageSelect.value;
    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);

    voiceStatus.textContent = "Speaking the interview question...";
});

// Start microphone recognition
voiceBtn.addEventListener("click", function () {
    if (!interviewStarted) {
        voiceStatus.textContent = "Start the interview first.";
        return;
    }

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        voiceStatus.textContent =
            "Speech recognition is not supported. Try Chrome or Edge.";
        return;
    }

    if (recognition) {
        recognition.stop();
    }

    recognition = new SpeechRecognition();

    recognition.lang = languageSelect.value;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = function () {
        voiceStatus.textContent = "🎙️ Listening... Please speak.";
    };

    recognition.onresult = function (event) {
        let transcript = "";

        for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
        }

        answerInput.value = transcript;
    };

    recognition.onerror = function (event) {
        voiceStatus.textContent =
            "Microphone error: " + event.error +
            ". Check your microphone permission.";
    };

    recognition.onend = function () {
        voiceStatus.textContent = "Voice recording stopped.";
    };

    try {
        recognition.start();
    } catch (error) {
        voiceStatus.textContent =
            "Unable to start microphone. Please try again.";
    }
});

// Stop microphone
stopBtn.addEventListener("click", function () {
    if (recognition) {
        recognition.stop();
    }

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    voiceStatus.textContent = "Voice stopped.";
});

// Update progress
function updateProgress() {
    const completed = answers.length;
    const total = questions.length;
    const percentage = (completed / total) * 100;

    progressBar.style.width = percentage + "%";

    progressText.textContent =
        completed + " of " + total + " questions completed";
}

// Finish interview
function finishInterview() {
    interviewStarted = false;
    stopInterviewTimer();

    questionText.textContent = "🎉 Interview Completed!";
    questionNumber.textContent = "All questions completed";

    interviewStatus.textContent =
        "You have completed your mock interview!";

    answerFeedback.textContent =
        "Your answers have been recorded in this session. AI evaluation will be connected through Gemini.";

    updateProgress();

    localStorage.setItem("interviewAnswers", JSON.stringify(answers));
}
