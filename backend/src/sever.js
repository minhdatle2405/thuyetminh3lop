const express = require('express');
const cors = require('cors');
const narrationRoute = require('./routes/narrationRoute');
const placeRoute = require('./routes/placeRoute');
const ttsRoute = require('./routes/ttsRoute');
const youtubeRoute = require('./routes/youtubeRoute');
const quickTranslateRoute = require('./routes/quickTranslateRoute');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/narration', narrationRoute);
app.use('/api/places', placeRoute);
app.use('/api/tts', ttsRoute);
app.use('/api/youtube', youtubeRoute);
app.use('/api/translate', quickTranslateRoute);

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Backend is running.' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
