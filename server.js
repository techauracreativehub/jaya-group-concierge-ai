const express = require('express'); // 🌐 Express framework
const mongoose = require('mongoose'); // 🍃 MongoDB ODM
const cors = require('cors'); // 🔗 Cross-origin support
const path = require('path'); // 📁 Path utilities
require('dotenv').config(); // 🔐 Env variables

const app = express(); // 🚀 Initialize app

app.use(cors()); // 🌍 Enable CORS
app.use(express.json()); // 📦 Parse JSON body

// 🎨 Serve frontend files from public/ (serves public/index.html on /)
app.use(express.static(path.join(__dirname, 'public')));

// 🔌 Load connection string from .env (Ranjan2003)
const MONGODB_URI = process.env.MONGODB_URI; // 🔐 Env URI

if (!MONGODB_URI) {
  console.error('⚠️ MONGODB_URI missing in .env file!'); // 🚨 Config check
} else {
  mongoose.connect(MONGODB_URI) // 🗄️ Connect to MongoDB Atlas
    .then(() => console.log('✅ MongoDB Connected Successfully!'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));
}

// 🧠 Define the "Brain" of the Chatbot (The Schema)
const ChatSchema = new mongoose.Schema({
  question: String, // ❓ User question
  answer: String, // 💬 Bot reply
  category: String // 🏷️ Topic tag
});

const ChatModel = mongoose.model('ChatbotData', ChatSchema); // 📚 Chatbot model

// 🏠 Explicit fallback for / if needed
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html')); // 📄 Load UI
});

const PORT = process.env.PORT || 5000; // 🌐 Dynamic port for hosting
app.listen(PORT, () => {
  console.log(`📡 Server running on port ${PORT}`); // ▶️ Start server
});