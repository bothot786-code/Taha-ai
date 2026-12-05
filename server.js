const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
    const { message, sessionId } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message zaroori hai.' });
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
            res.status(500).json({ error: 'API se response nahi mila.' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error ya API down hai.' });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`💀 VIP HACKER SERVER ONLINE: http://localhost:${PORT}`);
});
