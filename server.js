const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
    const { message, sessionId } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message required' });
    }

    try {
        let apiUrl = `https://api.omegatech.app/api/ai/Gpt-4-mini?message=${encodeURIComponent(message)}`;
        if (sessionId) apiUrl += `&sessionId=${sessionId}`;

        // Vercel se request bhejte waqt User-Agent zaroori hota hai
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        });

        const textData = await response.text(); // Pehle text mein lein taake error na ho
        
        try {
            const data = JSON.parse(textData);
            if (data.success && data.answer) {
                let cleanAnswer = data.answer.replace(/-=-n--/g, '\n');
                res.json({
                    success: true,
                    reply: cleanAnswer,
                    sessionId: data.sessionId
                });
            } else {
                res.status(500).json({ error: 'API Error: ' + (data.message || 'Unknown') });
            }
        } catch (parseError) {
            res.status(500).json({ error: 'Invalid response from API. It might be down.' });
        }

    } catch (error) {
        console.error('Fetch Error:', error);
        res.status(500).json({ error: 'Network Error: Server cannot reach Omegatech.' });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

module.exports = app;

if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Local: http://localhost:${PORT}`));
}
