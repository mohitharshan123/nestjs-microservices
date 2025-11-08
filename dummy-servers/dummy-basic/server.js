import express from 'express';

const app = express();
app.use(express.json());

const TOKEN_ENDPOINT = '/get-token';
const expected = 'Basic ' + Buffer.from('admin:password').toString('base64');

app.get(TOKEN_ENDPOINT, (req, res) => {
    res.json({ authToken: expected });
});

app.get('/users', (req, res) => {
    if (req.headers.authorization === expected) {
        res.json({ service: 'Basic Service', users: ['Charlie', 'David'] });
    } else {
        res.status(401).json({ error: 'Invalid Basic Auth credentials' });
    }
});

app.listen(4002, () => console.log('✅ Dummy Basic service running on port 4002'));
