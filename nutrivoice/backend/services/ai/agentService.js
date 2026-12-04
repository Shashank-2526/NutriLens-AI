import OpenAI from 'openai';
import { env } from '../../config/env.js';
import { FoodItem } from '../../models/FoodItem.js';
import { detectLanguage, getLanguageName } from '../../utils/language.js';
import { calculateNutrientsForWeight, sumNutritionItems } from '../nutrition/calculator.js';
import { retrieveKnowledge } from '../rag/ragService.js';

let llmClient = null;
function getLLMClient() {
  const isOllama = env.llmProvider === 'ollama';
  const hasRealKey = Boolean(env.llmApiKey && !env.llmApiKey.startsWith('your_'));
  if (!isOllama && !hasRealKey) return null;
  if (!llmClient) {
    llmClient = new OpenAI({
      apiKey: env.llmApiKey || 'ollama-local',
      baseURL: env.llmBaseUrl,
    });
  }
  return llmClient;
}

const NUMBER_WORDS = {
  one: 1, a: 1, an: 1, two: 2, three: 3, four: 4, five: 5, half: 0.5,
  ek: 1, एक: 1, do: 2, दो: 2, teen: 3, तीन: 3, char: 4, चार: 4,
  ondu: 1, ಒಂದು: 1, eradu: 2, ಎರಡು: 2, mooru: 3, ಮೂರು: 3, nalku: 4, ನಾಲ್ಕು: 4,
};

function extractQuantityNearFood(text, keyword) {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(keyword.toLowerCase());
  if (idx === -1) return 1;
  const prefix = lower.slice(Math.max(0, idx - 22), idx).trim();
  const tokens = prefix.split(/\s+/);
  const last = tokens[tokens.length - 1] || '';
  const num = Number.parseFloat(last);
  if (!Number.isNaN(num) && num > 0 && num <= 20) return num;
  if (NUMBER_WORDS[last]) return NUMBER_WORDS[last];
  return 1;
}

/**
 * Deterministic food lookup & exact backend calculation across EN / HI / KN.
 */
async function matchVerifiedFoods(message) {
  const allFoods = await FoodItem.find({}).lean();
  const lower = message.toLowerCase();
  const matched = [];

  for (const food of allFoods) {
    const candidates = [
      food.name,
      ...(food.aliases || []),
      food.localNames?.hi,
      food.localNames?.kn,
    ].filter(Boolean);

    const hit = candidates.find((c) => {
      const term = c.toLowerCase().trim();
      return term.length >= 2 && (lower.includes(term) || message.includes(c.trim()));
    });

    if (hit) {
      const quantity = extractQuantityNearFood(message, hit);
      const servingWeightG = (food.servingWeightG || 100) * quantity;
      const nutrition = calculateNutrientsForWeight(food.nutrientsPer100g, servingWeightG);
      matched.push({
        name: food.name,
        localNames: food.localNames,
        quantity,
        servingDescription: food.servingDescription,
        weightG: Math.round(servingWeightG),
        nutrition,
        source: food.source?.name || 'Verified Nutrition Database',
      });
    }
  }

  const totals = matched.length ? sumNutritionItems(matched.map((m) => m.nutrition)) : null;
  return { matched, totals };
}

function buildVoiceFallbackReply({ language, matched, totals, ragHits }) {
  if (matched.length && totals) {
    if (language === 'hi') {
      const itemsText = matched.map((m) => `${m.quantity} ${m.localNames?.hi || m.name} (${m.nutrition.calories} कैलोरी)`).join(', ');
      return `${itemsText}। कुल मिलाकर लगभग ${totals.calories} कैलोरी, ${totals.proteinG} ग्राम प्रोटीन, ${totals.carbsG} ग्राम कार्ब्स, और ${totals.fatG} ग्राम फैट है।`;
    }
    if (language === 'kn') {
      const itemsText = matched.map((m) => `${m.quantity} ${m.localNames?.kn || m.name} (${m.nutrition.calories} ಕ್ಯಾಲೋರಿ)`).join(', ');
      return `${itemsText}. ಒಟ್ಟು ಸುಮಾರು ${totals.calories} ಕ್ಯಾಲೋರಿ, ${totals.proteinG} ಗ್ರಾಂ ಪ್ರೋಟೀನ್, ${totals.carbsG} ಗ್ರಾಂ ಕಾರ್ಬ್ಸ್, ಮತ್ತು ${totals.fatG} ಗ್ರಾಂ ಕೊಬ್ಬು ಇದೆ.`;
    }
    const itemsText = matched.map((m) => `${m.quantity}x ${m.name} (${m.nutrition.calories} kcal)`).join(', ');
    return `${itemsText}. Total: ${totals.calories} kcal, ${totals.proteinG}g protein, ${totals.carbsG}g carbs, ${totals.fatG}g fat, and ${totals.fiberG}g fiber.`;
  }

  if (ragHits.length) {
    return ragHits[0].content;
  }

  if (language === 'hi') {
    return 'नमस्ते! मैं न्यूट्रीवॉइस हूँ। आप मुझे बता सकते हैं कि आपने क्या खाया, जैसे "मैंने दो इडली और एक कटोरी सांभर खाया", और मैं आपको सटीक कैलोरी और पोषण बताऊँगा।';
  }
  if (language === 'kn') {
    return 'ನಮಸ್ಕಾರ! ನಾನು ನ್ಯೂಟ್ರಿವಾಯ್ಸ್. ನೀವು ಏನು ತಿಂದಿದ್ದೀರಿ ಎಂದು ಕೇಳಿ, ಉದಾಹರಣೆಗೆ "ನಾನು ಎರಡು ಇಡ್ಲಿ ಮತ್ತು ಒಂದು ಬೌಲ್ ಸಾಂಬಾರ್ ತಿಂದೆ", ನಾನು ನಿಖರವಾದ ಪೋಷಕಾಂಶಗಳನ್ನು ಹೇಳುತ್ತೇನೆ.';
  }
  return 'Hi, I am NutriVoice! Ask me about any food or meal in Hindi, Kannada, or English for accurate calories and macros.';
}

