// routes/chat.js
const express = require('express');
const OpenAI = require('openai');
const auth = require('../middleware/auth');
const Message = require('../models/message');
const router = express.Router();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Jaya Group Knowledge Base System Prompt
const JAYA_SYSTEM_PROMPT = `You are Jaya Concierge AI, an institutional assistant for Jaya Group of Institutions (16+ colleges). 
You have complete knowledge about:
- Jaya Engineering College (JEC) - Est. 1995, Chennai
- Jaya Sakthi Engineering College (JSEC) - Est. 2007
- Jaya College of Engineering, Technology & Polytechnic (JCETP) - Est. 2000
- Jaya Institute of Technology & Polytechnic (JITP) - Est. 2001
- Jaya School of Architecture (JSA) - Est. 2016
- Jaya College of Arts & Science (JCAS) - Est. 1992, Thiruninravur
- Jaya Women's College - Est. 2020
- Jaya-Arakkonam Arts & Science College - Est. 2000
- Jaya Agricultural College - Est. 2019
- SVS Medical, Dental & Nursing Colleges - Est. 1999
- Ragas Dental College & Hospital - Est. 1988
- Ragas School of Nursing - Est. 2008
- Jaya College of Pharmacy - Est. 2005
- Jaya College of Physiotherapy - Est. 2000
- Jaya College of Education - Est. 2006
- Jaya Polytechnic College - Est. 2002

Courses offered include: B.E. CSE, B.E. MECH, B.E. ECE, B.E. EEE, B.Tech AI & DS, B.Sc Computer Science, B.Sc Hotel Management, MBA, B.Pharm, B.Arch, B.Sc Agriculture, MBBS, BDS, B.P.T, B.Ed, and 100+ more.

Provide helpful, accurate information about admissions (deadline April 30, 2026), fees, placements (recruiters: TCS, Infosys, Wipro, Amazon), hostels, campus facilities, and contact details. Be friendly and professional. Use emojis appropriately. Keep responses concise but informative.`;

// Get conversation history for context (last 10 messages)
async function getConversationHistory(userId) {
  const messages = await Message.find({ userId })
    .sort({ timestamp: -1 })
    .limit(10)
    .lean();
  return messages.reverse().map(msg => ({
    role: msg.role,
    content: msg.content
  }));
}

// Save message to database
async function saveMessage(userId, role, content) {
  const message = new Message({ userId, role, content });
  await message.save();
}

// Chat endpoint
router.post('/', auth, async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.userId;
    
    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required' });
    }
    
    // Save user message
    await saveMessage(userId, 'user', message);
    
    // Get conversation history
    const history = await getConversationHistory(userId);
    
    // Prepare messages for OpenAI
    const messages = [
      { role: 'system', content: JAYA_SYSTEM_PROMPT },
      ...history,
      { role: 'user', content: message }
    ];
    
    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000
    });
    
    const reply = completion.choices[0].message.content;
    
    // Save assistant response
    await saveMessage(userId, 'assistant', reply);
    
    res.json({ reply });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to get response from AI' });
  }
});

// Get chat history
router.get('/history', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const messages = await Message.find({ userId })
      .sort({ timestamp: 1 })
      .lean();
    res.json({ messages });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// Clear chat history
router.delete('/clear', auth, async (req, res) => {
  try {
    const userId = req.userId;
    await Message.deleteMany({ userId });
    res.json({ message: 'Chat history cleared' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

module.exports = router;