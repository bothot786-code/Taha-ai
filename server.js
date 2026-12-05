const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Chat API Endpoint
app.post('/api/chat', async (req, res) => {
    const { message, sessionId } = req.body;

    // Agar message khali ho toh error
    if (!message) {
        return res.status(400).json({ error: 'Message likhna zaroori hai.' });
    }

    try {
        // Omegatech API URL
        let apiUrl = `https://api.omegatech.app/api/ai/Gpt-4-mini?message=${encodeURIComponent(message)}`;
        
        // Agar purani chat hai toh session ID add karein
        if (sessionId) {
            apiUrl += `&sessionId=${sessionId}`;
        }

        // API ko call karein
        const response = await fetch(apiUrl);
        const data = await response.json();

        // Agar API ka response successful hai
        if (data.success && data.answer) {
            // API ka kharab text (-=-n--) saaf karke new line mein badlein
            let cleanAnswer = data.answer.replace(/-=-n--/g, '\n');
            
            res.json({
                success: true,
                reply: cleanAnswer,
                sessionId: data.sessionId
            });
        } else {
            res.status(500).json({ error: 'API se sahi jawab nahi mila.' });
        }
    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({ error: 'Server connection fail ho gaya.' });
    }
});

// Frontend (HTML/CSS/JS) ko serve karein
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Vercel ke liye zaroori export
module.exports = app;

// Local computer par test karne ke liye (Vercel isko ignore karega)
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`✅ Server chal raha hai: http://localhost:${PORT}`);
    });
}
