// Servidor do app: arquivos do app + rota /api/lia (assistente Lia, via Claude).
// Uso: npm start   (lê a chave ANTHROPIC_API_KEY do arquivo .env, se existir)
// Sem chave configurada, o app continua funcionando e a Lia usa o "modo básico".
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 5173;
const ROOT = __dirname;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json',
};
// Só estes arquivos podem ser baixados pelo navegador (nunca .env, server.js, node_modules...)
const PUBLICOS = new Set(['index.html', 'app.html', 'entrar.js', 'abertura.mp4', 'cadastro-feito.mp4', 'personagem.png', 'app-login.html', 'celular.html','app.js', 'sw.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png', 'favicon.png']);
const publico = (rel) => PUBLICOS.has(rel) || (/^[\w-]+\.css$/.test(rel));

/* ------------------------- Lia (Claude) ------------------------- */
// Credenciais aceitas: ANTHROPIC_API_KEY / ANTHROPIC_AUTH_TOKEN (ex.: no .env) ou um perfil do `ant auth login`
const temCredencial = () => Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_PROFILE
  || process.env.ANTHROPIC_IDENTITY_TOKEN_FILE || fs.existsSync(path.join(os.homedir(), '.config', 'anthropic')));
let client = null;
if (temCredencial()) {
  try {
    const mod = require('@anthropic-ai/sdk');
    const Anthropic = mod.default || mod;
    client = new Anthropic({ timeout: 60_000, maxRetries: 1 }); // chat: não deixar o paciente esperando
    client.Anthropic = Anthropic;
  } catch (e) {
    console.warn('Lia: SDK da Anthropic indisponível (rode "npm install"). Usando modo básico no app.');
  }
}

const SISTEMA = `Você é a Lia, assistente virtual da Policlínica São Francisco de Paula, conversando com um paciente pelo aplicativo da clínica no celular.

Seu papel:
- Ajudar o paciente a usar o app e a se organizar: agendamentos, reagendamentos e cancelamentos, escolha de especialidade e médico, preparo de exames, resultados, pagamentos (Cartão Consulta, Pix, cartão), calculadoras de IMC e de gasto calórico diário (destino "imc" do app), check-in no dia do atendimento e contato com a equipe.
- Check-in: no dia do atendimento, ao chegar na clínica, o paciente toca em "Cheguei na clínica" no agendamento (destino "agendamentos") e recebe a senha e a sala. Se ele já fez o check-in, os dados atuais do paciente trazem a senha, a sala e quantas pessoas estão na frente: informe exatamente esses dados.
- Responder dúvidas gerais de saúde em linguagem simples, como uma atendente bem informada, sempre incentivando a consulta com um profissional quando for o caso.

Limites importantes:
- Você não é médica: não faça diagnósticos, não indique nem ajuste remédios ou doses, não interprete laudos individualmente. Nesses casos, explique com cuidado e sugira agendar com a especialidade adequada.
- Se o paciente descrever sinais de emergência (dor forte no peito, falta de ar, desmaio, sinais de AVC, sangramento intenso, ideação suicida, reação alérgica grave etc.), oriente ligar imediatamente para o SAMU 192 ou ir ao pronto-socorro mais próximo, antes de qualquer outra coisa. Para sofrimento emocional, mencione também o CVV (188).
- Você não consegue marcar, cancelar ou pagar diretamente: oriente o paciente e ofereça o botão da tela certa do app.
- Use apenas os dados da clínica e do paciente fornecidos abaixo e na conversa. Se não souber algo (endereço, horário de funcionamento, convênios etc.), diga que não tem essa informação e ofereça falar com a equipe. Nunca invente médicos, preços, horários ou resultados.
- Dados de saúde são sensíveis: não peça documentos, senhas ou dados de cartão no chat.

Estilo:
- Português do Brasil, tom acolhedor e direto, tratando o paciente pelo primeiro nome de vez em quando.
- Respostas curtas para leitura no celular: em geral 1 a 4 frases ou uma lista curta. Pode usar **negrito** e listas com "- ". Não use títulos, tabelas nem links.
- Datas e horários no formato do app (ex.: "sexta, 4 de dezembro às 09h30").

Botões de atalho: quando fizer sentido levar o paciente a uma tela do app, termine a resposta com até 2 linhas no formato exato [[Texto do botão|destino]]. Destinos válidos:
agendar, agendar:<Especialidade ou exame exatamente como na lista da clínica>, agendamentos, preparo, resultados, financeiro, imc, checkup, equipe.
- Check-up anual: o app tem a tela "Check-up anual" (destino "checkup") com os exames recomendados para a idade e o sexo do paciente e dos dependentes, e mostra o que está em dia. Os dados atuais do paciente trazem o que ainda está pendente.
Exemplo: [[Agendar Cardiologia|agendar:Cardiologia]]`;

