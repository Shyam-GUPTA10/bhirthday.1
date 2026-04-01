const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

router.post('/chat', async (req, res) => {
    try {
        const { message, history } = req.body;
        
        if (!process.env.GEMINI_API_KEY) {
            return res.status(200).json({ 
                success: true, 
                reply: "🌟 **System Warning:** The Google Gemini API Key is missing! Please tell the developer to add `GEMINI_API_KEY` to the `.env` file to activate my omniscient brain." 
            });
        }

        let systemInstruction = "You are a helpful assistant.";
        const formattedHistory = [];
        
        if (history && Array.isArray(history)) {
            for (let i = 0; i < history.length; i++) {
                const msg = history[i];
                if (msg.role === 'system') {
                    systemInstruction = msg.content;
                    continue;
                }
                formattedHistory.push({
                    role: msg.role === 'user' ? 'user' : 'model',
                    parts: [{ text: msg.content }]
                });
            }
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Using gemini-2.5-flash which is standard for chat
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.5-flash",
            systemInstruction: systemInstruction
        });

        const chat = model.startChat({
            history: formattedHistory,
            generationConfig: {
                maxOutputTokens: 500,
            },
        });

        const result = await chat.sendMessage(message);
        const response = result.response;
        const text = response.text();

        return res.status(200).json({ success: true, reply: text });
    } catch (error) {
        console.error("Gemini API Error:", error);
        return res.status(500).json({ 
            success: false, 
            message: "I am having trouble connecting to the Gemini network. 🌟 Please try again!",
            error: error.message
        });
    }
});

module.exports = router;
