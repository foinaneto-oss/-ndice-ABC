import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

// Esta função roda no servidor do Vercel, nunca no navegador.
// Por isso pode usar a service_role key com segurança (o navegador nunca a vê).
const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// O IP nunca é guardado: só um hash dele com um "sal" secreto (IP_HASH_SALT na Vercel).
// Até 07/12/2026 o sal era um valor fixo no código; os hashes gravados antes disso
// continuam sendo conferidos com o sal antigo, pra quem já respondeu não responder de novo.
const SAL_ANTIGO = "indice-abc-salt";
function hashIp(ip, surveyId, salt = process.env.IP_HASH_SALT || SAL_ANTIGO) {
  return crypto.createHash("sha256").update(`${salt}:${surveyId}:${ip}`).digest("hex");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  try {
    const { surveyId, quotaId, answers, startedAt, honeypot } = req.body;

    if (!surveyId || !quotaId || !answers) {
      return res.status(400).json({ error: "Dados incompletos" });
    }

    // Honeypot: se veio preenchido, é quase certo que é um robô.
    // Fingimos sucesso, mas não gravamos nada.
    if (honeypot && String(honeypot).trim() !== "") {
      return res.status(200).json({ success: true });
    }

    // Captura o IP real do visitante (Vercel coloca isso no cabeçalho)
    const forwarded = req.headers["x-forwarded-for"];
    const ip = forwarded ? forwarded.split(",")[0].trim() : req.socket?.remoteAddress || "unknown";

    // Região aproximada, já fornecida automaticamente pelo Vercel
    const region = req.headers["x-vercel-ip-city"] || req.headers["x-vercel-ip-country-region"] || null;
    const country = req.headers["x-vercel-ip-country"] || null;

    const ipHash = hashIp(ip, surveyId);
    const hashes = [...new Set([ipHash, hashIp(ip, surveyId, SAL_ANTIGO)])];

    // Verifica se esse IP já respondeu esta pesquisa (com o sal atual ou o antigo)
    const { data: existing } = await supabaseAdmin
      .from("response_ips")
      .select("id")
      .eq("survey_id", surveyId)
      .in("ip_hash", hashes)
      .limit(1);

    if (existing && existing.length) {
      return res.status(409).json({ error: "Já existe uma resposta registrada para esta pesquisa a partir desta conexão." });
    }

    const durationSeconds = startedAt ? Math.round((Date.now() - startedAt) / 1000) : null;

    // Grava a resposta
    const { data: inserted, error: insertError } = await supabaseAdmin.from("responses").insert({
      survey_id: surveyId,
      quota_id: quotaId,
      answers,
      started_at: startedAt ? new Date(startedAt).toISOString() : null,
      duration_seconds: durationSeconds,
      region,
      country,
    }).select("id").single();

    if (insertError) throw insertError;

    // Registra o IP como "já usado" para essa pesquisa
    await supabaseAdmin.from("response_ips").insert({ survey_id: surveyId, ip_hash: ipHash });

    return res.status(200).json({ success: true, responseId: inserted?.id || null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao registrar resposta" });
  }
}
