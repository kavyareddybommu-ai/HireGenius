
document.addEventListener("DOMContentLoaded", function () {
    function syncScoreChart() {
        document.querySelectorAll("[data-score-source]").forEach(function (item) {
            const scoreElement = document.getElementById(item.dataset.scoreSource);
            const scoreValue = scoreElement ? scoreElement.textContent.match(/^(\d+(?:\.\d+)?)\/10$/) : null;
            const numericScore = scoreValue ? Math.min(10, Math.max(0, Number(scoreValue[1]))) : 0;
            const fill = item.querySelector(".score-chart-track i");
            const label = item.querySelector("strong");

            if (fill) {
                fill.style.width = (numericScore * 10) + "%";
                fill.setAttribute("role", "progressbar");
                fill.setAttribute("aria-valuemin", "0");
                fill.setAttribute("aria-valuemax", "10");
                fill.setAttribute("aria-valuenow", String(numericScore));
                fill.setAttribute("aria-label", item.querySelector("span").textContent + " score");
            }

            if (label) {
                label.textContent = scoreElement ? scoreElement.textContent : "N/A";
            }
        });
    }

    function animateScore(elementId, score) {
        const scoreElement = document.getElementById(elementId);
        const startedAt = performance.now();
        const duration = 700;

        function updateScore(now) {
            const progress = Math.min((now - startedAt) / duration, 1);
            scoreElement.textContent = Math.round(score * progress) + "/10";

            if (progress < 1) {
                window.requestAnimationFrame(updateScore);
            } else {
                syncScoreChart();
            }
        }

        window.requestAnimationFrame(updateScore);
    }

    // Get saved interview answers
    const savedAnswers = JSON.parse(
        localStorage.getItem("interviewAnswers") || "[]"
    );

    const summary = document.getElementById("summary");
    const strengths = document.getElementById("strengths");
    const weaknesses = document.getElementById("weaknesses");
    const learningPlan = document.getElementById("learningPlan");

    if (savedAnswers.length === 0) {
        summary.textContent =
            "No interview answers found. Complete a mock interview first.";

        document.getElementById("overallScore").textContent = "N/A";
        document.getElementById("technicalScore").textContent = "N/A";
        document.getElementById("communicationScore").textContent = "N/A";
        document.getElementById("relevanceScore").textContent = "N/A";
        syncScoreChart();
        return;
    }

    // Temporary demo scores.
    // Real Gemini AI evaluation will be connected later.
    const overall = 7;
    const technical = 7;
    const communication = 8;
    const relevance = 7;

    animateScore("overallScore", overall);
    animateScore("technicalScore", technical);
    animateScore("communicationScore", communication);
    animateScore("relevanceScore", relevance);
    syncScoreChart();

    summary.textContent =
        "You completed " + savedAnswers.length +
        " interview answer(s). This is a demo report, not an AI evaluation.";

    // Display strengths
    strengths.innerHTML = "";
    [
        "You participated in the mock interview.",
        "You attempted to answer the interview questions.",
        "You completed the practice session."
    ].forEach(function (item) {
        const li = document.createElement("li");
        li.textContent = item;
        strengths.appendChild(li);
    });

    // Display improvement areas
    weaknesses.innerHTML = "";
    [
        "Improve the technical depth of your answers.",
        "Use clear and structured explanations.",
        "Include relevant examples in your answers."
    ].forEach(function (item) {
        const li = document.createElement("li");
        li.textContent = item;
        weaknesses.appendChild(li);
    });

    // Display learning plan
    learningPlan.innerHTML = "";
    [
        "Revise important concepts related to your target job.",
        "Practice five interview questions daily.",
        "Improve communication through speaking practice.",
        "Try another mock interview and review your answers."
    ].forEach(function (item) {
        const li = document.createElement("li");
        li.textContent = item;
        learningPlan.appendChild(li);
    });
});
