
const express = require("express");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");

const { analyzeResume } = require("../agents/resumeAgent");

const router = express.Router();

// Store uploaded files temporarily in memory
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const extension = file.originalname
            .toLowerCase()
            .slice(file.originalname.lastIndexOf("."));

        if ([".pdf", ".docx"].includes(extension)) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF and DOCX files are allowed."));
        }
    }
});

// Resume analysis API
router.post("/analyze", upload.single("resume"), async (req, res) => {
    try {
        // Check uploaded file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF or DOCX resume."
            });
        }

        const { jobDescription, targetRole } = req.body;

        // Validate required fields
        if (!jobDescription || !jobDescription.trim() ||
            !targetRole || !targetRole.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide the job description and target role."
            });
        }

        let resumeText = "";

        // Extract text from PDF
        if (req.file.originalname.toLowerCase().endsWith(".pdf")) {
            const parser = new PDFParse({
                data: new Uint8Array(req.file.buffer)
           });
           const pdfData = await parser.getText();
           resumeText = pdfData.text;
            await parser.destroy();
        }

        // Extract text from DOCX
        else {
            const docxData = await mammoth.extractRawText({
                buffer: req.file.buffer
            });
            resumeText = docxData.value;
        }

        if (!resumeText || !resumeText.trim()) {
            return res.status(400).json({
                success: false,
                message: "Could not extract text from this resume. Please upload a text-based PDF or DOCX."
            });
        }

        // Send resume content to Gemini AI
        const analysis = await analyzeResume(
            resumeText,
            jobDescription,
            targetRole
        );

        return res.json({
            success: true,
            analysis: analysis
        });

    } catch (error) {
        console.error("Resume Analysis Error:", error);

        return res.status(500).json({
            success: false,
            message: "Resume analysis failed. Please check your file and try again."
        });
    }
});

// Handle file upload errors
router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        return res.status(400).json({
            success: false,
            message: error.code === "LIMIT_FILE_SIZE"
                ? "File size must be less than 5 MB."
                : error.message
        });
    }

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    next();
});

module.exports = router;
