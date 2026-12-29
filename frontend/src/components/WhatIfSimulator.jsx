import { useMemo, useState } from "react";
import {
  SlidersHorizontal,
  RotateCcw,
  ArrowRight,
  CircleCheck,
  CircleX,
  Sparkles,
  X,
} from "lucide-react";
import { tr } from "../utils/contentTranslations";
import "./WhatIfSimulator.css";

// Statutory rule profiles for the 22 Central Government schemes
// Mirrors backend/seed_schemes.py & eligibility_agent.py core thresholds
const SCHEME_RULES = [
  {
    id: "pm-kisan",
    name: "PM-KISAN",
    occupations: ["Farmer"],
    categories: ["All"],
    minAge: null,
    maxAge: null,
    maxIncome: null,
    benefitEn: "₹6,000 / year direct benefit",
    benefitTa: "ஆண்டுக்கு ₹6,000 நேரடி உதவி",
  },
  {
    id: "pmegp",
    name: "Prime Minister's Employment Generation Programme (PMEGP)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 18,
    maxAge: null,
    maxIncome: null,
    benefitEn: "15–35% margin money subsidy",
    benefitTa: "15–35% தொழில் மானியம்",
  },
  {
    id: "pm-usp",
    name: "PM-USP Central Sector Scheme of Scholarship for College and University Students",
    occupations: ["Student"],
    categories: ["All"],
    minAge: 17,
    maxAge: 30,
    maxIncome: 450000,
    minClass12: 80,
    benefitEn: "₹12,000–₹20,000 / year scholarship",
    benefitTa: "ஆண்டுக்கு ₹12,000–₹20,000 உதவித்தொகை",
  },
  {
    id: "pmay-u",
    name: "Pradhan Mantri Awas Yojana – Urban (PMAY-U)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 18,
    maxAge: null,
    maxIncome: 1800000,
    benefitEn: "Affordable housing & interest subsidy",
    benefitTa: "மலிவு விலை வீட்டு வசதி & வட்டி மானியம்",
  },
  {
    id: "pmay-g",
    name: "Pradhan Mantri Awas Yojana – Gramin (PMAY-G)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 18,
    maxAge: null,
    maxIncome: 300000,
    benefitEn: "₹1.2L–₹1.3L pucca house grant",
    benefitTa: "வீடு கட்ட ₹1.2L–₹1.3L மானியம்",
  },
  {
    id: "pmjay",
    name: "Ayushman Bharat – PM Jan Arogya Yojana (PMJAY)",
    occupations: ["All"],
    categories: ["All"],
    minAge: null,
    maxAge: null,
    maxIncome: 250000,
    benefitEn: "₹5 lakh / year health cover",
    benefitTa: "ஆண்டுக்கு ₹5 லட்சம் மருத்துவக் காப்பீடு",
  },
  {
    id: "pmmy",
    name: "Pradhan Mantri Mudra Yojana (PMMY)",
    occupations: ["Entrepreneur", "Self-Employed", "Farmer", "All"],
    categories: ["All"],
    minAge: 18,
    maxAge: null,
    maxIncome: null,
    benefitEn: "Collateral-free loans up to ₹10 lakh",
    benefitTa: "பிணையில்லா கடன் ₹10 லட்சம் வரை",
  },
  {
    id: "ssy",
    name: "Sukanya Samriddhi Yojana (SSY)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 0,
    maxAge: 10,
    maxIncome: null,
    gender: "Female",
    benefitEn: "High-interest girl child savings",
    benefitTa: "பெண் குழந்தை சேமிப்பு & வரி விலக்கு",
  },
  {
    id: "pmjjby",
    name: "Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 18,
    maxAge: 50,
    maxIncome: null,
    benefitEn: "₹2 lakh life insurance @ ₹436/yr",
    benefitTa: "₹2 லட்சம் ஆயுள் காப்பீடு (₹436/ஆண்டு)",
  },
  {
    id: "pmsby",
    name: "Pradhan Mantri Suraksha Bima Yojana (PMSBY)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 18,
    maxAge: 70,
    maxIncome: null,
    benefitEn: "₹2 lakh accident cover @ ₹20/yr",
    benefitTa: "₹2 லட்சம் விபத்துக் காப்பீடு (₹20/ஆண்டு)",
  },
  {
    id: "apy",
    name: "Atal Pension Yojana (APY)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 18,
    maxAge: 40,
    maxIncome: null,
    benefitEn: "₹1,000–₹5,000 / mo pension after 60",
    benefitTa: "60க்கு பிறகு ₹1,000–₹5,000 ஓய்வூதியம்",
  },
  {
    id: "ignoaps",
    name: "National Social Assistance Programme – Indira Gandhi National Old Age Pension (IGNOAPS)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 60,
    maxAge: null,
    maxIncome: 150000,
    benefitEn: "Monthly old-age BPL pension",
    benefitTa: "முதியோர் மாதாந்திர ஓய்வூதியம்",
  },
  {
    id: "pmkvy",
    name: "Pradhan Mantri Kaushal Vikas Yojana (PMKVY)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 15,
    maxAge: 45,
    maxIncome: null,
    benefitEn: "Free skill training & certificate",
    benefitTa: "இலவச திறன் பயிற்சி & சான்றிதழ்",
  },
  {
    id: "pre-matric",
    name: "Pre-Matric Scholarship for SC/ST/OBC Students (National Scholarship Portal)",
    occupations: ["Student"],
    categories: ["SC", "ST", "OBC", "BC", "MBC"],
    minAge: 5,
    maxAge: 17,
    maxIncome: 250000,
    benefitEn: "Class 1–10 student scholarship",
    benefitTa: "1–10 வகுப்பு உதவித்தொகை",
  },
  {
    id: "post-matric",
    name: "Post-Matric Scholarship for SC Students",
    occupations: ["Student"],
    categories: ["SC"],
    minAge: 15,
    maxAge: 35,
    maxIncome: 250000,
    benefitEn: "Tuition + maintenance allowance",
    benefitTa: "கல்வி & பராமரிப்பு உதவித்தொகை",
  },
  {
    id: "stand-up",
    name: "Stand-Up India Scheme",
    occupations: ["Entrepreneur", "Self-Employed"],
    categories: ["SC", "ST"],
    genderOrCategory: true,
    minAge: 18,
    maxAge: null,
    maxIncome: null,
    benefitEn: "₹10 lakh – ₹1 crore bank loan",
    benefitTa: "₹10 லட்சம் – ₹1 கோடி கடன்",
  },
  {
    id: "pmmvy",
    name: "Pradhan Mantri Matru Vandana Yojana (PMMVY)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 19,
    maxAge: 45,
    maxIncome: null,
    gender: "Female",
    benefitEn: "₹5,000–₹6,000 maternity support",
    benefitTa: "₹5,000–₹6,000 தாய்மை உதவித்தொகை",
  },
  {
    id: "day-nrlm",
    name: "Deendayal Antyodaya Yojana – National Rural Livelihoods Mission (DAY-NRLM)",
    occupations: ["All"],
    categories: ["All"],
    minAge: 18,
    maxAge: 65,
    maxIncome: 300000,
    gender: "Female",
    benefitEn: "SHG credit & livelihood support",
    benefitTa: "மகளிர் சுயஉதவிக் குழு கடன் உதவி",
  },
  {
    id: "naps",
    name: "National Apprenticeship Promotion Scheme (NAPS)",
    occupations: ["Student", "Unemployed", "All"],
    categories: ["All"],
    minAge: 14,
    maxAge: 35,
    maxIncome: null,
    benefitEn: "Stipend support for apprentices",
    benefitTa: "தொழிற்பயிற்சி உதவித்தொகை",
  },
  {
    id: "aay",
    name: "Antyodaya Anna Yojana (AAY)",
    occupations: ["All"],
    categories: ["All"],
    minAge: null,
    maxAge: null,
    maxIncome: 120000,
    benefitEn: "Subsidised rice ₹3/kg & wheat ₹2/kg",
    benefitTa: "அரிசி ₹3/கிலோ, கோதுமை ₹2/கிலோ",
  },
  {
    id: "sisfs",
    name: "Startup India Seed Fund Scheme (SISFS)",
    occupations: ["Entrepreneur"],
    categories: ["All"],
    minAge: 18,
    maxAge: null,
    maxIncome: null,
    benefitEn: "Up to ₹20L grant / ₹50L convertible",
    benefitTa: "₹20L மானியம் / ₹50L முதலீட்டு உதவி",
  },
  {
    id: "svanidhi",
    name: "PM Street Vendor's AtmaNirbhar Nidhi (PM SVANidhi)",
    occupations: ["Self-Employed", "Entrepreneur"],
    categories: ["All"],
    minAge: 18,
    maxAge: null,
    maxIncome: null,
    benefitEn: "₹10K–₹50K loan + 7% subsidy",
    benefitTa: "₹10K–₹50K கடன் + 7% வட்டி மானியம்",
  },
];

