# MoneyBrain AI – AI Financial Advisor for Indian Market
### Complete Production-Level Fintech Platform

---

## WHAT IS MoneyBrain AI?

MoneyBrain AI is a full-stack AI-powered financial advisor platform built specifically
for Indian investors. It provides:

- AI chatbot for SIP, mutual fund, stock & tax advice (Gemini/Claude AI)
- SIP growth calculator with compound interest projections
- Loan eligibility checker (EMI, CIBIL, DTI – Indian banking standards)
- Real-time NSE/BSE stock market dashboard (Alpha Vantage API)
- AI portfolio optimizer with asset allocation charts
- Financial document analyzer (bank statements, salary slips)
- Risk profile assessment with personalized recommendations
- JWT-secured user accounts with Supabase database

---

## PROJECT STRUCTURE

```
MoneyBrain AI/
├── backend/
│   ├── server.js                       Entry point
│   ├── app.js                          Express app + middleware
│   ├── .env.example                    ← COPY to .env and fill keys
│   ├── package.json
│   ├── routes/
│   │   ├── authRoutes.js               POST /register /login  GET /me
│   │   ├── advisorRoutes.js            POST /analyze /chat    GET /history
│   │   ├── loanRoutes.js               POST /eligibility      GET /history
│   │   ├── investmentRoutes.js         POST /sip-simulate     GET/POST /
│   │   ├── documentRoutes.js           POST /analyze          GET /
│   │   ├── stockRoutes.js              GET /indices /search /:symbol /gainers /losers
│   │   └── portfolioRoutes.js          POST /optimize
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── advisorController.js
│   │   ├── loanController.js
│   │   ├── investmentController.js
│   │   ├── documentController.js
│   │   └── stockController.js
│   ├── services/
│   │   ├── geminiService.js            ← All Gemini AI calls
│   │   ├── sipService.js               SIP compound-interest engine
│   │   ├── loanService.js              EMI, CIBIL, FOIR calculations
│   │   ├── stockMarketService.js       Alpha Vantage + mock fallback
│   │   ├── portfolioOptimizationService.js
│   │   └── supabaseService.js          Supabase client
│   └── middlewares/
│       ├── authMiddleware.js           JWT verification
│       └── errorMiddleware.js          Global error handler
│
├── frontend/
│   ├── pages/
│   │   ├── index.js                    Redirect → /dashboard or /login
│   │   ├── login.jsx                   Sign-in page
│   │   ├── register.jsx                Registration page
│   │   ├── dashboard.jsx               ← MAIN APP SHELL (all tabs here)
│   │   └── stock-market.jsx            Standalone stock page
│   ├── components/
│   │   ├── Navbar.jsx                  Top bar with live indices
│   │   ├── Sidebar.jsx                 Left navigation
│   │   ├── Dashboard.jsx               Financial overview
│   │   ├── FinancialProfileForm.jsx    Profile editor
│   │   ├── ChatbotAdvisor.jsx          AI chat interface
│   │   ├── SipCalculator.jsx           SIP growth planner
│   │   ├── LoanEligibilityChecker.jsx  Loan checker
│   │   ├── MarketOverview.jsx          Stock market dashboard
│   │   ├── StockSearch.jsx             Stock search bar
│   │   ├── StockChart.jsx              Price history chart
│   │   ├── StockDetails.jsx            Stock detail panel
│   │   └── PortfolioAdvisor.jsx        AI portfolio optimizer
│   ├── services/
│   │   ├── apiService.js               All backend API calls
│   │   └── authService.js              JWT token management
│   ├── styles/globals.css
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── .env.local.example             ← COPY to .env.local and fill
│
├── database/
│   └── schema.sql                      ← Run in Supabase SQL editor
│
├── automation/
│   └── n8n_workflow.json              ← Import into n8n
│
└── docs/
    └── SETUP_GUIDE.md                 Detailed deployment guide
```

---

## ══════════════════════════════════════════
## STEP-BY-STEP SETUP AFTER DOWNLOADING ZIP
## ══════════════════════════════════════════

### PREREQUISITES

Install these before starting:
- Node.js v18 or higher  →  https://nodejs.org
- Git (optional)          →  https://git-scm.com
- A code editor           →  VS Code recommended

---

### STEP 1 – GET YOUR API KEYS (do this first)

You need 3 free API keys. Open these in a browser:

#### A. Supabase (free database + auth)
1. Go to https://supabase.com and click "Start for free"
2. Create a new project (choose a region near India, e.g. Singapore)
3. Wait ~2 minutes for project to spin up
4. Go to Project Settings → API
5. Copy:
   - "Project URL"        → this is your SUPABASE_URL
   - "service_role" key   → this is your SUPABASE_SERVICE_KEY
   ⚠️  NEVER expose service_role key in the frontend

