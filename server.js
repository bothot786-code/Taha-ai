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

    if (!message) {
        return res.status(400).json({ error: 'Message required' });
    }

    try {
        let apiUrl = `https://api.omegatech.app/api/ai/Gpt-4-mini?message=${encodeURIComponent(message)}`;
        if (sessionId) apiUrl += `&sessionId=${sessionId}`;

        const response = await fetch(apiUrl);
        const data = await response.json();

        if (data.success && data.answer) {
            let cleanAnswer = data.answer.replace(/-=-n--/g, '\n');
            res.json({
                success: true,
                reply: cleanAnswer,
                sessionId: data.sessionId
            });
        } else {
            res.status(500).json({ error: 'API error' });
        }
    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({ error: 'Server connection failed' });
    }
});

// Frontend serve karna
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Vercel ke liye zaroori export
module.exports = app;

// Sirf local development ke liye (Vercel par yeh nahi chalega)
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`✅ Local server: http://localhost:${PORT}`);
    });
}
