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

// 🔌 Load connection string from .env / Render env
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

// 👤 User Schema for Login & Register
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

const UserModel = mongoose.model('User', UserSchema);

// 📝 Register Route
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered!' });
    }
    const newUser = new UserModel({ name, email, password });
    await newUser.save();
    res.status(201).json({ message: 'Account created successfully!', user: { name, email } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// 🔐 Login Route
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email, password });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password!' });
    }
    res.status(200).json({ message: 'Login successful!', user: { name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// 🏠 Explicit fallback for / if needed
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html')); // 📄 Load UI
});

const PORT = process.env.PORT || 5000; // 🌐 Dynamic port for hosting
app.listen(PORT, () => {
  console.log(`📡 Server running on port ${PORT}`); // ▶️ Start server
});