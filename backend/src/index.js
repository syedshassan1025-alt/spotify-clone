const path = require('path');
const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const seed = require('./seed');

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 3001;

seed();

const app = express();

app.use(
  cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  })
);
app.use(express.json());

// Serve generated sample audio files locally with byte-range support for smooth seeking
app.use(
  '/audio',
  express.static(path.join(__dirname, '..', 'public', 'audio'), {
    acceptRanges: true,
    maxAge: '1d',
  })
);

app.use('/api', routes);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, HOST, () => {
  console.log(`Backend listening on http://${HOST}:${PORT}`);
});
