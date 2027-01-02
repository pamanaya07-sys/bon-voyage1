export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Falta GEMINI_API_KEY en Vercel' });
  }

  const { mode, payload } = req.body || {};

  try {
    if (mode === 'car') {
      const modelName = payload?.model || '';
      const prompt = `Responde SOLO con JSON válido (sin markdown): {"efficiencyKmL": numero, "tankCapacityL": numero}. Estima rendimiento combinado en km/L y capacidad de tanque en litros para: "${modelName}".`;

      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );
      const data = await r.json();
      if (!r.ok) {
        return res.status(r.status).json({ error: data?.error?.message || 'Error en Gemini (car)' });
      }
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(raw);
      return res.status(200).json({
        efficiencyKmL: Number(parsed.efficiencyKmL) || 13,
        tankCapacityL: Number(parsed.tankCapacityL) || 45
      });
    }

    if (mode === 'checklist') {
      const destinationType = payload?.destinationType || 'Viaje';
      const days = Number(payload?.days) || 3;
      const notes = payload?.notes || '';
      const prompt = `Responde SOLO con JSON válido: {"items":[{"text":"...","category":"..."}]}. Genera una lista práctica para ${days} días de "${destinationType}". Notas: ${notes}.`;

      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );
      const data = await r.json();
      if (!r.ok) {
        return res.status(r.status).json({ error: data?.error?.message || 'Error en Gemini (checklist)' });
      }
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{"items":[]}';
      const parsed = JSON.parse(raw);
      return res.status(200).json({ items: Array.isArray(parsed.items) ? parsed.items : [] });
    }

    if (mode === 'outfit-scratch') {
      const idea = payload?.idea || 'Conjunto casual';

      // 1) Lista de prendas reales para el conjunto
      const listPrompt = `Responde SOLO con JSON válido: {"title":"...","items":["..."]}. Crea un título corto y de 4 a 6 prendas concretas para: "${idea}".`;
      const listRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: listPrompt }] }],
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );
      const listJson = await listRes.json();
      if (!listRes.ok) {
        return res.status(listRes.status).json({ error: listJson?.error?.message || 'Error al generar prendas' });
      }
      const parsedList = JSON.parse(listJson?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
      const items = Array.isArray(parsedList.items) && parsedList.items.length ? parsedList.items : ['Camisa de lino', 'Pantalón fluido', 'Sandalias'];
      const title = parsedList.title || `Conjunto: ${idea}`;

      // 2) Imagen flat lay desde cero (sin personas, solo prendas)
      const imgPrompt = `Overhead flat lay fashion photography of neatly arranged garments for "${idea}" (${items.join(', ')}) on a clean warm beige background. Strictly NO person, NO model, NO body, NO mannequin, NO face. Only isolated clothing and accessories.`;

      const imgRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instances: [{ prompt: imgPrompt }],
            parameters: { sampleCount: 1, aspectRatio: '4:3' }
          })
        }
      );
      const imgJson = await imgRes.json();
      if (!imgRes.ok) {
        return res.status(imgRes.status).json({ error: imgJson?.error?.message || 'Error al generar imagen con IA' });
      }

      const b64 = imgJson?.predictions?.[0]?.bytesBase64Encoded;
      const mime = imgJson?.predictions?.[0]?.mimeType || 'image/png';
      if (!b64) {
        return res.status(502).json({ error: 'La IA no devolvió imagen' });
      }

      return res.status(200).json({
        title,
        items,
        imageUrl: `data:${mime};base64,${b64}`
      });
    }

    return res.status(400).json({ error: 'Modo no soportado' });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Error interno en /api/ai' });
  }
}
