
const { generateAIResponse } = require("../geminiService");

async function generateInterviewQuestions(details) {
    const {
        role,
        interviewType,
        difficulty,
        language
    } = details;

    const prompt = `
You are the Question Generation Agent of HireGenius,
an AI-powered interview preparation assistant.

Generate 5 unique interview questions using these details:

Job Role: ${role}
Interview Type: ${interviewType}
Difficulty: ${difficulty}
Language: ${language}

Instructions:
1. Make questions relevant to the job role.
2. Match the requested difficulty.
3. Use the selected language.
4. Avoid duplicate questions.
5. Number the questions from 1 to 5.
6. Provide questions only, without answers.
`;

    return await generateAIResponse(prompt);
}

module.exports = { generateInterviewQuestions };
