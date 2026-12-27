const RESUME_ANALYZE_URL = "https://hiregenius-041k.onrender.com/api/resume/analyze";
const MAX_RESUME_SIZE = 5 * 1024 * 1024;
const resumeFile = document.getElementById("resumeFile");
const resumeFileName = document.getElementById("resumeFileName");
const removeResumeBtn = document.getElementById("removeResumeBtn");
const jobDescriptionInput = document.getElementById("jobDescription");
const targetRoleInput = document.getElementById("targetRole");
const analyzeBtn = document.getElementById("analyzeBtn");
const uploadMessage = document.getElementById("uploadMessage");
const analysisLoading = document.getElementById("analysisLoading");
const analysisResults = document.getElementById("analysisResults");
const preparationPlan = document.getElementById("preparationPlan");
const preparationPlanContent = document.getElementById("preparationPlanContent");

const analysisSections = [
    { title: "Candidate Profile", pattern: /^candidate profile\s*:?\s*(.*)$/i },
    { title: "Education and Experience", pattern: /^education and experience\s*:?\s*(.*)$/i },
    { title: "Technical Skills", pattern: /^technical skills(?: found)?\s*:?\s*(.*)$/i },
    { title: "Soft Skills", pattern: /^soft skills(?: found)?\s*:?\s*(.*)$/i },
    {
        title: "Missing Skills",
        pattern: /^(?:missing skills|skills missing)(?: compared to (?:the )?job description)?\s*:?\s*(.*)$/i
    },
    { title: "Resume Strengths", pattern: /^resume strengths\s*:?\s*(.*)$/i },
    { title: "Areas to Improve", pattern: /^areas to improve\s*:?\s*(.*)$/i },
    {
        title: "Resume Match Percentage",
        pattern: /^(?:resume (?:and job )?match percentage|match percentage)\s*:?\s*(.*)$/i
    },
    {
        title: "Personalized Preparation Plan",
        pattern: /^personalized preparation plan\s*:?\s*(.*)$/i
    }
];

function showMessage(kind, text) {
    uploadMessage.textContent = text;
    uploadMessage.className = `resume-message ${kind}`;
}

function clearMessage() {
    uploadMessage.textContent = "";
    uploadMessage.className = "resume-message";
}

function clearSelectedResume(messageText) {
    resumeFile.value = "";
    resumeFileName.textContent = "No resume selected.";
    removeResumeBtn.hidden = true;

    if (messageText) {
        showMessage("success", messageText);
    }
}

function validateSelectedFile(file) {
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

    if (![".pdf", ".docx"].includes(extension)) {
        showMessage("error", "Unsupported file type. Please choose a PDF or DOCX resume.");
        return false;
    }

    if (file.size > MAX_RESUME_SIZE) {
        showMessage("error", "This file is larger than 5 MB. Please choose a smaller resume.");
        return false;
    }

    return true;
}

function setLoading(isLoading) {
    analyzeBtn.disabled = isLoading;
    resumeFile.disabled = isLoading;
    removeResumeBtn.disabled = isLoading;
    jobDescriptionInput.disabled = isLoading;
    targetRoleInput.disabled = isLoading;
    analysisLoading.hidden = !isLoading;
    analyzeBtn.querySelector(".analyze-btn-label").textContent =
        isLoading ? "Analyzing..." : "Analyze my resume";
    analyzeBtn.setAttribute("aria-busy", String(isLoading));
}

function normalizeHeading(line) {
    return line
        .trim()
        .replace(/^#{1,6}\s*/, "")
        .replace(/^\d+[.)]\s*/, "")
        .replace(/\*\*/g, "")
        .replace(/__/g, "")
        .replace(/^\d+[.)]\s*/, "")
        .trim();
}

function parseAnalysis(text) {
    const sections = new Map();
    const introduction = [];
    let activeSection = null;
    let recognizedHeadings = 0;

    text.split(/\r?\n/).forEach((line) => {
        const heading = normalizeHeading(line);
        const matchedSection = analysisSections.find((section) => section.pattern.test(heading));

        if (matchedSection) {
            const match = heading.match(matchedSection.pattern);
            activeSection = matchedSection.title;
            recognizedHeadings += 1;
            if (!sections.has(activeSection)) {
                sections.set(activeSection, []);
            }
            if (match[1]) {
                sections.get(activeSection).push(match[1].trim());
            }
            return;
        }

        if (activeSection) {
            sections.get(activeSection).push(line);
        } else if (line.trim()) {
            introduction.push(line);
        }
    });

    if (!recognizedHeadings) {
        return [{ title: "Gemini Analysis", text }];
    }

    const parsedSections = [];
    if (introduction.length) {
        parsedSections.push({ title: "Analysis Overview", text: introduction.join("\n") });
    }

    analysisSections.forEach(({ title }) => {
        const content = sections.get(title);
        if (content && content.join("\n").trim()) {
            parsedSections.push({ title, text: content.join("\n").trim() });
        }
    });

    return parsedSections;
}

