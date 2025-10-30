// ---------------------------------------------
//  AskDoc AI - Node Backend
//  Handles API routes for upload and question forwarding
// ---------------------------------------------

const express = require('express');
const axios = require('axios');
const multer = require('multer');
const fs = require('fs');
const FormData = require('form-data');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors()); // ✅ allow frontend (React) → Node communication

// ---------------------------------------------
// 🔗 Connect to Flask API
// ---------------------------------------------
const FLASK_API_URL = process.env.FLASK_API_URL || 'http://127.0.0.1:5000';
const UPLOAD_URL = `${FLASK_API_URL}/upload`;
const ASK_URL = `${FLASK_API_URL}/ask`;

console.log(`🔗 Flask API URL set to: ${FLASK_API_URL}`);

// ---------------------------------------------
// ⚙️ Multer config - save uploads temporarily
// ---------------------------------------------
const upload = multer({ dest: path.join(__dirname, 'uploads') });

// ---------------------------------------------
// 📤 Route: Upload File
// ---------------------------------------------
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    console.log('📂 Received file upload from frontend.');

    const filePath = req.file.path;
    const originalName = req.file.originalname;

    const form = new FormData();
    form.append('file', fs.createReadStream(filePath), { filename: originalName });

    console.log(`➡️ Forwarding file to Flask at ${UPLOAD_URL}`);

    const response = await axios.post(UPLOAD_URL, form, {
      headers: form.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      timeout: 20000, // 20s timeout
    });

    console.log('✅ Flask responded:', response.data);
    return res.status(200).json(response.data);

  } catch (err) {
    console.error('❌ Upload forwarding failed:', err.message);
    if (err.response) {
      console.error('Flask response:', err.response.status, err.response.data);
    }
    return res.status(500).json({
      error: 'upload failed',
      details: err.message || 'unknown error',
    });
  }
});

// ---------------------------------------------
// 💬 Route: Ask Question
// ---------------------------------------------
app.post('/api/ask', async (req, res) => {
  try {
    const { question } = req.body;
    console.log(`💬 Forwarding question to Flask: "${question}"`);

    const response = await axios.post(ASK_URL, { question }, {
      headers: { 'Content-Type': 'application/json' },
    });

    console.log('✅ Flask responded with:', response.data);
    return res.status(200).json(response.data);

  } catch (err) {
    console.error('❌ Ask forwarding failed:', err.message);
    if (err.response) {
      console.error('Flask response:', err.response.status, err.response.data);
    }
    return res.status(500).json({
      error: 'ask failed',
      details: err.message || 'unknown error',
    });
  }
});

// ---------------------------------------------
// 🚀 Start Server
// ---------------------------------------------
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Node backend listening on port ${PORT}`);
  console.log(`🧠 Connected to Flask AI service at: ${FLASK_API_URL}`);
});
