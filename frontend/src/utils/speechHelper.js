// Web Speech API Helper for Bilingual Voice Readout (English & Tamil)

let voices = [];

function loadVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }
  voices = window.speechSynthesis.getVoices() || [];
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

export function isSpeechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function cleanTextForSpeech(text, lang = "en") {
  if (!text) return "";
  const rupeeWord = lang === "ta" ? " ரூபாய் " : " Rupees ";
  const andWord = lang === "ta" ? " மற்றும் " : " and ";
  return text
    .replace(/https?:\/\/\S+/g, "") // remove URLs
    // Remove common emojis & decorative symbols so TTS doesn't read their names
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/[*_#`~[\]()]/g, " ") // remove markdown characters
    .replace(/[₹]/g, rupeeWord) // pronounce rupee symbol in active language
    .replace(/\s*&\s*/g, andWord)
    .replace(/\/yr\b|\/year\b/gi, lang === "ta" ? " ஆண்டுக்கு " : " per year ")
    .replace(/\/mo\b|\/month\b/gi, lang === "ta" ? " மாதத்திற்கு " : " per month ")
    .replace(/\/kg\b/gi, lang === "ta" ? " கிலோவுக்கு " : " per kg ")
    .replace(/[•✓✗ℹ|—–]/g, ", ") // natural pause instead of weird punctuation reads
    .replace(/\s*:\s*/g, ". ")
    .replace(/,\s*,+/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

function pickEnglishVoice(availableVoices) {
  const enVoices = availableVoices.filter((v) =>
    v.lang.toLowerCase().startsWith("en")
  );
  if (enVoices.length === 0) return null;

  const isNaturalOrGoogle = (v) => {
    const n = v.name.toLowerCase();
    return (
      n.includes("natural") ||
      n.includes("neural") ||
      n.includes("online") ||
      n.includes("google")
    );
  };

  const isIndian = (v) => {
    const l = v.lang.toLowerCase();
    const n = v.name.toLowerCase();
    return (
      l === "en-in" ||
      l.includes("en-in") ||
      n.includes("india") ||
      n.includes("neerja") ||
      n.includes("prabhat")
    );
  };

  // 1. Best: Natural/Neural/Google Indian English (Edge Neerja/Prabhat, Chrome Google English India)
  const naturalIndian = enVoices.find((v) => isIndian(v) && isNaturalOrGoogle(v));
  if (naturalIndian) return naturalIndian;

  // 2. Very clear: Any Natural/Neural/Google English voice (e.g. Aria, Jenny, Sonia, Google UK/US)
  const naturalAny = enVoices.find((v) => isNaturalOrGoogle(v));
  if (naturalAny) return naturalAny;

  // 3. Standard Indian English voice (avoiding nothing if no neural voice installed)
  const standardIndian = enVoices.find((v) => isIndian(v));
  if (standardIndian) return standardIndian;

  // 4. Fallback to en-GB / en-US / first English voice
  return (
    enVoices.find((v) => v.lang.toLowerCase() === "en-gb") ||
    enVoices.find((v) => v.lang.toLowerCase() === "en-us") ||
    enVoices[0]
  );
}

function pickTamilVoice(availableVoices) {
  const tamilVoices = availableVoices.filter(
    (v) =>
      v.lang.toLowerCase().startsWith("ta") ||
      v.name.toLowerCase().includes("tamil")
  );
  if (tamilVoices.length === 0) return null;

  // Prefer natural/neural voices (Edge: Pallavi / Valluvar, Chrome: Google தமிழ்)
  const preferred = tamilVoices.find((v) => {
    const n = v.name.toLowerCase();
    return (
      n.includes("pallavi") ||
      n.includes("valluvar") ||
      n.includes("natural") ||
      n.includes("neural") ||
      n.includes("google")
    );
  });

  return (
    preferred ||
    tamilVoices.find((v) => v.lang.toLowerCase() === "ta-in") ||
    tamilVoices[0]
  );
}

export function speakText(text, lang = "en", callbacks = {}) {
  if (!isSpeechSupported()) {
    callbacks.onError?.("Speech synthesis not supported on this browser.");
    return;
  }

  stopSpeaking();

  const cleaned = cleanTextForSpeech(text, lang);
  if (!cleaned) {
    callbacks.onEnd?.();
    return;
  }

  // Reload voices fresh (Chrome often populates asynchronously)
  loadVoices();

  const utterance = new SpeechSynthesisUtterance(cleaned);

  if (lang === "ta") {
    const tamilVoice = pickTamilVoice(voices);
    if (!tamilVoice) {
      // Do NOT fall back to an English voice reading Tamil script
      callbacks.onError?.(
        "Tamil voice is not installed in this browser. Please open GovGuide AI in Microsoft Edge for natural Tamil voice."
      );
      callbacks.onEnd?.();
      return;
    }
    utterance.voice = tamilVoice;
    utterance.lang = tamilVoice.lang;
    utterance.rate = 0.88;
  } else {
    const englishVoice = pickEnglishVoice(voices);
    if (englishVoice) {
      utterance.voice = englishVoice;
      utterance.lang = englishVoice.lang;
    } else {
      utterance.lang = "en-IN";
    }
    utterance.rate = 0.9;
  }

  utterance.pitch = 1.0;
  utterance.onstart = () => callbacks.onStart?.();
  utterance.onend = () => callbacks.onEnd?.();
  utterance.onerror = (e) => {
    if (e.error !== "canceled" && e.error !== "interrupted") {
      callbacks.onError?.(e);
    }
    callbacks.onEnd?.();
  };

  window.speechSynthesis.speak(utterance);
}