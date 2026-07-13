# ☕ Cafe Biblio — Full-Stack Web Application

> **Blend of Beans and Books** — India's premier specialty coffee experience.

Full-stack web app built with **HTML5 · Bootstrap 5 · Node.js · Express.js · MongoDB (Mongoose)**.

---

## 📁 Project Structure

```
cafe-biblio/
├── public/
│   ├── index.html          # Home page
│   ├── contact.html        # Contact page with working form
│   ├── cafehours.html      # Cafe hours with live open/closed status
│   ├── css/style.css       # Full custom Bootstrap 5 theme
│   └── js/
│       ├── main.js         # Navbar, AOS, scroll-to-top, loader
│       ├── contact.js      # Form validation + API submission
│       └── hours.js        # Live IST clock + today highlight
├── server/
│   └── server.js           # Express + Mongoose API
├── .env.example            # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ → https://nodejs.org
- **MongoDB Community** → https://www.mongodb.com/try/download/community

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Your `.env` should look like:
```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/cafe_biblio
CORS_ORIGIN=http://localhost:3000
```

> **No database setup needed!** MongoDB creates the database and collection automatically on first form submission.

### 3. Start MongoDB
```bash
# Windows (run as Administrator)
net start MongoDB

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 4. Run the server
```bash
npm start        # production
npm run dev      # development (auto-restart)
```

### 5. Open browser
```
http://localhost:3000
```

---

## 🔌 API Endpoints

| Method | Endpoint       | Description                        |
|--------|----------------|------------------------------------|
| POST   | `/api/contact` | Save contact form to MongoDB       |
| GET    | `/api/health`  | Server + MongoDB connection status |

### POST `/api/contact` — Request body:
```json
{
  "name":    "Priya Nair",
  "email":   "priya@example.com",
  "subject": "Table Reservation",
  "message": "I'd like to book a table for 4 people on Sunday."
}
```

**Success (201):**
```json
{ "success": true, "message": "Your message has been received.", "id": "64f3a..." }
```

---

## 🗄️ MongoDB Schema

Collection: `contacts`

| Field      | Type   | Constraints                |
|------------|--------|----------------------------|
| name       | String | required, max 100 chars    |
| email      | String | required, valid email      |
| subject    | String | required, max 255 chars    |
| message    | String | required, max 2000 chars   |
| createdAt  | Date   | auto (Mongoose timestamps) |
| updatedAt  | Date   | auto (Mongoose timestamps) |

> MongoDB creates the `cafe_biblio` database and `contacts` collection automatically — no manual setup required.

---

## 🔒 Security

| Feature | How |
|---------|-----|
| HTTP Headers | `helmet` |
| Rate Limiting | 100 req/15min global · 10 req/hr on `/api/contact` |
| CORS | Locked to `CORS_ORIGIN` env variable |
| NoSQL Injection | Mongoose schema typing + sanitize-html |
| XSS Prevention | `sanitize-html` strips all tags server-side |
| Input Validation | `validator.js` + length/type checks |
| Body Size | 10kb max |
| No Hardcoded Secrets | All config via `.env` |

---

## 🌐 MongoDB Atlas (Cloud — Optional)

To use cloud MongoDB instead of local, replace `MONGO_URI` in `.env`:

```env
MONGO_URI=mongodb+srv://yourUser:yourPassword@cluster0.xxxxx.mongodb.net/cafe_biblio
```

Get a free cluster at https://www.mongodb.com/atlas

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, Bootstrap 5.3, Bootstrap Icons, Vanilla JS |
| Fonts | Cormorant Garamond + DM Sans |
| Backend | Node.js 18+, Express 4 |
| Database | MongoDB via Mongoose ODM |
| Security | Helmet, express-rate-limit, cors, sanitize-html, validator |
