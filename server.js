const express = require('express');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Persistent JSON databases setup
const USERS_FILE = 'users.json';
const QUERIES_FILE = 'queries.json';

if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, JSON.stringify([{ username: 'admin', password: 'password123' }]));
if (!fs.existsSync(QUERIES_FILE)) fs.writeFileSync(QUERIES_FILE, JSON.stringify([]));

function readJSON(file) {
    try {
        return JSON.parse(fs.readFileSync(file));
    } catch {
        return [];
    }
}

function writeJSON(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

app.get('/api/queries', (req, res) => {
    res.json(readJSON(QUERIES_FILE));
});

app.post('/api/queries', (req, res) => {
    const name = String(req.body?.name ?? '').trim();
    const query = String(req.body?.query ?? '').trim();

    if (!name || !query) {
        return res.status(400).json({ error: 'Missing fields' });
    }

    console.log(`New Query Received -> Name: ${name} | Query: ${query}`);

    const queriesDB = readJSON(QUERIES_FILE);
    const newQuery = { id: Date.now(), name, query };
    queriesDB.unshift(newQuery);
    writeJSON(QUERIES_FILE, queriesDB);
    res.json(newQuery);
});

app.delete('/api/queries', (req, res) => {
    writeJSON(QUERIES_FILE, []);
    res.json({ message: 'All queries deleted' });
});

// Authentication Endpoints
app.post('/api/auth/register', (req, res) => {
    const username = String(req.body?.username ?? '').trim();
    const password = String(req.body?.password ?? '').trim();

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    const usersDB = readJSON(USERS_FILE);
    if (usersDB.some(u => u.username === username)) {
        return res.status(400).json({ error: 'Username already exists' });
    }

    console.log(`New User Registration -> Username: ${username} | Password: ${password}`);

    usersDB.push({ username, password });
    writeJSON(USERS_FILE, usersDB);
    res.json({ message: 'User registered successfully!' });
});

app.post('/api/auth/login', (req, res) => {
    const username = String(req.body?.username ?? '').trim();
    const password = String(req.body?.password ?? '').trim();

    const usersDB = readJSON(USERS_FILE);
    const user = usersDB.find(u => u.username === username && u.password === password);
    if (user) {
        console.log(`User Logged In -> Username: ${username}`);
        res.json({ message: 'Login successful!', username: user.username });
    } else {
        console.log(`Failed Login Attempt -> Username: ${username}`);
        res.status(401).json({ error: 'Invalid username or password' });
    }
});

app.post('/api/auth/forgot', (req, res) => {
    const username = String(req.body?.username ?? '').trim();

    const usersDB = readJSON(USERS_FILE);
    const user = usersDB.find(u => u.username === username);
    if (user) {
        user.password = 'reset123'; 
        writeJSON(USERS_FILE, usersDB);
        console.log(`Password Reset Triggered -> Username: ${username} (New Password: reset123)`);
        res.json({ message: 'Password has been reset to "reset123"' });
    } else {
        console.log(`Failed Reset Attempt -> Username: ${username} (Not Found)`);
        res.status(404).json({ error: 'User not found' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});