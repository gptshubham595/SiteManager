require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const db = require('./data/db');

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer for photo uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage });

// Auth Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// --- AUTH ROUTES ---
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const user = db.getUsers().find(u => u.username === username && u.password === password);

    if (user) {
        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
        res.json({ token, role: user.role, name: user.name });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
});

// --- ADMIN ROUTES ---
app.post('/api/projects', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    const project = {
        id: 'proj_' + Date.now(),
        ...req.body,
        state: 'In Progress', // Default state
        createdAt: new Date().toISOString()
    };
    db.saveProject(project);
    res.json(project);
});

app.get('/api/projects', authenticateToken, (req, res) => {
    res.json(db.getProjects());
});

app.patch('/api/projects/:id/state', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    const updated = db.updateProject(req.params.id, { state: req.body.state });
    if (updated) res.json(updated);
    else res.status(404).json({ message: 'Project not found' });
});

app.post('/api/users', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    const newUser = {
        id: 'user_' + Date.now(),
        ...req.body
    };
    db.saveUser(newUser);
    res.json({ message: 'User created' });
});

app.get('/api/users', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    res.json(db.getUsers());
});

// --- LABORER ROUTES ---
app.post('/api/attendance', authenticateToken, upload.single('photo'), (req, res) => {
    if (req.user.role !== 'laborer') return res.sendStatus(403);
    const entry = {
        id: 'att_' + Date.now(),
        userId: req.user.id,
        userName: req.user.username,
        projectId: req.body.projectId,
        projectName: req.body.projectName,
        laborCount: req.body.laborCount,
        photoUrl: req.file ? `/uploads/${req.file.filename}` : null,
        timestamp: new Date().toISOString()
    };
    db.saveAttendance(entry);
    res.json(entry);
});

app.post('/api/updates', authenticateToken, (req, res) => {
    if (req.user.role !== 'laborer') return res.sendStatus(403);
    const update = {
        id: 'upd_' + Date.now(),
        userId: req.user.id,
        projectId: req.body.projectId,
        workDone: req.body.workDone,
        timestamp: new Date().toISOString()
    };
    db.saveUpdate(update);
    res.json(update);
});

// --- DASHBOARD DATA ---
app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
    // Aggregate data for charts
    const attendance = db.getAttendance();
    const projects = db.getProjects();

    res.json({
        attendance,
        projects,
        summary: {
            totalProjects: projects.length,
            activeLabor: attendance.reduce((sum, a) => sum + parseInt(a.laborCount || 0), 0)
        }
    });
});

app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});
