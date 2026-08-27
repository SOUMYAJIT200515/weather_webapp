import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    const resp = await fetch("https://ipinfo.io/json");
    if (!resp.ok) {
       return res.status(resp.status).json({ error: "Upstream location API error" });
    }
    const data = await resp.json();
    return res.status(200).json(data);
  } catch (err) {
    console.error("Location API Error:", err);
    return res.status(500).json({ error: "Could not fetch location" });
  }
}
