# 🏛️ GovGuide AI — Government Scheme Eligibility Portal

**GovGuide AI** is a bilingual citizen empowerment web portal that helps Indian individuals and families discover eligible government welfare schemes, understand document requirements, track applications, and get AI-assisted guidance — all in one place.

> 🎓 Final Year College Project | Tamil Nadu, India

---

## 🌟 Key Features

1. **⚡ Instant Eligibility Evaluator**
   - Evaluates citizen profiles against 22 central government schemes.
   - Checks Age, Household Income, Occupation, Gender, Social Category, and Location.
   - Generates Match Scores (%) and highlights passed criteria vs. blocking factors.

2. **📄 Document Readiness Checklist**
   - Lists mandatory documents per eligible scheme.
   - Explains *why* each document is needed and *how to obtain* it.
   - Shows official government portal links and helpline numbers.

3. **🤖 GuideX AI Assistant**
   - Built-in smart fallback engine — works without any paid API key.
   - Optional Google Gemini integration via `GEMINI_API_KEY` in `.env`.
   - Answers questions about schemes, eligibility, and documents in English or Tamil.

4. **🌐 Bilingual Interface (English & Tamil)**
   - Full UI translation across Dashboard, Home, Login, and Register pages.
   - Language preference saved in `localStorage` and persists across all pages.
   - Scheme names, document names, action plan steps — all translated.

5. **📊 Application Lifecycle Tracker**
   - Track application status: Ready → Submitted → Under Review → Approved / Rejected.
   - User-managed progress tracking with official Reference ID input.

6. **🧮 Interactive Subsidy & EMI Calculator**
   - Scheme-specific calculators for PMEGP, MUDRA, PMAY, PM SVANidhi.
   - Real-time subsidy %, own contribution, and EMI calculation with sliders.

7. **🎴 3D Digital Beneficiary Card**
   - Mouse-parallax 3D card with flip animation showing citizen profile summary.
   - Front: name, category, state, occupation. Back: barcode, QR, helplines.

8. **🔍 "Why Am I Not Eligible?" Explainer**
   - Collapsible card showing exactly which conditions blocked eligibility.
   - Actionable fix suggestions for each blocking reason.

9. **🔊 Voice Readout (Web Speech API)**
   - Scheme names, benefits, and document lists can be read aloud.
   - Uses Tamil and Indian English voices where available.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Backend | FastAPI (Python 3.11+) |
| Database | SQLite (via SQLAlchemy) |
| Styling | Custom CSS (no Tailwind) |
| Icons | Lucide React |
| AI Chat | Google Gemini API / Built-in RAG fallback |
| Auth | JWT (python-jose) + bcrypt |

---

## 📁 Project Structure

```
GOVGUIDEAI/
├── frontend/                        # React + Vite frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx             # Landing page
│   │   │   ├── Login.jsx            # Login page
│   │   │   ├── Register.jsx         # Registration page
│   │   │   ├── Dashboard.jsx        # Main app dashboard
│   │   │   └── Dashboard.css        # Dashboard styles
│   │   ├── components/
│   │   │   ├── AudioReaderButton.jsx       # Voice readout button
│   │   │   ├── SubsidyCalculator.jsx       # EMI & subsidy calculator
│   │   │   ├── DigitalBeneficiaryCard.jsx  # 3D beneficiary card
│   │   │   └── EligibilityExplainerCard.jsx # Why not eligible explainer
│   │   └── utils/
│   │       ├── translations.js      # English + Tamil UI strings
│   │       ├── contentTranslations.js # Scheme/doc bilingual dictionary
│   │       └── speechHelper.js      # Web Speech API helper
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/                         # FastAPI Python backend
│   ├── app/
│   │   ├── main.py                  # FastAPI app entry point
│   │   ├── models.py                # SQLAlchemy models
│   │   ├── database.py              # DB connection
│   │   ├── agents/
│   │   │   └── eligibility_agent.py # Scheme eligibility rules engine
│   │   └── routers/
│   │       ├── auth.py              # Login / Register endpoints
│   │       ├── schemes.py           # Scheme matching API
│   │       └── chat.py              # GuideX AI chat endpoint
│   ├── seed_schemes.py              # 22 government schemes seed data
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+

### 1. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
python seed_schemes.py       # Seed the 22 government schemes
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Backend runs at: **http://127.0.0.1:8000**

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

### 3. (Optional) AI Chat with Gemini

Create a `.env` file in the `backend/` folder:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

If left blank, the built-in keyword-based RAG engine handles all chat queries automatically.

---

## 🗃️ Government Schemes Covered (22 Schemes)

| Category | Schemes |
|---|---|
| Agriculture | PM-KISAN, DAY-NRLM |
| Business & MSME | PMEGP, PMMY, Stand-Up India, SISFS, PM SVANidhi |
| Education | PM-USP, Pre-Matric Scholarship, Post-Matric Scholarship, PMKVY, NAPS |
| Healthcare | Ayushman Bharat (PMJAY) |
| Housing | PMAY-U, PMAY-G |
| Insurance | PMJJBY, PMSBY |
| Pension | APY, IGNOAPS |
| Women & Child | SSY, PMMVY, AAY |

---

## 🌐 Language Support

| Language | Status |
|---|---|
| English | ✅ Fully implemented |
| Tamil (தமிழ்) | ✅ Fully implemented |

---

## 👥 Team

| Name | Role |
|---|---|
| [Your Name] | Full Stack Development |
| [Friend's Name] | [Their contribution] |

---

## 📜 License

This project is built for academic purposes as a final year college project.
