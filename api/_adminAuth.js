// Confere se quem chamou é um administrador de verdade — não basta estar logado,
// porque qualquer pessoa pode criar conta no Supabase com a chave pública.
// Os e-mails autorizados ficam na variável ADMIN_EMAILS do Vercel, separados por vírgula.
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

// Devolve o usuário se for admin; caso contrário, já responde o erro e devolve null.
export async function requireAdmin(req, res, supabaseAdmin) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace("Bearer ", "");
  if (!token) {
    res.status(401).json({ error: "Não autenticado" });
    return null;
  }

  const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
  if (userError || !userData?.user) {
    res.status(401).json({ error: "Sessão inválida" });
    return null;
  }

  const email = (userData.user.email || "").toLowerCase();
  if (!ADMIN_EMAILS.includes(email)) {
    if (ADMIN_EMAILS.length === 0) console.error("ADMIN_EMAILS não configurada — nenhum admin autorizado.");
    res.status(403).json({ error: "Acesso restrito ao administrador do instituto." });
    return null;
  }

  return userData.user;
}
