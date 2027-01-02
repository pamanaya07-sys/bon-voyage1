export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Falta GEMINI_API_KEY en Vercel' });
  }

  const callGeminiJson = async (prompt, extraParts = [], temperature = 0.5) => {
    const parts = [{ text: prompt }, ...extraParts];
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature
          }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.message || 'Error consultando Gemini');
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    return JSON.parse(rawText);
  };

  const generateFlatLayImage = async (imgPrompt) => {
    const imageModels = ['gemini-2.5-flash-image', 'gemini-3.1-flash-image-preview'];
    let lastError = 'No se pudo generar imagen con IA';

    for (const model of imageModels) {
      const imgRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: imgPrompt }] }],
            generationConfig: {
              responseModalities: ['IMAGE']
            }
          })
        }
      );

      const imgJson = await imgRes.json();
      if (!imgRes.ok) {
        lastError = imgJson?.error?.message || lastError;
        continue;
      }

      const parts = imgJson?.candidates?.[0]?.content?.parts || [];
      const inlinePart = parts.find((p) => p?.inlineData?.data || p?.inline_data?.data);
      const inlineData = inlinePart?.inlineData || inlinePart?.inline_data;

      if (inlineData?.data) {
        const mime = inlineData.mimeType || inlineData.mime_type || 'image/png';
        return `data:${mime};base64,${inlineData.data}`;
      }
    }

    throw new Error(lastError);
  };

  try {
    const { mode, payload } = req.body || {};

    if (mode === 'outfit') {
      const { trip, wardrobe = [], itinerary = [], occasion = 'General' } = payload || {};
      const prompt = `Eres un estilista minimalista para viajes. Con estas prendas disponibles, el viaje y el itinerario, arma 2 o 3 outfits completos.
Viaje: ${JSON.stringify(trip)}
Ocasión: ${occasion}
Itinerario: ${JSON.stringify(itinerary.slice(0, 8))}
Prendas disponibles (usa sus nombres exactos cuando aplique): ${JSON.stringify(
        wardrobe.map((w) => ({ id: w.id, name: w.name, category: w.category, weather: w.weather }))
      )}

Responde SOLO en JSON válido con esta estructura exacta:
{
  "outfits": [
    {
      "title": "Nombre corto del outfit",
      "occasion": "Día / momento",
      "items": ["Prenda 1", "Prenda 2"],
      "tip": "Razón breve de estilo y clima"
    }
  ]
}`;

      const parts = [];
      const images = wardrobe
        .filter((w) => typeof w.image === 'string' && w.image.startsWith('data:image/'))
        .slice(0, 4);

      for (const img of images) {
        const [meta, base64Data] = img.image.split(',');
        const mimeType = meta.match(/data:(.*?);base64/)?.[1] || 'image/jpeg';
        if (base64Data) {
          parts.push({ inlineData: { mimeType, data: base64Data } });
        }
      }

      const parsed = await callGeminiJson(prompt, parts, 0.5);
      return res.status(200).json(parsed);
    }

    if (mode === 'checklist') {
      const { destinationType = 'Playa', days = 3, notes = '' } = payload || {};
      const prompt = `Genera un checklist práctico de viaje para: "${destinationType}" (${days} días). Notas: "${notes}".
Responde SOLO en JSON válido con esta estructura exacta:
{
  "items": [
    { "text": "Bloqueador solar FPS 50+", "category": "Playa / Salud" }
  ]
}
Incluye entre 10 y 16 elementos útiles, concretos y sin duplicados.`;

      const parsed = await callGeminiJson(prompt, [], 0.5);
      return res.status(200).json(parsed);
    }

    if (mode === 'car') {
      const modelName = payload?.model || '';
      const prompt = `Responde SOLO con JSON válido: {"efficiencyKmL": numero, "tankCapacityL": numero}. Estima rendimiento combinado en km/L y capacidad de tanque en litros para: "${modelName}".`;
      const parsed = await callGeminiJson(prompt, [], 0.2);
      return res.status(200).json({
        efficiencyKmL: Number(parsed.efficiencyKmL) || 13,
        tankCapacityL: Number(parsed.tankCapacityL) || 45
      });
    }

    if (mode === 'outfit-scratch') {
      const idea = payload?.idea || 'Conjunto casual';
      const listPrompt = `Responde SOLO con JSON válido: {"title":"...","items":["..."]}. Crea un título corto y de 4 a 6 prendas concretas para: "${idea}".`;
      const parsedList = await callGeminiJson(listPrompt, [], 0.5);
      const items =
        Array.isArray(parsedList.items) && parsedList.items.length
          ? parsedList.items
          : ['Camisa de lino', 'Pantalón fluido', 'Sandalias'];
      const title = parsedList.title || `Conjunto: ${idea}`;

      const imgPrompt = `Overhead flat lay fashion photography of neatly arranged garments for "${idea}" (${items.join(', ')}) on a clean warm beige background. Strictly NO person, NO model, NO body, NO mannequin, NO face. Only isolated clothing and accessories.`;

      const imageUrl = await generateFlatLayImage(imgPrompt);

      return res.status(200).json({
        title,
        items,
        imageUrl
      });
    }

    return res.status(400).json({ error: 'Modo IA no válido' });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Error interno en IA' });
  }
}
