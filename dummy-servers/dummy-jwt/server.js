import express from 'express';

const app = express();
app.use(express.json());

const TOKEN_ENDPOINT = '/get-token';
const JWT_TOKEN = 'Bearer jwt-demo-token';

app.get(TOKEN_ENDPOINT, (req, res) => {
    res.json({ authToken: JWT_TOKEN });
});

app.get('/users', (req, res) => {
    const auth = req.headers.authorization;
    if (auth === JWT_TOKEN) {
        res.json({ service: 'JWT Service', users: ['Alice', 'Bob'] });
    } else {
        res.status(401).json({ error: 'Invalid or missing Bearer token' });
    }
});

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => console.log(`✅ Dummy JWT service running on port ${PORT}`));