function parseIncomeValue(raw) {
  if (!raw && raw !== 0) return 200000;
  const s = String(raw).toLowerCase().replace(/,/g, "");
  if (s.includes("below") && s.includes("1")) return 75000;
  if (s.includes("1") && s.includes("2.5")) return 180000;
  if (s.includes("2.5") && s.includes("5")) return 350000;
  if (s.includes("5") && s.includes("8")) return 650000;
  if (s.includes("above") || s.includes("8+")) return 950000;
  const digits = s.match(/\d+(\.\d+)?/);
  if (!digits) return 200000;
  const num = Number(digits[0]);
  return Number.isFinite(num) ? Math.min(2000000, Math.max(0, num)) : 200000;
}

function formatINR(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function evaluateRule(rule, sim, isTa) {
  const fails = [];

  if (rule.minAge !== null && sim.age < rule.minAge) {
    fails.push(isTa ? `வயது ${rule.minAge}+ தேவை` : `Needs age ${rule.minAge}+`);
  }
  if (rule.maxAge !== null && sim.age > rule.maxAge) {
    fails.push(isTa ? `அதிகபட்ச வயது ${rule.maxAge}` : `Max age ${rule.maxAge}`);
  }
  if (rule.maxIncome !== null && sim.income > rule.maxIncome) {
    fails.push(
      isTa
        ? `வருமானம் ≤ ${formatINR(rule.maxIncome)} தேவை`
        : `Income ≤ ${formatINR(rule.maxIncome)}`
    );
  }
  if (
    rule.occupations &&
    !rule.occupations.includes("All") &&
    !rule.occupations.includes(sim.occupation)
  ) {
    fails.push(
      isTa
        ? `தொழில்: ${rule.occupations.join("/")}`
        : `Role: ${rule.occupations.join("/")}`
    );
  }
  if (rule.genderOrCategory) {
    const isWomen = sim.gender === "Female";
    const isScSt = rule.categories.includes(sim.category);
    if (!isWomen && !isScSt) {
      fails.push(isTa ? "பெண்கள் அல்லது SC/ST தேவை" : "Female or SC/ST required");
    }
  } else {
    if (rule.gender && sim.gender !== rule.gender) {
      fails.push(isTa ? "பெண்கள் மட்டும்" : `${rule.gender} only`);
    }
    if (
      rule.categories &&
      !rule.categories.includes("All") &&
      !rule.categories.includes(sim.category)
    ) {
      fails.push(
        isTa
          ? `பிரிவு: ${rule.categories.join("/")}`
          : `Category: ${rule.categories.join("/")}`
      );
    }
  }
  if (rule.minClass12 && sim.class12 < rule.minClass12) {
    fails.push(
      isTa
        ? `12ஆம் வகுப்பு ≥ ${rule.minClass12}% தேவை`
        : `Class XII ≥ ${rule.minClass12}%`
    );
  }

  return {
    eligible: fails.length === 0,
    reason: fails[0] || (isTa ? "அனைத்து முக்கிய விதிகளும் பொருந்துகின்றன" : "All core rules matched"),
  };
}

const OCCUPATION_OPTIONS = [
  { value: "Student", en: "Student", ta: "மாணவர்" },
  { value: "Farmer", en: "Farmer", ta: "விவசாயி" },
  { value: "Entrepreneur", en: "Entrepreneur", ta: "தொழில்முனைவோர்" },
  { value: "Self-Employed", en: "Self-Employed", ta: "சுயதொழில்" },
  { value: "Employed", en: "Employed", ta: "பணியாளர்" },
  { value: "Unemployed", en: "Unemployed", ta: "வேலையில்லாதவர்" },
];

const CATEGORY_OPTIONS = ["General", "OBC", "BC", "MBC", "SC", "ST"];

const GENDER_OPTIONS = [
  { value: "Female", en: "Female", ta: "பெண்" },
  { value: "Male", en: "Male", ta: "ஆண்" },
  { value: "Other", en: "Other", ta: "மற்றவை" },
];

export default function WhatIfSimulator({ profile = {}, lang = "en", onClose }) {
  const isTa = lang === "ta";

  const baseSim = useMemo(
    () => ({
      age: Number(profile.age) || 21,
      income: parseIncomeValue(profile.annual_income),
      class12: Number(profile.class12_percentile) || 75,
      occupation: profile.occupation || "Student",
      category: profile.category || "OBC",
      gender: profile.gender || "Female",
    }),
    [profile]
  );

  const [sim, setSim] = useState(baseSim);

  const evaluation = useMemo(() => {
    const items = SCHEME_RULES.map((rule) => {
      const before = evaluateRule(rule, baseSim, isTa);
      const after = evaluateRule(rule, sim, isTa);
      return {
        ...rule,
        beforeEligible: before.eligible,
        afterEligible: after.eligible,
        reason: after.reason,
        flipped:
          !before.eligible && after.eligible
            ? "gained"
            : before.eligible && !after.eligible
            ? "lost"
            : "same",
      };
    });

    const originalCount = items.filter((i) => i.beforeEligible).length;
    const simulatedCount = items.filter((i) => i.afterEligible).length;
    const gained = items.filter((i) => i.flipped === "gained");
    const lost = items.filter((i) => i.flipped === "lost");
    const delta = simulatedCount - originalCount;

    return { items, originalCount, simulatedCount, gained, lost, delta };
  }, [baseSim, sim, isTa]);

  const handleReset = () => setSim(baseSim);

  return (
    <div className="whatif-card" role="region" aria-label={isTa ? "எப்படி மாறினால் தகுதி? உருவகப்படுத்தி" : "What-If Eligibility Simulator"}>
      <div className="whatif-header">
        <div className="whatif-title-group">
          <span className="whatif-badge">
            <Sparkles size={13} />
            {isTa ? "நேரடி உருவகப்படுத்தி" : "LIVE SIMULATOR"}
          </span>
          <h3>
            <SlidersHorizontal size={19} />
            {isTa
              ? "“என்ன மாறினால் தகுதி?” — What-If சிமுலேட்டர்"
              : "“What-If” Eligibility Simulator"}
          </h3>
          <p>
            {isTa
              ? "உங்கள் சேமிக்கப்பட்ட சுயவிவரத்தை மாற்றாமல், கீழே உள்ள மதிப்புகளை நகர்த்தி எந்தத் திட்டங்கள் உடனே திறக்கின்றன எனப் பாருங்கள்."
              : "Drag the sliders to test hypothetical changes without altering your saved profile. Watch schemes flip live!"}
          </p>
        </div>

        <div className="whatif-header-actions">
          <button type="button" className="whatif-reset-btn" onClick={handleReset}>
            <RotateCcw size={14} />
            {isTa ? "மீட்டமை" : "Reset"}
          </button>
          {onClose && (
            <button
              type="button"
              className="whatif-close-btn"
              onClick={onClose}
              aria-label={isTa ? "மூடு" : "Close simulator"}
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Live Metric Strip */}
      <div className="whatif-metrics">
        <div className="whatif-metric">
          <small>{isTa ? "தற்போதைய தகுதி" : "Current Profile"}</small>
          <strong>{evaluation.originalCount} / 22</strong>
        </div>
        <div className="whatif-arrow">
          <ArrowRight size={18} />
        </div>
        <div className="whatif-metric whatif-metric-live">
          <small>{isTa ? "புதிய கணிப்பு" : "Simulated Eligible"}</small>
          <strong>{evaluation.simulatedCount} / 22</strong>
        </div>
        <div
          className={`whatif-delta ${
            evaluation.delta > 0
              ? "is-positive"
              : evaluation.delta < 0
              ? "is-negative"
              : "is-neutral"
          }`}
        >
          {evaluation.delta > 0
            ? isTa
              ? `+${evaluation.delta} புதிய திட்டங்கள்!`
              : `+${evaluation.delta} newly unlocked!`
            : evaluation.delta < 0
            ? isTa
              ? `${evaluation.delta} திட்டம் குறைந்தது`
              : `${evaluation.delta} schemes lost`
            : isTa
            ? "மாற்றம் இல்லை"
            : "No change yet"}
        </div>
      </div>

      {/* Controls Grid */}
      <div className="whatif-controls">
        <div className="whatif-slider-group">
          <div className="whatif-label-row">
            <label htmlFor="whatif-age">{isTa ? "வயது" : "Age"}</label>
            <span className="whatif-val">{sim.age} {isTa ? "வயது" : "yrs"}</span>
          </div>
          <input
            id="whatif-age"
            type="range"
            min="1"
            max="80"
            value={sim.age}
            onChange={(e) => setSim((s) => ({ ...s, age: Number(e.target.value) }))}
          />
          <div className="whatif-range-hints">
            <span>1</span>
            <span>18</span>
            <span>40</span>
            <span>60</span>
            <span>80</span>
          </div>
        </div>

        <div className="whatif-slider-group">
          <div className="whatif-label-row">
            <label htmlFor="whatif-income">{isTa ? "ஆண்டு வருமானம்" : "Annual Household Income"}</label>
            <span className="whatif-val">{formatINR(sim.income)}</span>
          </div>
          <input
            id="whatif-income"
            type="range"
            min="0"
            max="1200000"
            step="25000"
            value={Math.min(sim.income, 1200000)}
            onChange={(e) => setSim((s) => ({ ...s, income: Number(e.target.value) }))}
          />
          <div className="whatif-range-hints">
            <span>₹0</span>
            <span>₹2.5L</span>
            <span>₹4.5L</span>
            <span>₹8L</span>
            <span>₹12L</span>
          </div>
        </div>

        <div className="whatif-slider-group">
          <div className="whatif-label-row">
            <label htmlFor="whatif-c12">{isTa ? "12ஆம் வகுப்பு மதிப்பெண் %" : "Class XII Percentile"}</label>
            <span className="whatif-val">{sim.class12}%</span>
          </div>
          <input
            id="whatif-c12"
            type="range"
            min="40"
            max="100"
            step="1"
            value={sim.class12}
            onChange={(e) => setSim((s) => ({ ...s, class12: Number(e.target.value) }))}
          />
          <div className="whatif-range-hints">
            <span>40%</span>
            <span>60%</span>
            <span>80%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Quick Pill Selectors */}
      <div className="whatif-pills-grid">
        <div className="whatif-pill-group">
          <span className="whatif-pill-title">{isTa ? "தொழில்" : "Occupation"}</span>
          <div className="whatif-pills">
            {OCCUPATION_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`whatif-pill ${sim.occupation === opt.value ? "active" : ""}`}
                onClick={() => setSim((s) => ({ ...s, occupation: opt.value }))}
              >
                {isTa ? opt.ta : opt.en}
              </button>
            ))}
          </div>
        </div>

        <div className="whatif-pill-group">
          <span className="whatif-pill-title">{isTa ? "சமூகப் பிரிவு" : "Category"}</span>
          <div className="whatif-pills">
            {CATEGORY_OPTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`whatif-pill ${sim.category === cat ? "active" : ""}`}
                onClick={() => setSim((s) => ({ ...s, category: cat }))}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="whatif-pill-group">
          <span className="whatif-pill-title">{isTa ? "பாலினம்" : "Gender"}</span>
          <div className="whatif-pills">
            {GENDER_OPTIONS.map((g) => (
              <button
                key={g.value}
                type="button"
                className={`whatif-pill ${sim.gender === g.value ? "active" : ""}`}
                onClick={() => setSim((s) => ({ ...s, gender: g.value }))}
              >
                {isTa ? g.ta : g.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Flipped Changes Banner */}
      {(evaluation.gained.length > 0 || evaluation.lost.length > 0) && (
        <div className="whatif-flipped-box">
          {evaluation.gained.length > 0 && (
            <div className="whatif-flipped-row is-gain">
              <strong>
                {isTa
                  ? `🎉 புதிதாக தகுதி பெற்ற திட்டங்கள் (${evaluation.gained.length}):`
                  : `🎉 Newly Unlocked Schemes (${evaluation.gained.length}):`}
              </strong>
              <span>{evaluation.gained.map((s) => tr(s.name, lang)).join(" · ")}</span>
            </div>
          )}
          {evaluation.lost.length > 0 && (
            <div className="whatif-flipped-row is-loss">
              <strong>
                {isTa
                  ? `⚠ இந்த மாற்றத்தால் விலகிய திட்டங்கள் (${evaluation.lost.length}):`
                  : `⚠ No Longer Eligible Under This Scenario (${evaluation.lost.length}):`}
              </strong>
              <span>{evaluation.lost.map((s) => tr(s.name, lang)).join(" · ")}</span>
            </div>
          )}
        </div>
      )}

      {/* Scheme Results Grid */}
      <div className="whatif-results-grid">
        {evaluation.items.map((item) => (
          <div
            key={item.id}
            className={`whatif-scheme-tile ${item.afterEligible ? "is-eligible" : "is-ineligible"} ${
              item.flipped !== "same" ? `is-flipped-${item.flipped}` : ""
            }`}
          >
            <div className="whatif-tile-top">
              <span className="whatif-tile-status">
                {item.afterEligible ? <CircleCheck size={14} /> : <CircleX size={14} />}
                {item.afterEligible
                  ? isTa
                    ? "தகுதி"
                    : "Eligible"
                  : isTa
                  ? "தகுதியில்லை"
                  : "Not Eligible"}
              </span>
              {item.flipped === "gained" && (
                <span className="whatif-flip-tag gain">{isTa ? "புதியது" : "NEW"}</span>
              )}
              {item.flipped === "lost" && (
                <span className="whatif-flip-tag loss">{isTa ? "மாறியது" : "LOST"}</span>
              )}
            </div>
            <h4>{tr(item.name, lang)}</h4>
            <p className="whatif-tile-benefit">{isTa ? item.benefitTa : item.benefitEn}</p>
            <small className="whatif-tile-reason">{item.reason}</small>
          </div>
        ))}
      </div>

      <p className="whatif-footnote">
        {isTa
          ? "குறிப்பு: இது விரைவான கணிப்பு மட்டுமே. இறுதி தகுதி உங்கள் முழு சுயவிவரம் மற்றும் அதிகாரப்பூர்வ விதிமுறைகளின்படி சரிபார்க்கப்படும்."
          : "Note: Interactive simulation uses core statutory thresholds for instant exploration. Final verification always uses your full saved profile and official portal rules."}
      </p>
    </div>
  );
}
