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
  return text
    .replace(/https?:\/\/\S+/g, "") // remove URLs
    .replace(/[*_#`~[\]()]/g, " ") // remove markdown characters
    .replace(/[₹]/g, rupeeWord) // pronounce rupee symbol in active language
    .replace(/[•✓✗]/g, "") // remove icons/bullets
    .replace(/\s+/g, " ")
    .trim();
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
    const indianVoice = voices.find(
      (v) =>
        v.lang === "en-IN" ||
        v.lang.toLowerCase().includes("en-in") ||
        v.name.toLowerCase().includes("india")
    );
    const englishVoice =
      indianVoice || voices.find((v) => v.lang.toLowerCase().startsWith("en"));
    if (englishVoice) {
      utterance.voice = englishVoice;
      utterance.lang = englishVoice.lang;
    } else {
      utterance.lang = "en-IN";
    }
    utterance.rate = 0.95;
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