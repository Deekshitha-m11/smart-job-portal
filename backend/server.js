const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// --- CONNECT TO MONGODB ATLAS ---
mongoose.connect(process.env.MONGO_URI, { family: 4 })
  .then(() => console.log("✅ Connected to MongoDB Atlas!"))
  .catch((err) => console.log("❌ Database error:", err));

// --- CREATE JOB DATABASE STRUCTURE ---
const JobSchema = new mongoose.Schema({
  title: String,
  description: String,
  company: String
});
const Job = mongoose.model('Job', JobSchema);

// --- APIs (How the frontend talks to the backend) ---

// 1. Post a new Job
app.post('/api/jobs', async (req, res) => {
  const newJob = new Job(req.body);
  await newJob.save();
  res.json({ message: "Job posted successfully!", job: newJob });
});

// 2. Get all Jobs
app.get('/api/jobs', async (req, res) => {
  const jobs = await Job.find();
  res.json(jobs);
});

// 3. Upload Resume & Calculate Match %
const upload = multer({ storage: multer.memoryStorage() });

app.post('/api/match', upload.single('resume'), async (req, res) => {
  try {
    const job = await Job.findById(req.body.jobId);
    
    if (!job) return res.status(404).json({ error: "Job not found" });
    if (!req.file) return res.status(400).json({ error: "Please upload a PDF" });

    // Read text from the uploaded PDF
    const pdfData = await pdfParse(req.file.buffer);
    const resumeText = pdfData.text.toLowerCase();

    // Check how many job keywords are in the resume
    const jobKeywords = job.description.toLowerCase().split(/\s+/);
    let matchedKeywords = 0;

    jobKeywords.forEach(word => {
      if (word.length > 3 && resumeText.includes(word)) {
        matchedKeywords++;
      }
    });

    // Calculate Percentage
    const validJobWords = jobKeywords.filter(word => word.length > 3).length;
    let matchPercentage = 0;
    if (validJobWords > 0) {
      matchPercentage = Math.round((matchedKeywords / validJobWords) * 100);
    }

    res.json({ matchPercentage: matchPercentage });

  } catch (error) {
    res.status(500).json({ error: "Error processing resume" });
  }
});

// --- START THE SERVER ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});