function createAnalysisCard(section) {
    const card = document.createElement("article");
    card.className = "analysis-card";

    const heading = document.createElement("h3");
    heading.textContent = section.title;
    card.appendChild(heading);

    const content = document.createElement("p");
    content.className = "analysis-card-content";
    content.textContent = section.text;
    card.appendChild(content);

    if (section.title === "Resume Match Percentage") {
        const scoreMatch = section.text.match(/\b(\d{1,3})\s*(?:%|\/\s*100)/);
        if (scoreMatch) {
            const score = Math.min(Number(scoreMatch[1]), 100);
            const scoreLabel = document.createElement("strong");
            scoreLabel.className = "match-score";
            scoreLabel.textContent = `${score}% match`;

            const progress = document.createElement("div");
            progress.className = "match-progress";
            progress.setAttribute("role", "progressbar");
            progress.setAttribute("aria-label", "Resume match percentage");
            progress.setAttribute("aria-valuemin", "0");
            progress.setAttribute("aria-valuemax", "100");
            progress.setAttribute("aria-valuenow", String(score));

            const fill = document.createElement("span");
            fill.style.width = `${score}%`;
            progress.appendChild(fill);
            card.insertBefore(progress, content);
            card.insertBefore(scoreLabel, progress);
        }
    }

    return card;
}

function displayAnalysis(text) {
    const sections = parseAnalysis(text);
    const plan = sections.find((section) => section.title === "Personalized Preparation Plan");
    const resultSections = sections.filter(
        (section) => section.title !== "Personalized Preparation Plan"
    );

    analysisResults.replaceChildren();
    resultSections.forEach((section) => {
        analysisResults.appendChild(createAnalysisCard(section));
    });

    if (plan) {
        preparationPlanContent.replaceChildren(createAnalysisCard(plan));
        preparationPlan.hidden = false;
    } else {
        preparationPlanContent.replaceChildren();
        preparationPlan.hidden = true;
    }
}

resumeFile.addEventListener("change", () => {
    clearMessage();
    localStorage.removeItem("resumeAnalysisComplete");
    const file = resumeFile.files[0];

    if (!file) {
        resumeFileName.textContent = "No resume selected.";
        removeResumeBtn.hidden = true;
        return;
    }

    if (!validateSelectedFile(file)) {
        resumeFile.value = "";
        resumeFileName.textContent = "No resume selected.";
        removeResumeBtn.hidden = true;
        return;
    }

    resumeFileName.textContent = `Selected resume: ${file.name}`;
    removeResumeBtn.hidden = false;
});

const resumeDropzone = document.querySelector(".resume-dropzone");
if (resumeDropzone) {
    ["dragenter", "dragover"].forEach((eventName) => {
        resumeDropzone.addEventListener(eventName, (event) => {
            event.preventDefault();
            resumeDropzone.classList.add("is-dragging");
        });
    });

    ["dragleave", "drop"].forEach((eventName) => {
        resumeDropzone.addEventListener(eventName, (event) => {
            event.preventDefault();
            resumeDropzone.classList.remove("is-dragging");
        });
    });

    resumeDropzone.addEventListener("drop", (event) => {
        const file = event.dataTransfer.files[0];
        if (!file) {
            return;
        }

        const transfer = new DataTransfer();
        transfer.items.add(file);
        resumeFile.files = transfer.files;
        resumeFile.dispatchEvent(new Event("change", { bubbles: true }));
    });
}

removeResumeBtn.addEventListener("click", () => {
    localStorage.removeItem("resumeAnalysisComplete");
    clearSelectedResume("Resume removed.");
});

jobDescriptionInput.addEventListener("input", () => {
    localStorage.removeItem("resumeAnalysisComplete");
});

targetRoleInput.addEventListener("input", () => {
    localStorage.removeItem("resumeAnalysisComplete");
});

analyzeBtn.addEventListener("click", async () => {
    const file = resumeFile.files[0];
    const jobDescription = jobDescriptionInput.value.trim();
    const targetRole = targetRoleInput.value.trim();

    clearMessage();

    if (!file) {
        showMessage("error", "Please upload your resume.");
        return;
    }

    if (!validateSelectedFile(file)) {
        return;
    }

    if (!jobDescription) {
        showMessage("error", "Please enter the job description.");
        jobDescriptionInput.focus();
        return;
    }

    if (!targetRole) {
        showMessage("error", "Please enter the target job role.");
        targetRoleInput.focus();
        return;
    }

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobDescription", jobDescription);
    formData.append("targetRole", targetRole);

    setLoading(true);
    try {
        const response = await fetch(RESUME_ANALYZE_URL, {
            method: "POST",
            body: formData
        });

        let payload;
        try {
            payload = await response.json();
        } catch {
            throw new Error("The server returned an unreadable response. Please try again.");
        }

        if (!response.ok) {
            throw new Error(payload.message || `Resume analysis failed (HTTP ${response.status}).`);
        }

        if (typeof payload.analysis !== "string" || !payload.analysis.trim()) {
            throw new Error("The server did not return a resume analysis. Please try again.");
        }

        displayAnalysis(payload.analysis);
        localStorage.setItem("resumeAnalysisComplete", "true");
        showMessage("success", "Resume analysis completed successfully.");
    } catch (error) {
        const isConnectionError = error instanceof TypeError;
        showMessage(
            "error",
            isConnectionError
                ? "Could not connect to the HireGenius backend. Make sure it is running at https://hiregenius-041k.onrender.com and try again."
                : error.message
        );
    } finally {
        setLoading(false);
    }
})
