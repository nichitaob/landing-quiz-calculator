// Serverless function (Vercel / Netlify style) behind the form: forwards the request to the
// workshop's Telegram. Needs TG_TOKEN and TG_CHAT in the host's environment settings.

const fmt = (n) => Number(n).toLocaleString("ro-RO");

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { name = "", phone = "", district = "", when = "", kitchen = {} } = req.body ?? {};
  if (!name.trim() || !/^[+\d\s()-]{6,20}$/.test(phone)) return res.status(400).json({ error: "name and phone required" });

  const text = [
    `Cerere de măsurare: ${name.slice(0, 60)}, ${phone}`,
    `${district}, ${when}`,
    `Bloc: ${kitchen.block}, formă: ${kitchen.shape}, pereți: ${(kitchen.walls ?? []).join(" / ")} cm`,
    `Fațade: ${kitchen.front}, blat: ${kitchen.top}, extra: ${(kitchen.extras ?? []).join(", ") || "nimic"}`,
    `Estimat: ${fmt(kitchen.low)}–${fmt(kitchen.high)} lei`,
  ].join("\n");

  const r = await fetch(`https://api.telegram.org/bot${process.env.TG_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: process.env.TG_CHAT, text }),
  });
  return r.ok ? res.status(200).json({ ok: true }) : res.status(502).json({ error: "telegram" });
}
