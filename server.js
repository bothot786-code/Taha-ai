const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message required' });
    }

    try {
        // Pehle Gemini API try karein
        let apiUrl = `https://azadx69x.is-a.dev/api/gemini?chat=${encodeURIComponent(message)}`;
        
        let response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        let data = await response.json();

        // Gemini ka response structure check karein
        if (data.success && data.data && data.data.response) {
            return res.json({
                success: true,
                reply: data.data.response
            });
        }

        // Agar Gemini fail ho jaye, toh DeepSeek try karein
        console.log('Gemini failed, trying DeepSeek...');
        apiUrl = `https://azadx69x.is-a.dev/api/deepseek?query=${encodeURIComponent(message)}`;
        
        response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        data = await response.json();

        // DeepSeek ka response structure check karein
        if (data.success && data.data && data.response) {
            return res.json({
                success: true,
                reply: data.response
            });
        }

        // Agar dono fail ho jayein
        console.error('Dono APIs fail ho gayin:', data);
        res.status(500).json({ error: 'Dono APIs se jawab nahi mila. Baad mein koshish karein.' });

    } catch (error) {
        console.error('Server Error:', error);
        res.status(500).json({ error: 'Network Error: API connect nahi ho rahi.' });
    }
});

// Frontend serve karna
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

module.exports = app;

// Local testing ke liye
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Local: http://localhost:${PORT}`));
}