#### B. Google Gemini AI (free tier available)
1. Go to https://makersuite.google.com/app/apikey
2. Sign in with a Google account
3. Click "Create API Key"
4. Copy the key → this is your GEMINI_API_KEY
   Free tier: 60 requests/minute, 1500/day

#### C. Alpha Vantage (stock market data – free)
1. Go to https://www.alphavantage.co/support/#api-key
2. Enter your email and click "GET FREE API KEY"
3. Copy the key → this is your ALPHA_VANTAGE_API_KEY
   Free tier: 25 requests/day (mock data used as fallback)

---

### STEP 2 – SET UP THE DATABASE

1. In Supabase, go to your project → SQL Editor
2. Click "New Query"
3. Open the file: `database/schema.sql`
4. Copy the ENTIRE contents and paste into the SQL editor
5. Click "Run" (green button)
6. You should see: "Success. No rows returned."
7. Go to Table Editor → you should see 7 tables created

---

### STEP 3 – SET UP THE BACKEND

Open a terminal and navigate to the project:

```bash
# 1. Go into backend folder
cd MoneyBrain AI/backend

# 2. Install dependencies (takes ~30 seconds)
npm install

# 3. Create your .env file from the example
cp .env.example .env
```

Now open `.env` in your code editor and fill in ALL values:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

JWT_SECRET=MyMoneyBrain AISecretKey2025PleaseChangeThis32Chars
JWT_EXPIRES_IN=7d

SUPABASE_URL=https://abcdefghijklmnop.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

GEMINI_API_KEY=AIzaSyB...your_key_here

ALPHA_VANTAGE_API_KEY=ABCD1234EFGH5678
```

Start the backend:

```bash
npm run dev
```

✅ You should see:
```
╔════════════════════════════════════════╗
║     MoneyBrain AI Backend Server Running      ║
║     Port : 5000                        ║
╚════════════════════════════════════════╝
```

Test it works:
```bash
curl http://localhost:5000/health
# Should return: {"status":"ok","service":"MoneyBrain AI API"}
```

---

### STEP 4 – SET UP THE FRONTEND

Open a NEW terminal (keep the backend running):

```bash
# 1. Go into frontend folder
cd MoneyBrain AI/frontend

# 2. Install dependencies
npm install

