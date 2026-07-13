/**
 * Cafe Biblio – server.js
 * Express + MongoDB (Mongoose) backend
 */

'use strict';

require('dotenv').config();

const express      = require('express');
const helmet       = require('helmet');
const rateLimit    = require('express-rate-limit');
const cors         = require('cors');
const mongoose     = require('mongoose');
const path         = require('path');
const sanitizeHtml = require('sanitize-html');
const validator    = require('validator');

const app  = express();
const DEFAULT_PORT = Number(process.env.PORT) || 3000;

/* ─────────────────────────────────────────────
   Security middleware
───────────────────────────────────────────── */
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc:  ["'self'", "'unsafe-inline'", "'unsafe-hashes'", "cdn.jsdelivr.net", "cdn.tailwindcss.com", "unpkg.com", "cdnjs.cloudflare.com"],
            scriptSrcAttr: ["'self'", "'unsafe-inline'", "'unsafe-hashes'"],
            styleSrc:   ["'self'", "'unsafe-inline'", "cdn.jsdelivr.net", "cdn.tailwindcss.com", "fonts.googleapis.com", "unpkg.com", "cdnjs.cloudflare.com"],
            fontSrc:    ["'self'", "fonts.gstatic.com", "cdn.jsdelivr.net", "cdnjs.cloudflare.com"],
            imgSrc:     ["'self'", "data:", "https:", "images.unsplash.com", "*.googleapis.com", "*.gstatic.com", "plus.unsplash.com"],
            frameSrc:   ["'self'", "*.google.com"],
            connectSrc: ["'self'"],
        }
    }
}));

const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
    : ['http://localhost:3000'];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST'],
    optionsSuccessStatus: 200
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// Global rate limit – applied only to API routes, not static files
app.use('/api', rateLimit({
    windowMs: 15 * 60 * 1000,  // 15 minutes
    max: 500,                   // 500 API requests per window
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Please try again later.' }
}));

// Stricter limit for contact form
const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: { success: false, message: 'Too many messages sent. Please wait before trying again.' }
});

/* ─────────────────────────────────────────────
   MongoDB connection (Mongoose)
───────────────────────────────────────────── */
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cafe_biblio';

mongoose.connect(MONGO_URI)
    .then(() => console.log('✅  MongoDB connected:', MONGO_URI))
    .catch(err => {
        console.error('❌  MongoDB connection failed:', err.message);
        console.warn('⚠️   Server will start but DB features will be unavailable.');
    });

mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'));
mongoose.connection.on('reconnected',  () => console.log('✅  MongoDB reconnected'));

/* ─────────────────────────────────────────────
   Mongoose Schema & Model
───────────────────────────────────────────── */
const contactSchema = new mongoose.Schema(
    {
        name:    { type: String, required: true, trim: true, maxlength: 100 },
        email:   { type: String, required: true, trim: true, lowercase: true, maxlength: 255 },
        subject: { type: String, required: true, trim: true, maxlength: 255 },
        message: { type: String, required: true, trim: true, maxlength: 2000 },
    },
    {
        timestamps: true   // adds createdAt + updatedAt automatically
    }
);

// Index for fast email queries
contactSchema.index({ email: 1 });
contactSchema.index({ createdAt: -1 });

const Contact = mongoose.model('Contact', contactSchema);

/* ─────────────────────────────────────────────
   Input sanitisation helpers
───────────────────────────────────────────── */
function sanitizeText(str, maxLen = 255) {
    if (typeof str !== 'string') return '';
    return sanitizeHtml(str.trim(), { allowedTags: [], allowedAttributes: {} }).slice(0, maxLen);
}

function validateContactInput(body) {
    const errors = {};

    const name = sanitizeText(body.name, 100);
    if (!name)          errors.name = 'Name is required.';
    else if (name.length < 2) errors.name = 'Name must be at least 2 characters.';

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email)                        errors.email = 'Email is required.';
    else if (!validator.isEmail(email)) errors.email = 'Please provide a valid email address.';
    else if (email.length > 255)        errors.email = 'Email must be under 255 characters.';

    const subject = sanitizeText(body.subject, 255);
    if (!subject)             errors.subject = 'Subject is required.';
    else if (subject.length < 3) errors.subject = 'Subject must be at least 3 characters.';

    const message = sanitizeText(body.message, 2000);
    if (!message)              errors.message = 'Message is required.';
    else if (message.length < 10) errors.message = 'Message must be at least 10 characters.';

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
        sanitized: { name, email, subject, message }
    };
}

/* ─────────────────────────────────────────────
   API Routes
───────────────────────────────────────────── */

/**
 * POST /api/contact
 * Validate → sanitize → save to MongoDB
 */
app.post('/api/contact', contactLimiter, async (req, res) => {
    const { isValid, errors, sanitized } = validateContactInput(req.body);

    if (!isValid) {
        return res.status(422).json({
            success: false,
            message: 'Validation failed. Please check your input.',
            errors
        });
    }

    try {
        const doc = await Contact.create(sanitized);
        console.log(`[Contact] Saved: id=${doc._id} email=${doc.email}`);

        return res.status(201).json({
            success: true,
            message: "Your message has been received. We'll be in touch within 24 hours!",
            id: doc._id
        });
    } catch (err) {
        console.error('[Contact] Save error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'An internal error occurred. Please try again shortly.'
        });
    }
});

/**
 * GET /api/health
 * DB + server health check
 */
app.get('/api/health', (_req, res) => {
    const states = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
    res.json({
        status:    'ok',
        service:   'Cafe Biblio API',
        timestamp: new Date().toISOString(),
        database:  states[mongoose.connection.readyState] || 'unknown'
    });
});

/* ─────────────────────────────────────────────
   Static files
───────────────────────────────────────────── */
app.use(express.static(path.join(__dirname, 'public'), {
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : '0',
    etag: true
}));

// Fallback – serve index.html for unknown routes
app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* ─────────────────────────────────────────────
   Global error handler
───────────────────────────────────────────── */
app.use((err, _req, res, _next) => {
    console.error('[Server Error]', err.message);
    res.status(500).json({ success: false, message: 'Internal server error.' });
});

/* ─────────────────────────────────────────────
   Start
───────────────────────────────────────────── */
const MAX_PORT_ATTEMPTS = 10;

function startServer(port, attempt = 1) {
    const server = app.listen(port, () => {
        console.log(`
╔════════════════════════════════════════╗
║   ☕  Cafe Biblio Server               ║
║   Running on http://localhost:${port}    ║
╚════════════════════════════════════════╝
        `);
    });

    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            if (attempt < MAX_PORT_ATTEMPTS) {
                const nextPort = port + 1;
                console.warn(`⚠️  Port ${port} is already in use. Trying port ${nextPort}...`);
                startServer(nextPort, attempt + 1);
            } else {
                console.error(`❌  Failed to bind after ${MAX_PORT_ATTEMPTS} attempts. Please free a port or set PORT to a different value.`);
                process.exit(1);
            }
        } else {
            console.error('❌  Server error:', err);
            process.exit(1);
        }
    });
}

startServer(DEFAULT_PORT);

module.exports = app;
