const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Model priority
const MODEL_PRIORITY = ["gemini-1.5-pro", "gemini-pro", "gemini-1.5-flash", "gemini-1.0-pro"];

const knowledgeBase = {
  mentalHealth: {
    anxiety: { symptoms: "Gejala kecemasan...", treatment: "CBT...", tips: "Tarik napas..." },
    depression: { symptoms: "Perasaan sedih...", treatment: "Psikoterapi...", tips: "Tetap aktif..." },
    stress: { symptoms: "Sakit kepala...", management: "Manajemen waktu...", tips: "Istirahat cukup..." },
  },
  services: {
    counseling: "Konseling dengan psikolog...",
    therapy: "CBT, terapi keluarga...",
    emergency: "SEJIWA 119 ext 8, Halo Kemkes...",
  },
};

// Ekstrak informasi relevan
function retrieveRelevantInfo(message) {
  const text = message.toLowerCase();
  let info = [];

  if (text.includes("cemas") || text.includes("anxiety")) {
    info.push(knowledgeBase.mentalHealth.anxiety.symptoms);
    info.push(knowledgeBase.mentalHealth.anxiety.treatment);
    info.push(knowledgeBase.mentalHealth.anxiety.tips);
  }

  if (text.includes("depres") || text.includes("sedih")) {
    info.push(knowledgeBase.mentalHealth.depression.symptoms);
    info.push(knowledgeBase.mentalHealth.depression.treatment);
    info.push(knowledgeBase.mentalHealth.depression.tips);
  }

  if (text.includes("stres") || text.includes("stress")) {
    info.push(knowledgeBase.mentalHealth.stress.symptoms);
    info.push(knowledgeBase.mentalHealth.stress.management);
    info.push(knowledgeBase.mentalHealth.stress.tips);
  }

  return info.join(" ");
}

// Deteksi krisis
function detectCrisis(message) {
  const crisisWords = ["bunuh diri", "suicide", "mengakhiri hidup", "ingin mati", "self harm"];
  return crisisWords.some((w) => message.toLowerCase().includes(w));
}

// Fallback response
function fallbackResponse(message, relevantInfo) {
  return `Terima kasih telah menghubungi kami. Saya memahami apa yang Anda rasakan.\n\n${
    relevantInfo ? "Informasi yang relevan: " + relevantInfo : ""
  }\nJika Anda ingin bantuan profesional, konselor kami tersedia melalui live chat.\nBagaimana perasaan Anda sekarang?`;
}

const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({ success: false, message: "Pesan tidak boleh kosong" });
    }

    // Cek krisis
    if (detectCrisis(message)) {
      return res.json({
        success: true,
        isCrisis: true,
        response: "🚨 Saya sangat khawatir dengan kondisi Anda. Tolong segera hubungi:\n• Hotline SEJIWA: 119 ext 8\n• Halo Kemkes: 1500-567\n• IGD terdekat\n\nAnda tidak sendirian. Ada orang yang siap membantu.",
      });
    }

    const relevantInfo = retrieveRelevantInfo(message);

    // Jika tidak ada API key → langsung fallback
    if (!process.env.GEMINI_API_KEY) {
      console.log("❗ No Gemini API key, using fallback");
      return res.json({
        success: true,
        isCrisis: false,
        response: fallbackResponse(message, relevantInfo),
      });
    }

    // Cari model yang hidup
    let modelFound = null;
    for (const m of MODEL_PRIORITY) {
      try {
        console.log("Testing model:", m);
        const test = genAI.getGenerativeModel({ model: m });
        await test.generateText({ prompt: "test" });
        modelFound = m;
        break;
      } catch (error) {
        continue;
      }
    }

    if (!modelFound) {
      console.log("❗ Semua model gagal, menggunakan fallback");
      return res.json({
        success: true,
        isCrisis: false,
        response: fallbackResponse(message, relevantInfo),
      });
    }

    console.log("✅ Using model:", modelFound);

    const model = genAI.getGenerativeModel({ model: modelFound });
    const prompt = `Anda adalah AI kesehatan mental yang empati.\n` + `Informasi relevan: ${relevantInfo}\n` + `User: ${message}\n` + `Jawab dengan sopan, positif, dan bahasa Indonesia.`;

    const result = await model.generateText({ prompt });
    const aiText = result?.response?.text() || null;

    if (!aiText) {
      console.log("⚠ Gemini response kosong → fallback");
      return res.json({
        success: true,
        isCrisis: false,
        response: fallbackResponse(message, relevantInfo),
      });
    }

    return res.json({
      success: true,
      isCrisis: false,
      response: aiText,
    });
  } catch (err) {
    console.log("❌ Controller Error:", err.message);
    return res.json({
      success: true,
      isCrisis: false,
      response: fallbackResponse(req.body.message, retrieveRelevantInfo(req.body.message)),
    });
  }
};

module.exports = { sendMessage };
