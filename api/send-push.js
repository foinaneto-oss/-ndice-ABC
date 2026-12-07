import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";
import { requireAdmin } from "./_adminAuth.js";

const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// As chaves ficam na Vercel (VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY). Sem elas a
// função responde um erro claro em vez de quebrar ao carregar.
const VAPID_OK = Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
if (VAPID_OK) {
  webpush.setVapidDetails(
    "mailto:institutoindiceabc@gmail.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  if (!VAPID_OK) {
    return res.status(500).json({ error: "Chaves do push (VAPID) não configuradas na Vercel." });
  }

  try {
    // Só o admin pode disparar isso.
    const admin = await requireAdmin(req, res, supabaseAdmin);
    if (!admin) return;

    const { title, body, url } = req.body;
    if (!title) return res.status(400).json({ error: "Título é obrigatório" });

    const { data: subs, error: subsError } = await supabaseAdmin.from("push_subscriptions").select("*");
    if (subsError) throw subsError;

    if (!subs || subs.length === 0) {
      return res.status(200).json({ success: true, sent: 0, message: "Ninguém ativou notificações ainda." });
    }

    const payload = JSON.stringify({ title, body: body || "", url: url || "/" });

    const results = await Promise.allSettled(
      subs.map(sub =>
        webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          payload
        )
      )
    );

    let sent = 0;
    const expiredIds = [];
    results.forEach((r, i) => {
      if (r.status === "fulfilled") sent += 1;
      else if (r.reason?.statusCode === 404 || r.reason?.statusCode === 410) {
        // Inscrição vencida/cancelada pelo navegador — limpa do banco.
        expiredIds.push(subs[i].id);
      }
    });

    if (expiredIds.length > 0) {
      await supabaseAdmin.from("push_subscriptions").delete().in("id", expiredIds);
    }

    return res.status(200).json({ success: true, sent, total: subs.length, removed: expiredIds.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao enviar notificações" });
  }
}
