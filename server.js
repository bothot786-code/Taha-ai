const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
    const { message } = req.body; // Sirf message chahiye, history frontend handle karega

    if (!message) {
        return res.status(400).json({ error: 'Message required' });
    }

    try {
        // Aapki di hui Gemini API
        const apiUrl = `https://azadx69x.is-a.dev/api/gemini?chat=${encodeURIComponent(message)}`;
        
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        const data = await response.json();

        // Gemini API ka response structure check karein
        if (data.success && data.data && data.data.response) {
            res.json({
                success: true,
                reply: data.data.response
            });
        } else {
            console.error('API Error:', data);
            res.status(500).json({ error: 'API se sahi jawab nahi mila.' });
        }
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
