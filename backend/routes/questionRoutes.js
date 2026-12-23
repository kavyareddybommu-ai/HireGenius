
const express = require("express");
const router = express.Router();

const {
    generateInterviewQuestions
} = require("../agents/questionAgent");

// Generate interview questions
router.post("/generate", async (req, res) => {
    try {
        const {
            role,
            interviewType,
            difficulty,
            language
        } = req.body;

        if (!role || !interviewType || !difficulty || !language) {
            return res.status(400).json({
                success: false,
                message: "Please provide role, interview type, difficulty and language."
            });
        }

        const questions = await generateInterviewQuestions({
            role,
            interviewType,
            difficulty,
            language
        });

        res.json({
            success: true,
            questions
        });

    } catch (error) {
        console.error("Question Generation Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to generate interview questions."
        });
    }
});

module.exports = router;
