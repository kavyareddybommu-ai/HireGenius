
const { generateAIResponse } = require("../geminiService");

async function analyzeResume(resumeText, jobDescription, targetRole) {
    const prompt = `
You are the Resume Analysis Agent of HireGenius.

Analyze the candidate's resume against the job description.

TARGET JOB ROLE:
${targetRole}

RESUME CONTENT:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Provide your analysis in these sections:

1. Candidate Profile
2. Education and Experience
3. Technical Skills Found
4. Soft Skills Found
5. Skills Missing Compared to the Job Description
6. Resume Strengths
7. Areas to Improve
8. Resume and Job Match Percentage (0-100)
9. Personalized Preparation Plan

Be accurate. Do not invent qualifications or experience.
If information is missing, clearly mention that it was not provided.
`;

    return await generateAIResponse(prompt);
}

module.exports = { analyzeResume };