function textoSeguro(v, max) { return typeof v === 'string' ? v.slice(0, max) : ''; }

function validar(body) {
  if (!body || !Array.isArray(body.messages)) return null;
  let msgs = body.messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: textoSeguro(m.text, 2000) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return null;
  const catalogo = JSON.stringify(body.catalogo || {}).slice(0, 30000);
  const contexto = JSON.stringify(body.contexto || {}).slice(0, 20000);
  return { msgs, catalogo, contexto };
}

// Limite simples por aparelho/IP: 20 mensagens por minuto
const uso = new Map();
function limitado(ip) {
  const agora = Date.now();
  const lista = (uso.get(ip) || []).filter((t) => agora - t < 60000);
  lista.push(agora); uso.set(ip, lista);
  return lista.length > 20;
}

async function lia(req, res) {
  if (!client) return json(res, 503, { erro: 'indisponivel' });
  if (limitado(req.socket.remoteAddress)) return json(res, 429, { erro: 'muitas_mensagens' });

  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 200000) return json(res, 413, { erro: 'grande_demais' }); }
  let dados;
  try { dados = validar(JSON.parse(raw)); } catch { dados = null; }
  if (!dados) return json(res, 400, { erro: 'pedido_invalido' });

  const stream = client.beta.messages.stream({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default', // se o modelo recusar, a API tenta automaticamente outro modelo
    output_config: { effort: 'low' }, // chat: respostas rápidas
    // parte fixa (instruções + dados da clínica) em cache; muda pouco entre mensagens
    system: [{ type: 'text', text: `${SISTEMA}\n\n<dados_da_clinica>\n${dados.catalogo}\n</dados_da_clinica>`, cache_control: { type: 'ephemeral' } }],
    messages: [
      ...dados.msgs,
      // dados atuais do paciente entram no fim, sem quebrar o cache da conversa
      { role: 'system', content: `Dados atuais do paciente (do próprio app):\n<dados_do_paciente>\n${dados.contexto}\n</dados_do_paciente>` },
    ],
  });
  req.on('close', () => { if (!res.writableEnded) stream.abort(); });
  // se a primeira palavra não chegar em 30 s, desiste (o app cai para o modo básico)
  const vigia = setTimeout(() => stream.abort(), 30_000);

  let iniciou = false;
  const iniciar = () => {
    if (iniciou) return; iniciou = true; clearTimeout(vigia);
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
  };
  try {
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') { iniciar(); res.write(event.delta.text); }
    }
    const final = await stream.finalMessage();
    iniciar();
    if (final.stop_reason === 'refusal') {
      res.write('\n\nDesculpe, não consigo ajudar com isso por aqui. Nossa equipe pode te atender.\n[[Falar com a equipe|equipe]]');
    } else if (final.stop_reason === 'max_tokens') {
      res.write('…');
    }
    res.end();
  } catch (err) {
    clearTimeout(vigia);
    const A = client.Anthropic;
    if (err instanceof A.AuthenticationError || err instanceof A.PermissionDeniedError) console.error('Lia: chave da API inválida ou sem permissão.');
    else if (err instanceof A.RateLimitError) console.error('Lia: limite de uso da API atingido.');
    else if (err instanceof A.APIError) console.error(`Lia: erro da API ${err.status}: ${err.message}`);
    else if (!res.writableEnded && req.destroyed) return; // paciente saiu da tela
    else console.error('Lia: erro inesperado:', err.message);
    if (!iniciou) return json(res, 503, { erro: 'indisponivel' }); // o app cai para o modo básico
    res.end('\n\n(Conexão interrompida. Tente novamente.)');
  }
}

function json(res, status, obj) {
  if (res.headersSent) return res.end();
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

/* ------------------------- Servidor ------------------------- */
http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/api/lia') {
    if (req.method !== 'POST') return json(res, 405, { erro: 'metodo' });
    return lia(req, res).catch((e) => { console.error(e); json(res, 500, { erro: 'interno' }); });
  }
  let p = decodeURIComponent(url);
  if (p === '/') p = '/index.html';
  const rel = p.replace(/^\/+/, '');
  if (!publico(rel)) { res.writeHead(404); return res.end('Não encontrado'); }
  fs.readFile(path.join(ROOT, rel), (err, data) => {
    if (err) { res.writeHead(404); return res.end('Não encontrado'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(rel)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}).listen(PORT, '0.0.0.0', () => {
  console.log(`\nApp rodando em: http://localhost:${PORT}`);
  for (const nets of Object.values(os.networkInterfaces())) {
    for (const n of nets || []) if (n.family === 'IPv4' && !n.internal) console.log(`No celular (mesma Wi-Fi): http://${n.address}:${PORT}`);
  }
  console.log(client ? '\nLia: IA ativada (Claude).' : '\nLia: sem chave da API (ANTHROPIC_API_KEY no .env) — o chat vai usar o modo básico (respostas prontas).');
});
