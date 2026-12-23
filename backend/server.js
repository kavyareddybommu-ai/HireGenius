

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { generateAIResponse } = require("./geminiService");
const questionRoutes = require("./routes/questionRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/questions", questionRoutes);
app.use("/api/resume", resumeRoutes);

app.get("/", (req, res) => {
    res.send("HireGenius Backend is running successfully!");
});

// Test Gemini AI connection
app.get("/test-gemini", async (req, res) => {
    try {
        const answer = await generateAIResponse(
            "Introduce yourself as an AI interview assistant in two sentences."
        );

        res.json({
            success: true,
            message: answer
        });

    } catch (error) {
        console.error("Gemini Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Gemini AI connection failed. Check your API key and model access."
        });
    }
});

app.listen(PORT, () => {
    console.log(`HireGenius server running at http://localhost:${PORT}`);
});