# 3. Create .env.local file
cp .env.local.example .env.local
```

Open `.env.local` in your editor – it should contain:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

✅ You should see:
```
ready - started server on 0.0.0.0:3000
```

Open your browser and go to: **http://localhost:3000**

---

### STEP 5 – CREATE YOUR FIRST ACCOUNT

1. Go to http://localhost:3000
2. You'll be redirected to /login
3. Click "Create one free" → go to /register
4. Fill in your name, email, password
5. Click "Create Account"
6. You'll be taken to the dashboard automatically

---

### STEP 6 – TEST EACH FEATURE

| Feature | How to test |
|---------|-------------|
| Dashboard | Update your income/savings in the profile form |
| AI Advisor | Click "Chat with AI Advisor" and ask a question |
| SIP Planner | Adjust the sliders and see projections update |
| Loan Checker | Enter ₹20,00,000 loan, 20 years, 750 CIBIL score |
| Stock Market | Search "RELIANCE" or "TCS" |
| Portfolio AI | Fill form → click "Generate AI Portfolio" |
| Documents | Paste any bank statement text → click Analyse |
| Risk Profile | Answer all 5 questions → click Get Profile |

---

### THINGS YOU MUST ADD (Important Customisations)

#### 1. JWT Secret (REQUIRED for production)
In `backend/.env`, change JWT_SECRET to something random and long:
```
JWT_SECRET=Xk9#mP2$vQ8nL5wZ3aR7yU1jF4hG6bD0eT
```
Generate one: https://generate-secret.vercel.app/32

#### 2. Real Alpha Vantage Key (for live stock data)
- Get free key at: https://www.alphavantage.co
- Replace `ALPHA_VANTAGE_API_KEY=demo` in .env
- Free plan: 25 requests/day
- Premium plan ($50/mo): unlimited + realtime BSE data

#### 3. Real NSE/BSE Data (advanced)
The `stockMarketService.js` has mock data built in.
For production live data, replace the Alpha Vantage calls with:
- NSE Official API: https://www.nseindia.com/api
- Upstox Developer API: https://upstox.com/developer
- Zerodha Kite Connect: https://kite.trade/docs/connect/v3

#### 4. Email Notifications
In `backend/services/`, create `emailService.js` using:
- Nodemailer + Gmail SMTP (free)
- SendGrid (free 100 emails/day)
- Resend (free 3000 emails/month)

#### 5. File Upload for Documents
Currently documents are pasted as text.
To support actual PDF/image uploads:
1. Install: `npm install multer pdf-parse`
2. Update `documentController.js` to handle multipart form data
3. Use `pdf-parse` to extract text from PDFs
4. Store files in Supabase Storage

#### 6. Push Notifications
For the n8n workflow notify step:
- Add Firebase Cloud Messaging (FCM) to your frontend
- Or use OneSignal (free tier available)
- Update `backend/routes/` to add a `/api/notifications` endpoint

#### 7. HTTPS / SSL (required for production)
Use Nginx as reverse proxy:
```nginx
server {
  listen 443 ssl;
  server_name api.yourdomain.com;
  location / { proxy_pass http://localhost:5000; }
}
```

---

### DEPLOYMENT (Go Live)

#### Frontend → Vercel (free)
```bash
cd frontend
npm install -g vercel
vercel
# Follow prompts, set NEXT_PUBLIC_API_URL to your backend URL
```

#### Backend → Railway (free tier)
1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub"
3. Connect your repo, select the `/backend` folder
4. Add all .env variables in Railway's Variables tab
5. Railway gives you a URL like https://MoneyBrain AI-api.railway.app

#### OR Backend → Render (free)
1. Go to https://render.com
2. New → Web Service → connect your repo
3. Build Command: `npm install`
4. Start Command: `node server.js`
5. Add environment variables

#### Database – already on Supabase cloud ✅

---

### ADDING THE n8n AUTOMATION

1. Install n8n: `npm install -g n8n`
2. Start: `n8n start`
3. Open: http://localhost:5678
4. Go to Workflows → Import from File
5. Select `automation/n8n_workflow.json`
6. Update the HTTP node URLs to your actual backend URL
7. Add your Supabase credentials in the Supabase nodes
8. Click "Activate" to enable the workflow

---

### SECURITY CHECKLIST BEFORE GOING LIVE

- [ ] Change JWT_SECRET to a random 32+ char string
- [ ] Set NODE_ENV=production in .env
- [ ] Add HTTPS / SSL certificate
- [ ] Set FRONTEND_URL to your actual domain (not localhost)
- [ ] Enable Supabase RLS (already in schema.sql)
- [ ] Remove console.log statements (or use a logger like Winston)
- [ ] Add input validation (express-validator already installed)
- [ ] Rate limit is set to 150 req/15min – tune as needed
- [ ] Regularly rotate your API keys
- [ ] Set up database backups in Supabase (automatic on Pro plan)

---

### API ENDPOINTS QUICK REFERENCE

```
POST   /api/auth/register              Create account
POST   /api/auth/login                 Login, get JWT token
GET    /api/auth/me                    Get current user

POST   /api/advisor/analyze            AI profile analysis
POST   /api/advisor/chat               AI chatbot message
GET    /api/advisor/history            Past recommendations

POST   /api/investments/sip-simulate   SIP projection calc
GET    /api/investments                User investments
POST   /api/investments                Add investment

POST   /api/loans/eligibility          Loan eligibility check
GET    /api/loans/history              Past loan checks

POST   /api/documents/analyze          AI document analysis
GET    /api/documents                  Document history

GET    /api/stocks/indices             NSE/BSE index values
GET    /api/stocks/search?q=RELIANCE   Stock search
GET    /api/stocks/gainers             Top gainers
GET    /api/stocks/losers              Top losers
GET    /api/stocks/RELIANCE.BSE        Stock quote
GET    /api/stocks/RELIANCE.BSE/history?days=30

POST   /api/portfolio/optimize         AI portfolio
```

---

### TROUBLESHOOTING

| Problem | Fix |
|---------|-----|
| "Cannot connect to backend" | Make sure `npm run dev` is running in /backend |
| "Invalid token" | Your JWT_SECRET may be different from when token was issued – clear localStorage |
| AI returns no response | Check GEMINI_API_KEY is valid in .env |
| Stock data shows mock | Normal – set a real ALPHA_VANTAGE_API_KEY |
| Supabase error on register | Run schema.sql in Supabase SQL editor first |
| Port 5000 already in use | Change PORT=5001 in .env |
| npm install fails | Make sure Node.js v18+ is installed |

---

## 👨‍💻 Author

Developed and maintained by **Prabhav Saxena**.

- GitHub: [@Prabhav-1525](https://github.com/Prabhav-1525)
- LinkedIn: [Prabhav Saxena](https://www.linkedin.com/in/prabhav-saxena15)
- Email: prabhavsaxena1525@gmail.com

