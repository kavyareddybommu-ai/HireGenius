
function saveProfile() {
    const nameInput = document.getElementById("candidateName");
    const roleInput = document.getElementById("jobRole");
    const message = document.getElementById("profileMessage");

    if (!nameInput || !roleInput || !message) {
        console.error("Profile HTML elements are missing.");
        return;
    }

    const name = nameInput.value.trim();
    const role = roleInput.value.trim();

    if (!name || !role) {
        message.textContent = "Please enter your name and target job role.";
        message.style.color = "red";
        return;
    }

    localStorage.setItem("candidateName", name);
    localStorage.setItem("jobRole", role);

    message.textContent = "Profile saved successfully!";
    message.style.color = "green";
    updateDashboardIdentity();
}

function updateDashboardIdentity() {
    const name = localStorage.getItem("candidateName") || "";
    const role = localStorage.getItem("jobRole") || "";
    const greeting = document.getElementById("candidateGreeting");
    const sidebarName = document.getElementById("sidebarUserName");
    const avatar = document.getElementById("sidebarAvatar");
    const roleLabel = document.getElementById("welcomeRole");

    if (greeting) {
        greeting.textContent = name ? name.split(/\s+/)[0] : "there";
    }

    if (sidebarName) {
        sidebarName.textContent = name || "Your workspace";
    }

    if (avatar) {
        avatar.textContent = name
            ? name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("")
            : "HG";
    }

    if (roleLabel) {
        roleLabel.textContent = role ? "Target role: " + role : "Add a target role in your profile";
    }
}

function updateDashboardProgress(savedAnswers) {
    function setProgress(fillId, labelId, value, label) {
        const fill = document.getElementById(fillId);
        const text = document.getElementById(labelId);

        if (fill) {
            fill.style.width = value + "%";
            fill.parentElement.setAttribute("aria-valuenow", String(value));
        }

        if (text) {
            text.textContent = label;
        }
    }

    const hasResumeAnalysis =
        localStorage.getItem("resumeAnalysisComplete") === "true";
    const completedAnswers = Math.min(savedAnswers.length, 5);
    const interviewProgress = completedAnswers * 20;

    setProgress(
        "resumeProgress",
        "resumeProgressLabel",
        hasResumeAnalysis ? 100 : 0,
        hasResumeAnalysis ? "Analysis complete" : "Not started"
    );
    setProgress(
        "interviewDashboardProgress",
        "interviewProgressLabel",
        interviewProgress,
        completedAnswers ? completedAnswers + " of 5 answers saved" : "Not started"
    );
    setProgress(
        "reportProgress",
        "reportProgressLabel",
        completedAnswers ? 100 : 0,
        completedAnswers ? "Practice report available" : "Complete an interview to unlock"
    );
}

document.addEventListener("DOMContentLoaded", function () {
    const nameInput = document.getElementById("candidateName");
    const roleInput = document.getElementById("jobRole");
    const languageSelect = document.getElementById("languageSelect");

    if (nameInput) {
        nameInput.value = localStorage.getItem("candidateName") || "";
    }

    if (roleInput) {
        roleInput.value = localStorage.getItem("jobRole") || "";
    }

    updateDashboardIdentity();

    const savedAnswers = JSON.parse(localStorage.getItem("interviewAnswers") || "[]");
    updateDashboardProgress(savedAnswers);

    const activitySummary = document.getElementById("activitySummary");
    if (activitySummary) {
        if (savedAnswers.length) {
            activitySummary.textContent =
                "Your latest saved practice session contains " + savedAnswers.length +
                " answer(s). Continue practicing or review your report.";
        }
    }

    if (languageSelect) {
        const savedLanguage =
            localStorage.getItem("interviewLanguage") || "English";

        languageSelect.value = savedLanguage;

        languageSelect.addEventListener("change", function () {
            localStorage.setItem("interviewLanguage", this.value);

            const languageMessage =
                document.getElementById("languageMessage");

            if (languageMessage) {
                languageMessage.textContent =
                    "Selected language: " + this.value;
            }
        });
    }
});
