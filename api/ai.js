export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Falta GEMINI_API_KEY en Vercel' });
  }

  try {
    const { mode, payload } = req.body || {};

    let prompt = '';
    const parts = [];

    if (mode === 'outfit') {
      const { trip, wardrobe = [], itinerary = [], occasion = 'General' } = payload || {};
      prompt = `Eres un estilista minimalista para viajes. Con estas prendas disponibles, el viaje y el itinerario, arma 2 o 3 outfits completos.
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

      // Si hay fotos en dataURL (base64), adjuntamos hasta 4 para apoyo visual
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
    } else if (mode === 'checklist') {
      const { destinationType = 'Playa', days = 3, notes = '' } = payload || {};
      prompt = `Genera un checklist práctico de viaje para: "${destinationType}" (${days} días). Notas: "${notes}".
Responde SOLO en JSON válido con esta estructura exacta:
{
  "items": [
    { "text": "Bloqueador solar FPS 50+", "category": "Playa / Salud" }
  ]
}
Incluye entre 10 y 16 elementos útiles, concretos y sin duplicados.`;
    } else {
      return res.status(400).json({ error: 'Modo IA no válido' });
    }

    parts.unshift({ text: prompt });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.5
          }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Error consultando Gemini'
      });
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Error interno en IA' });
  }
}