export async function runVoiceNutritionAgent({ message, preferredLanguage = 'kn', history = [] }) {
  const detectedLang = preferredLanguage === 'kn' && !/[\u0900-\u097F]/.test(message)
    ? 'kn'
    : detectLanguage(message, preferredLanguage);
  const { matched, totals } = await matchVerifiedFoods(message);

  // Instant (<50ms) verified nutrition response when foods match the database
  if (matched.length && totals) {
    return {
      reply: buildVoiceFallbackReply({ language: detectedLang, matched, totals, ragHits: [] }),
      language: detectedLang,
      model: 'verified-nutrition-engine',
      nutritionCards: matched,
      totals,
      citations: [],
    };
  }

  const ragHits = await retrieveKnowledge(message, { limit: 2 });

  const client = getLLMClient();
  if (!client) {
    return {
      reply: buildVoiceFallbackReply({ language: detectedLang, matched, totals, ragHits }),
      language: detectedLang,
      nutritionCards: matched,
      totals,
      citations: ragHits.map((r) => ({ title: r.title, source: r.sourceName, url: r.sourceUrl })),
    };
  }

  const verifiedContextParts = [];
  if (ragHits.length) {
    verifiedContextParts.push(`AUTHORITATIVE KNOWLEDGE:\n${ragHits.map((r) => `- ${r.title} (${r.sourceName}): ${r.content}`).join('\n')}`);
  }

  const langInstruction =
    detectedLang === 'hi'
      ? 'Respond ONLY in natural, conversational Hindi (Devanagari script).'
      : detectedLang === 'kn'
      ? 'Respond ONLY in natural, conversational Kannada (Kannada script).'
      : 'Respond in clear, natural conversational English.';

  const systemPrompt = `You are NutriVoice, a fast voice-first AI nutritionist (like Gemini Live / Siri).
${langInstruction}
Keep your answer very concise (1-2 short sentences) so it speaks quickly and naturally. No markdown, no bullets.
${verifiedContextParts.join('\n\n')}`;

  try {
    const completion = await client.chat.completions.create({
      model: env.llmModel,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.slice(-4).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
        { role: 'user', content: message },
      ],
      temperature: 0.2,
      max_tokens: 90,
    });

    const llmText = completion.choices[0]?.message?.content?.trim() || '';
    const validScript =
      (detectedLang === 'kn' && /[\u0C80-\u0CFF]/.test(llmText)) ||
      (detectedLang === 'hi' && /[\u0900-\u097F]/.test(llmText)) ||
      detectedLang === 'en';
    const reply = validScript && llmText
      ? llmText
      : buildVoiceFallbackReply({ language: detectedLang, matched, totals, ragHits });

    return {
      reply,
      language: detectedLang,
      model: env.llmModel,
      nutritionCards: matched,
      totals,
      citations: ragHits.map((r) => ({ title: r.title, source: r.sourceName, url: r.sourceUrl })),
    };
  } catch (err) {
    return {
      reply: buildVoiceFallbackReply({ language: detectedLang, matched, totals, ragHits }),
      language: detectedLang,
      model: 'deterministic-fallback',
      nutritionCards: matched,
      totals,
      citations: ragHits.map((r) => ({ title: r.title, source: r.sourceName, url: r.sourceUrl })),
      warning: err.message,
    };
  }
}
