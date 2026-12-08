import { createClient } from "@supabase/supabase-js";

// Dados públicos do site num só pedido, guardados no cache da Vercel.
// Com o cache, a resposta sai do servidor da Vercel em São Paulo e o banco só é
// consultado de tempos em tempos, em vez de várias consultas por visitante.
//
// Usa a chave pública (anon), a mesma do navegador: as regras de acesso (RLS)
// são exatamente as de antes. Só leitura.
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});

// As respostas são fechadas ao público pelas regras de acesso, então a contagem
// usa a chave secreta. Só o número total sai daqui, nunca o conteúdo.
const admin = process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
  : null;

const contas = async () => {
  const { data, error } = await supabase.from("public_accounts").select("*").order("receita", { ascending: false });
  if (error) throw error;
  return { accounts: data || [] };
};

const pesquisas = async () => {
  const { data, error } = await supabase
    .from("surveys")
    .select("id, title, description, city, points, status, published, created_at")
    .or("status.eq.ativa,published.eq.true")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return { surveys: data || [] };
};

const indices = async () => {
  const { data, error } = await supabase.from("indices").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return { indices: data || [] };
};

const radar = async () => {
  const desde = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
  const { data, error } = await supabase.from("radar_contratos")
    .select("id, city, published_on, edition, tipo, empresa, cnpj, valor, objeto, alerta, pdf_url")
    .gte("published_on", desde)
    .order("published_on", { ascending: false })
    .order("valor", { ascending: false, nullsFirst: false })
    .limit(500);
  if (error) throw error;
  return { items: data || [] };
};

const inicio = async () => {
  const [resp, active, upcoming, highlight, all, acc, idx] = await Promise.all([
    (admin || supabase).from("responses").select("id", { count: "exact", head: true }),
    supabase.from("surveys").select("id, title, city, points, quotas, questions").eq("status", "ativa").order("created_at", { ascending: false }).limit(4),
    supabase.from("upcoming_surveys").select("*").order("created_at", { ascending: false }).limit(2),
    supabase.from("surveys").select("id, title, highlight_stat, highlight_label").eq("published", true).not("highlight_stat", "is", null).order("created_at", { ascending: false }).limit(1),
    supabase.from("surveys").select("city, status, published"),
    supabase.from("public_accounts").select("*").order("receita", { ascending: false }),
    supabase.from("indices").select("*").order("created_at", { ascending: false }),
  ]);
  const erro = [resp, active, upcoming, highlight, all, acc, idx].find(r => r.error);
  if (erro) throw erro.error;

  // Respostas de cada pesquisa aberta, pra barra de cotas
  const surveyCounts = {};
  await Promise.all((active.data || []).map(async s => {
    const { data } = await supabase.rpc("get_quota_counts", { p_survey_id: s.id });
    surveyCounts[s.id] = (data || []).reduce((sum, r) => sum + Number(r.response_count), 0);
  }));

  return {
    totalResponses: resp.count || 0,
    activeSurveys: active.data || [],
    upcoming: upcoming.data || [],
    highlight: highlight.data || [],
    allSurveys: all.data || [],
    accounts: acc.data || [],
    indices: idx.data || [],
    surveyCounts,
  };
};

// tipo → [função, segundos no cache]. Depois desse tempo a Vercel ainda entrega a
// cópia guardada enquanto busca a nova em segundo plano (stale-while-revalidate),
// então ninguém espera o banco.
const TIPOS = {
  inicio: [inicio, 120],
  pesquisas: [pesquisas, 120],
  contas: [contas, 600],
  indices: [indices, 600],
  radar: [radar, 600],
};

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Método não permitido" });
  const item = TIPOS[req.query?.tipo];
  if (!item) return res.status(400).json({ error: "tipo inválido" });
  const [fn, segundos] = item;
  try {
    const dados = await fn();
    // s-maxage vale só para o cache da Vercel; o navegador sempre pergunta de novo
    res.setHeader("Cache-Control", `public, s-maxage=${segundos}, stale-while-revalidate=86400`);
    return res.status(200).json(dados);
  } catch (e) {
    // Não guarda erro no cache: o site cai para a consulta direta ao banco
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({ error: "Falha ao consultar o banco" });
  }
}
