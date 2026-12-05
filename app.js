/* Policlínica São Francisco de Paula — app do paciente (PWA)
   Tudo roda no aparelho; os dados ficam salvos no localStorage.
   Ajuste o bloco CONFIG com os dados reais da clínica. */

const CONFIG = {
  clinica: 'Policlínica São Francisco de Paula',
  unidades: ['Vilar dos Teles'],
  whatsapp: '5521900000000',      // TODO: número real do WhatsApp (DDI+DDD+número)
  telefone: '+552100000000',      // TODO: telefone real
  cartaoConsulta: { nome: 'Cartão Consulta', valor: 39.9, maxDependentes: 4 }, // TODO: valor e limite reais
  parentescos: ['Cônjuge', 'Filho(a)', 'Enteado(a)', 'Pai', 'Mãe', 'Outro'],
  consultas: {
    'Cardiologia': 180, 'Clínica Médica': 120, 'Dermatologia': 150, 'Endocrinologia': 170,
    'Ginecologia': 150, 'Oftalmologia': 150, 'Ortopedia': 160, 'Pediatria': 140, 'Psicologia': 120,
  },
  exames: {
    'Ultrassonografia': 160, 'Ultrassonografia abdominal': 180, 'Raio-X': 90, 'Endoscopia': 380,
    'Eletrocardiograma': 80, 'Hemograma': 35, 'Exames laboratoriais': 60, 'Mamografia': 200,
  },
  // TODO: substituir pelos médicos reais. dias: 0=Dom, 1=Seg ... 6=Sáb
  medicos: {
    'Cardiologia': [
      { id: 'car1', nome: 'Dr. Ricardo Almeida', dias: [1, 3, 5], nota: 4.9 },
      { id: 'car2', nome: 'Dra. Fernanda Costa', dias: [2, 4, 6], nota: 4.8 }],
    'Clínica Médica': [
      { id: 'cli1', nome: 'Dra. Juliana Rocha', dias: [1, 3, 5, 6], nota: 4.9 },
      { id: 'cli2', nome: 'Dr. Paulo Mendes', dias: [1, 2, 3, 4, 5], nota: 4.7 },
      { id: 'cli3', nome: 'Dr. André Santos', dias: [2, 4, 6], nota: 4.8 }],
    'Dermatologia': [
      { id: 'der1', nome: 'Dra. Camila Ribeiro', dias: [2, 4], nota: 5.0 },
      { id: 'der2', nome: 'Dr. Marcos Teixeira', dias: [1, 5], nota: 4.7 }],
    'Endocrinologia': [
      { id: 'end1', nome: 'Dra. Patrícia Gomes', dias: [1, 3], nota: 4.9 },
      { id: 'end2', nome: 'Dr. Eduardo Martins', dias: [4, 6], nota: 4.8 }],
    'Ginecologia': [
      { id: 'gin1', nome: 'Dra. Luciana Ferreira', dias: [1, 2, 4], nota: 4.9 },
      { id: 'gin2', nome: 'Dra. Renata Barbosa', dias: [3, 5, 6], nota: 4.8 }],
    'Oftalmologia': [
      { id: 'oft1', nome: 'Dr. Felipe Araújo', dias: [2, 3, 5], nota: 4.8 },
      { id: 'oft2', nome: 'Dra. Beatriz Nunes', dias: [1, 6], nota: 4.9 }],
    'Ortopedia': [
      { id: 'ort1', nome: 'Dr. Rodrigo Pereira', dias: [1, 3, 5], nota: 4.8 },
      { id: 'ort2', nome: 'Dr. Gustavo Carvalho', dias: [2, 4], nota: 4.7 }],
    'Pediatria': [
      { id: 'ped1', nome: 'Dra. Mariana Lopes', dias: [1, 2, 3, 4, 5], nota: 5.0 },
      { id: 'ped2', nome: 'Dr. Thiago Moreira', dias: [3, 6], nota: 4.8 }],
    'Psicologia': [
      { id: 'psi1', nome: 'Dra. Aline Castro', dias: [1, 2, 4], nota: 4.9 },
      { id: 'psi2', nome: 'Dr. Bruno Freitas', dias: [3, 5], nota: 4.8 }],
  },
  horarios: ['07h30', '08h00', '08h30', '09h30', '10h20', '11h00', '13h30', '14h00', '14h40', '15h40', '16h20'],
  // Check-in no dia do atendimento. TODO: integrar com o sistema de senhas/painel da recepção.
  checkin: { abreMinAntes: 120, minPorPessoa: 4 },
  // TODO: salas reais da unidade (o app usa a primeira regra que combinar com o nome do exame)
  salasExame: [
    { tem: 'ultrass', sala: 'Sala de Ultrassom 1', andar: 'Térreo' },
    { tem: 'raio', sala: 'Sala de Raio-X', andar: 'Térreo' },
    { tem: 'mamo', sala: 'Sala de Mamografia', andar: 'Térreo' },
    { tem: 'endosc', sala: 'Sala de Endoscopia', andar: '2º andar' },
    { tem: 'eletro', sala: 'Sala de Eletrocardiograma', andar: '1º andar' },
    { tem: '', sala: 'Sala de Coleta', andar: 'Térreo' },
  ],
  consultorios: 8, // consultórios 1–4 no 1º andar, 5–8 no 2º andar
};

/* ---------------- Ícones (SVG em linha) ---------------- */
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  calCheck: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18m-12 6 2 2 4-4"/>',
  calList: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
  chart: '<path d="M5 20v-6M10 20V9M15 20v-8M20 20V5" stroke-width="3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7 15h10"/>',
  doc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/><path d="M3.5 12H8l1.5-3 3 6 1.5-3h4.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  chevR: '<path d="m9 6 6 6-6 6"/>', chevL: '<path d="m15 6-6 6 6 6"/>',
  chevD: '<path d="m6 9 6 6 6-6"/>', chevU: '<path d="m6 15 6-6 6 6"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  headset: '<path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="2" y="14" width="5" height="6" rx="2"/><rect x="17" y="14" width="5" height="6" rx="2"/><path d="M20 20a3 3 0 0 1-3 2h-3"/>',
  steth: '<path d="M5 3v6a5 5 0 0 0 10 0V3"/><path d="M10 14v2a5 5 0 0 0 10 0v-3"/><circle cx="20" cy="11" r="2"/>',
  waves: '<path d="M4 10c4-4 12-4 16 0M6.5 13.5c3-2.5 8-2.5 11 0M9 17c1.8-1.2 4.2-1.2 6 0"/>',
  xray: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 6v12M8 9h8M7 12h10M8 15h8"/>',
  prato: '<circle cx="12" cy="13" r="6"/><circle cx="12" cy="13" r="2.5"/><path d="M3 4v5a1.5 1.5 0 0 0 3 0V4M4.5 9v11M20.5 4c-1.5 1-2 3-2 5h2v11"/>',
  folha: '<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19 13 11"/>',
  maca: '<path d="M12 7c-2-1.5-7-1.5-7 4.5S8.5 21 10 21c1 0 1.2-.5 2-.5s1 .5 2 .5c1.5 0 5-3.5 5-9.5S14 5.5 12 7z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
  haltere: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  caminhar: '<circle cx="13" cy="4.5" r="2"/><path d="m9 21 2.5-6 2.5 2.5V21M8 11l3-3.5h3l2.5 3.5H19M11 7.5l-1 6"/>',
  proibido: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  gut: '<path d="M8 3v5a3 3 0 0 0 3 3h2a6 6 0 0 1 6 6 4 4 0 0 1-4 4h-3a7 7 0 0 1-7-7v-1"/>',
  ecg: '<path d="M2 12h4l2-5 4 10 2-5h8"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  down: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  checkC: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  xC: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  msg: '<path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12z"/>',
  pix: '<path d="m12 3 9 9-9 9-9-9z"/><path d="m8 12 4-4 4 4-4 4z"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  spark: '<path d="M12 3l1.9 4.9L19 9.8l-5.1 1.9L12 17l-1.9-5.3L5 9.8l5.1-1.9z"/><path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',
  gauge: '<path d="M3.3 16a9 9 0 1 1 17.4 0"/><path d="m12 14 4-4"/><circle cx="12" cy="14" r="1.5"/>',
  minus: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  auto: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><circle cx="17" cy="7" r="3"/><path d="M22 19a5 5 0 0 0-6-4.9"/>',
  ticket: '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6z"/><path d="M14 5v2M14 11v2M14 17v2"/>',
  door: '<path d="M4 21h16M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17"/><circle cx="14.5" cy="12" r=".9" fill="currentColor"/>',
  arrive: '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><path d="m9 9.5 2 2 4-4"/>',
};
const ic = (n, extra = '') => `<svg class="i" viewBox="0 0 24 24" ${extra}>${P[n] || ''}</svg>`;
const iconFor = (name) => {
  const n = name.toLowerCase();
  if (n.includes('cardio')) return 'heart';
  if (n.includes('ultrass')) return 'waves';
  if (n.includes('raio') || n.includes('mamo')) return 'xray';
  if (n.includes('hemo') || n.includes('labora')) return 'drop';
  if (n.includes('endosc')) return 'gut';
  if (n.includes('eletro')) return 'ecg';
  if (n.includes('exame')) return 'flask';
  return 'steth';
};

/* ---------------- Datas ---------------- */
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MES_LONGO = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addDays = (n) => { const d = today(); d.setDate(d.getDate() + n); return iso(d); };
const fmtDia = (s) => { const d = parse(s); return `${pad(d.getDate())} ${MES[d.getMonth()]}`; };
const fmtDiaHora = (a) => `${fmtDia(a.date)} às ${a.time}`;
const fmtLongo = (s) => { const d = parse(s); return `${d.toLocaleDateString('pt-BR', { weekday: 'long' })}, ${d.getDate()} de ${MES_LONGO[d.getMonth()].toLowerCase()} de ${d.getFullYear()}`; };
const money = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
const diasAte = (s) => Math.round((parse(s) - today()) / 864e5);
const quando = (s) => { const n = diasAte(s); return n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : `Em ${n} dias`; };
const hojeLongo = () => { const d = new Date(); const w = d.toLocaleDateString('pt-BR', { weekday: 'long' }); return `${w[0].toUpperCase() + w.slice(1)}, ${d.getDate()} de ${MES_LONGO[d.getMonth()].toLowerCase()}`; };
const DICAS = [
  { icon: 'drop', cor: 'c2', t: 'Beba água', d: 'Cerca de 2 litros por dia ajudam o corpo a funcionar melhor.' },
  { icon: 'heart', cor: 'c1', t: 'Cuide do coração', d: '30 minutos de caminhada por dia já fazem diferença.' },
  { icon: 'clock', cor: 'c3', t: 'Durma bem', d: 'De 7 a 9 horas de sono fortalecem a imunidade.' },
];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- Estado ---------------- */
const KEY = 'psfp-app-v1';
// dependentes de exemplo do Cartão Consulta (substituir pelos dados reais do plano)
function depsExemplo() {
  return [
    { id: 'd1', nome: 'Carlos Silva', parentesco: 'Cônjuge', nasc: '1984-06-21', cpf: '987.654.321-00', desde: '03/2021' },
    { id: 'd2', nome: 'Lucas Silva', parentesco: 'Filho(a)', nasc: '2014-03-12', cpf: '', desde: '08/2022' },
  ];
}
function apptHojeExemplo() {
  const h = Math.min(new Date().getHours() + 1, 23);
  return { id: 'a0', tipo: 'exame', nome: 'Raio-X', date: iso(today()), time: `${pad(h)}h00`, unidade: CONFIG.unidades[0], status: 'agendado', pago: true, valor: 90, demoHoje: true };
}
function ckFeitoExemplo() {
  const atras = (n) => { const d = today(); d.setDate(1); d.setMonth(d.getMonth() - n); return iso(d); };
  return {
    titular: { Oftalmologia: atras(26), Ginecologia: atras(14), 'Exames laboratoriais': atras(17) },
    d1: { 'Clínica Médica': atras(20), Cardiologia: atras(30) },
    d2: { Pediatria: atras(9) },
  };
}
function seed() {
  const u = CONFIG.unidades[0];
  return {
    user: { nome: 'Maria', sobrenome: 'Silva', cpf: '123.456.789-00', tel: '(21) 99999-0000', email: 'maria@email.com', nasc: '1988-05-14', desde: '03/2021' },
    notif: true,
    cartao: { ativo: false, validade: null },
    appts: [
      apptHojeExemplo(),
      { id: 'a1', tipo: 'consulta', nome: 'Cardiologia', medico: 'Dr. Ricardo Almeida', date: addDays(4), time: '09h30', unidade: u, status: 'agendado', pago: true, valor: 180 },
      { id: 'a2', tipo: 'exame', nome: 'Ultrassonografia', date: addDays(10), time: '14h00', unidade: u, status: 'agendado', pago: true, valor: 160 },
      { id: 'a4', tipo: 'consulta', nome: 'Dermatologia', medico: 'Dra. Camila Ribeiro', date: addDays(12), time: '10h00', unidade: u, status: 'agendado', pago: false, valor: 150 },
      { id: 'a5', tipo: 'exame', nome: 'Ultrassonografia abdominal', date: addDays(15), time: '08h30', unidade: u, status: 'agendado', pago: false, valor: 180 },
      { id: 'a3', tipo: 'consulta', nome: 'Clínica Médica', date: addDays(-4), time: '10h00', unidade: u, status: 'concluido', pago: true, valor: 120 },
    ],
    results: [
      { id: 'r1', nome: 'Hemograma', coleta: addDays(-1), status: 'disponivel' },
      { id: 'r2', nome: 'Ultrassonografia abdominal', coleta: addDays(0), status: 'analise' },
      { id: 'r3', nome: 'Raio-X de tórax', coleta: addDays(-2), status: 'disponivel' },
    ],
    pagamentos: [
      { id: 'p0', desc: 'Consulta – Clínica Médica', valor: 120, data: addDays(-6), metodo: 'Pix' },
    ],
    prep: {},
    dependentes: depsExemplo(),
  };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { S = seed(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* sem armazenamento */ } };
S.tema = S.tema || 'auto';
S.dependentes = S.dependentes || depsExemplo();
S.user.nasc = S.user.nasc || '1988-05-14'; // exemplo (o paciente pode editar no Perfil)
S.user.desde = S.user.desde || '03/2021';
// exemplo para mostrar o check-in: um exame marcado para hoje (só é criado uma vez)
if (!S.demoHoje) { S.demoHoje = true; if (!S.appts.some((a) => a.date === iso(today()))) S.appts.unshift(apptHojeExemplo()); }
// exemplo de exames feitos fora da clínica, para o check-up mostrar há quanto tempo (só uma vez)
if (!S.ckDemo) { S.ckDemo = true; S.ckFeito = S.ckFeito || ckFeitoExemplo(); }
save();

/* ---------------- Tema claro / escuro ---------------- */
const mqDark = window.matchMedia('(prefers-color-scheme: dark)');
const temaAtual = () => (S.tema === 'escuro' || (S.tema === 'auto' && mqDark.matches) ? 'dark' : 'light');
function aplicarTema() {
  const t = temaAtual();
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#06301a' : '#0b5d2a');
}
function mudarTema(novo, ev) {
  const antes = temaAtual();
  S.tema = novo; save();
  const aplicar = () => { aplicarTema(); render(); };
  if (temaAtual() === antes || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return aplicar();
  // revelação circular a partir do ponto tocado
  const x = ev?.clientX ?? innerWidth / 2, y = ev?.clientY ?? 60;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(aplicar).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
  });
}
mqDark.addEventListener?.('change', () => { if (S.tema === 'auto') { aplicarTema(); render(); } });
aplicarTema();

const upcoming = () => S.appts.filter((a) => a.status === 'agendado' && a.date >= iso(today()))
  .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
const past = () => S.appts.filter((a) => !(a.status === 'agendado' && a.date >= iso(today())))
  .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
const pendentes = () => upcoming().filter((a) => !a.pago);

/* ---------------- Preparo de exames ---------------- */
const PREPAROS = [
  {
    id: 'usg', nome: 'Ultrassonografia', icon: 'waves',
    itens: ['Ver orientações', 'Confirmar leitura', 'Levar documento com foto', 'Chegar com antecedência'],
    texto: `<p><b>Abdome total / superior:</b> jejum de 8 horas. Evite refrigerantes e alimentos que causem gases no dia anterior.</p>
      <p><b>Pélvica / vias urinárias:</b> beba de 4 a 6 copos de água 1 hora antes do exame e não urine até a realização.</p>
      <p><b>Demais regiões</b> (tireoide, mamas, partes moles): não há preparo específico.</p>`,
  },
  {
    id: 'endo', nome: 'Endoscopia', icon: 'gut',
    itens: ['Ver orientações', 'Jejum de 8 horas', 'Vir com acompanhante maior de 18 anos', 'Levar documento com foto', 'Chegar com 30 min de antecedência'],
    texto: `<p>Jejum absoluto (inclusive água) de 8 horas. O exame é feito com sedação, por isso é <b>obrigatório</b> vir com acompanhante maior de idade e não dirigir no dia.</p>
      <p>Informe ao médico se usa anticoagulantes, insulina ou outros medicamentos contínuos.</p>`,
  },
  {
    id: 'lab', nome: 'Exames laboratoriais', icon: 'flask',
    itens: ['Ver orientações', 'Conferir jejum do pedido', 'Levar pedido médico', 'Levar documento com foto'],
    texto: `<p>O jejum depende do exame solicitado (normalmente de 8 a 12 horas para glicose e colesterol). Água é liberada.</p>
      <p>Evite exercícios intensos e bebidas alcoólicas nas 24 horas anteriores à coleta.</p>`,
  },
];

/* ---------------- Utilidades de UI ---------------- */
const $app = document.getElementById('app');
let toastTimer;
function toast(msg, icon = 'checkC') {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = `${ic(icon)}<span>${esc(msg)}</span>`;
  document.body.appendChild(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, 2600);
}
function sheet(html, replace = false) {
  const cur = document.querySelector('.overlay:not(.closing) .sheet');
  if (replace && cur) { cur.innerHTML = `<div class="grab"></div>${html}`; return; }
  closeSheet(true);
  const o = document.createElement('div');
  o.className = 'overlay';
  o.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  o.addEventListener('click', (e) => { if (e.target === o) closeSheet(); });
  // arrastar para baixo para fechar
  const sh = o.querySelector('.sheet'); let y0 = null, dy = 0;
  sh.addEventListener('touchstart', (e) => { if (sh.scrollTop <= 0) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
  sh.addEventListener('touchmove', (e) => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; sh.style.transition = 'none'; }, { passive: true });
  sh.addEventListener('touchend', () => { if (y0 === null) return; sh.style.transition = ''; if (dy > 110) closeSheet(); else sh.style.transform = ''; y0 = null; });
  document.body.appendChild(o);
}
function closeSheet(instant = false) {
  document.querySelectorAll('.overlay').forEach((o) => {
    if (instant) return o.remove();
    o.classList.add('closing'); setTimeout(() => o.remove(), 230);
  });
}
function successSheet(titulo, texto, botao, destino, acoes = null) {
  const cores = ['#1f8f41', '#7bc96f', '#f4c430', '#0b5d2a', '#38b2ac', '#ff8a65'];
  const conf = Array.from({ length: 26 }, (_, i) => `<i style="--x:${(Math.random() * 2 - 1) * 160}px;--y:${-60 - Math.random() * 170}px;--r:${Math.random() * 720}deg;background:${cores[i % cores.length]};animation-delay:${Math.random() * 120}ms"></i>`).join('');
  sheet(`<div class="success">
      <div class="confetti">${conf}</div>
      <svg class="check-anim" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="m15 27 7 7 15-16"/></svg>
      <h2>${titulo}</h2><p class="muted">${texto}</p>
    </div>
    ${acoes || `<button class="btn block" data-act="ir" data-to="${destino}">${botao}</button>`}`);
}
/* repete o efeito "pop" no elemento equivalente depois de redesenhar a tela */
function popSame(el) {
  const sel = Object.entries(el.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${CSS.escape(v)}"]`).join('');
  document.querySelector(sel)?.classList.add('pop');
}
function rolarPara(qual) {
  const el = qual === 'cal' ? document.querySelector('.cal') : document.getElementById(qual);
  if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
}
function countUp() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    const alvo = Number(el.dataset.count); const t0 = performance.now(); const dur = 900;
    const fmt = el.dataset.fmt === 'num' ? fmtNum : money; // data-fmt="num": 25,4 em vez de R$
    const step = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = fmt(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    setTimeout(() => { el.textContent = fmt(alvo); }, dur + 100);
  });
}
const go = (h) => { location.hash = h; };

/* Efeito animado do cabeçalho: linha de batimento cardíaco */
const ECG = 'M0 38 H70 l8 -5 l8 5 h14 l6 6 l8 -34 l8 42 l6 -14 h20 l12 -8 l12 8 H230 l8 -5 l8 5 h14 l6 6 l8 -34 l8 42 l6 -14 h20 l12 -8 l12 8 H400';
const hdrFx = () => `<div class="hdr-fx" aria-hidden="true">
  <svg class="ecg" viewBox="0 0 400 60" preserveAspectRatio="none">
    <path class="ecg-base" d="${ECG}"/><path class="ecg-pulse" pathLength="100" d="${ECG}"/></svg>
</div>`;

const header = (title, backTo = '#/inicio') => `
  <header class="hdr">${hdrFx()}
    <button class="back" data-act="back" data-to="${backTo}" aria-label="Voltar">${ic('back')}</button>
    <h1>${title}</h1><span class="spacer"></span>
  </header>`;

const NAV = [
  ['inicio', 'home', 'Início'], ['agendar', 'cal', 'Agendar'], ['agendamentos', 'calCheck', 'Agendamentos'],
  ['resultados', 'chart', 'Resultados'], ['perfil', 'user', 'Perfil'],
];
let navPrev = 0;
const nav = (cur) => {
  const idx = NAV.findIndex(([r]) => r === cur);
  const from = navPrev; if (idx >= 0) navPrev = idx;
  return `<nav class="nav">
    ${idx >= 0 ? `<span class="nav-ind" style="--from:${from * 100}%;--to:${idx * 100}%"></span>` : ''}
    ${NAV.map(([r, i, l]) => `<a href="#/${r}" class="${r === cur ? 'on' : ''}">${ic(i)}<span>${l}</span></a>`).join('')}</nav>`;
};

/* ---------------- Telas ---------------- */
let coracaoVivo = false;   // coração do topo do Início: vermelho e batendo depois do toque
function scrInicio() {
  const prox = upcoming()[0];
  const np = pendentes().length;
  const nNotif = notificacoes().length;
  const ckSlides = checkupSlides();
  const novos = S.results.filter((r) => r.status === 'disponivel').length;
  const imc = (S.imcHist || []).slice(-1)[0];
  return `
  <header class="hdr-home ini-hdr">${hdrFx()}
    <div class="row ini-top">
      <div class="ini-ola grow">${saudacao()}, ${esc(S.user.nome)}</div>
      <button class="hdr-ico theme-btn" data-act="tema-toggle" aria-label="Alternar modo escuro">${ic(temaAtual() === 'dark' ? 'sun' : 'moon')}</button>
      <button class="hdr-ico" data-act="notifs" aria-label="Notificações">${ic('bell')}${nNotif ? `<span class="bell-dot">${nNotif}</span>` : ''}</button>
      <a href="#/perfil" class="avatar" aria-label="Perfil">${esc(S.user.nome[0])}</a>
    </div>
    <h1 class="ini-tit">Início</h1>
    <p class="ini-sub">Cuide da sua saúde de forma<br>simples e completa.</p>
    <button class="ini-coracao${coracaoVivo ? ' vivo' : ''}" data-act="coracao" aria-pressed="${coracaoVivo}" aria-label="Coração: toque para ver os batimentos">
      <span class="cor-onda"></span><span class="cor-onda o2"></span>
      <svg viewBox="0 0 120 100" aria-hidden="true">
        <path class="ini-cor-forma" d="M60 92S8 62 8 30C8 14 20 4 34 4c12 0 21 7 26 16C65 11 74 4 86 4c14 0 26 10 26 26 0 32-52 62-52 62z"/>
        <path class="ini-cor-ecg" d="M14 50h28l6-12 9 26 8-30 7 16h34"/>
      </svg>
      <span class="cor-mini" aria-hidden="true">${ic('heart')}</span><span class="cor-mini m2" aria-hidden="true">${ic('heart')}</span>
      <span class="cor-tum" aria-hidden="true">tum-tum</span>
    </button>
  </header>
  <main class="home ini">
    <div class="busca">
      <div class="field busca-f">${ic('search')}<input id="busca" type="search" placeholder="Buscar exame, consulta, especialidade…" autocomplete="off" aria-label="Buscar no app"></div>
      <div class="busca-res" id="busca-res" role="listbox"></div>
    </div>

    ${prox ? (() => {
    const d = parse(prox.date), n = diasAte(prox.date);
    return `
    <button class="card next-card ini-prox tap" data-act="detalhe" data-id="${prox.id}">
      <span class="dia-blk"><small>${SEMANA[d.getDay()]}</small><b>${d.getDate()}</b><small>${MES[d.getMonth()]}</small></span>
      <span class="grow">
        <span class="prox-lbl">Próximo atendimento · ${n === 0 ? 'hoje' : n === 1 ? 'amanhã' : `em ${n} dias`}${prox.paciente ? ` · <b class="para-txt">${esc(prox.paciente.split(' ')[0])}</b>` : ''}</span>
        <span class="prox-nome">${esc(prox.nome)}</span>
        <span class="prox-meta">${ic('clock')} ${prox.time} · ${ic('pin')} ${esc(prox.unidade)}</span>
      </span>
      <span class="prox-pill ${prox.pago ? 'ok' : ''}">${prox.pago ? 'Ver' : 'Pagar'}</span>
    </button>`;
  })() : `
    <div class="card next-card"><div class="row"><div class="ico-badge">${ic('cal')}</div>
      <div class="grow"><b>Nenhum atendimento marcado</b><div class="muted">Que tal agendar sua consulta?</div></div></div>
      <a class="btn block" href="#/agendar?novo">Agendar agora</a></div>`}
    ${upcoming().filter(ehHoje).map((a) => {
    const st = estadoCheckin(a);
    if (st === 'feito') return senhaHTML(a, true);
    if (st === 'ok') return `<button class="ci-cta" data-act="checkin" data-id="${a.id}">
        <span class="ci-cta-ico">${ic('arrive')}</span>
        <span class="grow"><b>Cheguei na clínica</b><small>${esc(a.nome)}${a.paciente ? ` · ${esc(a.paciente.split(' ')[0])}` : ''} hoje às ${a.time} · pegue sua senha</small></span>${ic('chevR')}</button>`;
    return '';
  }).join('')}

    ${np ? `<a class="alert-bar" href="#/financeiro">${ic('card')}<span class="grow">Você tem <b>${np} pagamento${np > 1 ? 's' : ''} pendente${np > 1 ? 's' : ''}</b></span>${ic('chevR')}</a>` : ''}

    <div class="sec-title">Acesso rápido</div>
    <div class="tiles">
      <a class="tile" href="#/agendar?tipo=consulta"><span class="t-ico c1">${ic('cal')}</span>Agendar<br>consulta</a>
      <a class="tile" href="#/agendar?tipo=exame"><span class="t-ico c2">${ic('flask')}</span>Agendar<br>exame</a>
      <a class="tile" href="#/preparo"><span class="t-ico c3">${ic('doc')}</span>Preparo<br>de exames</a>
      <a class="tile" href="#/resultados"><span class="t-ico c4">${ic('chart')}</span>Resultados${novos ? `<span class="dot-badge">${novos}</span>` : ''}</a>
      <a class="tile" href="#/agendamentos"><span class="t-ico c5">${ic('calList')}</span>Meus<br>agendamentos${upcoming().length ? `<span class="tile-sub">${upcoming().length} marcado${upcoming().length > 1 ? 's' : ''}</span>` : ''}</a>
      <a class="tile" href="#/financeiro"><span class="t-ico c6">${ic('card')}</span>Financeiro${np ? `<span class="dot-badge pulse">${np}</span><span class="tile-sub alerta">${np} pendente${np > 1 ? 's' : ''}</span>` : ''}</a>
    </div>

    ${imcCardHTML(imc)}

    <div class="sec-title">Dicas de saúde</div>
    <div class="carousel" id="dicas">
      ${ckSlides.join("")}
      ${DICAS.map((d) => `<div class="tip ${d.cor}"><div class="tip-ico">${ic(d.icon)}</div><div><b>${d.t}</b><p>${d.d}</p></div></div>`).join('')}
    </div>
    <div class="dots" id="dicas-dots">${[...ckSlides, ...DICAS].map((_, i) => `<button data-act="dica" data-i="${i}" class="${i === 0 ? 'on' : ''}" aria-label="Dica ${i + 1}"></button>`).join('')}</div>

    <div class="help-card">
      <div class="row">
        <div class="ico-badge">${ic('headset')}</div>
        <div class="grow"><b>Precisa de ajuda?</b><div class="small" style="opacity:.85">Nossa equipe está pronta para atender.</div></div>
      </div>
      <button class="btn block white" data-act="ajuda">${ic('headset')} Falar com a equipe</button>
    </div>
  </main>
  <a class="lia-fab" href="#/lia" aria-label="Conversar com a Lia, assistente virtual">
    ${liaBalao() ? `<span class="lia-balao">Oi! Sou a Lia. Posso ajudar?</span>` : ''}
    <span class="lia-av">${ic('spark')}</span>
  </a>${nav('inicio')}`;
}
/* Cartão "Seu IMC" da tela inicial: último IMC salvo, faixa e régua colorida (15 a 40) */
function imcCardHTML(u) {
  const pos = (v) => `${(Math.min(40, Math.max(15, v)) - 15) / 25 * 100}%`;
  if (!u) {
    return `<a class="imc-card mini vazio" href="#/imc">
      <span class="imc-ico">${ic('gauge')}</span>
      <span class="imc-info"><b>Seu IMC</b><small>Descubra seu peso ideal</small><span class="imc-barra"></span></span>
      <span class="imc-link">Calcular ${ic('chevR')}</span></a>`;
  }
  const f = faixaImc(u.imc);
  return `<a class="imc-card mini" href="#/imc">
    <span class="imc-ico">${ic('gauge')}</span>
    <span class="imc-info"><b>Seu IMC</b><small><i style="background:${f.cor}"></i>${f.nome}</small>
      <span class="imc-barra"><i style="left:${pos(u.imc)}"></i></span></span>
    <span class="imc-val" data-count="${u.imc}" data-fmt="num">${fmtNum(u.imc)}</span>${ic('chevR')}</a>`;
}

/* Busca da tela inicial: telas do app, especialidades, exames e médicos */
const BUSCA_TELAS = [
  { t: 'Agendar consulta', h: '#/agendar?tipo=consulta', i: 'cal', k: 'marcar medico especialista' },
  { t: 'Agendar exame', h: '#/agendar?tipo=exame', i: 'flask', k: 'marcar exame' },
  { t: 'Meus agendamentos', h: '#/agendamentos', i: 'calList', k: 'remarcar reagendar cancelar marcada' },
  { t: 'Resultados de exames', h: '#/resultados', i: 'chart', k: 'laudo resultado pdf' },
  { t: 'Preparo de exames', h: '#/preparo', i: 'doc', k: 'jejum preparo orientacao' },
  { t: 'Financeiro e pagamentos', h: '#/financeiro', i: 'card', k: 'pix pagar pagamento cartao consulta boleto' },
  { t: 'IMC e gasto calórico', h: '#/imc', i: 'gauge', k: 'peso altura calorias dieta' },
  { t: 'Check-up anual', h: '#/checkup', i: 'calCheck', k: 'checkup prevencao exames do ano' },
  { t: 'Minha família', h: '#/dependentes', i: 'users', k: 'dependentes filhos familia' },
  { t: 'Lia, assistente virtual', h: '#/lia', i: 'spark', k: 'ajuda duvida chat conversar' },
  { t: 'Meu perfil', h: '#/perfil', i: 'user', k: 'dados conta sair tema' },
];
function buscaItens() {
  const itens = [...BUSCA_TELAS];
  Object.keys(CONFIG.consultas).forEach((n) => itens.push({ t: n, s: 'Agendar consulta', h: `#/agendar?tipo=consulta&nome=${encodeURIComponent(n)}`, i: 'steth' }));
  Object.keys(CONFIG.exames).forEach((n) => itens.push({ t: n, s: 'Agendar exame', h: `#/agendar?tipo=exame&nome=${encodeURIComponent(n)}`, i: 'flask' }));
  Object.entries(CONFIG.medicos || {}).forEach(([esp, ms]) => ms.forEach((m) => itens.push({ t: m.nome, s: esp, h: `#/agendar?tipo=consulta&nome=${encodeURIComponent(esp)}`, i: 'user' })));
  return itens;
}
function buscaHTML(q) {
  const termo = semAcento(q.trim());
  if (!termo) return '';
  const achados = buscaItens().filter((it) => semAcento(`${it.t} ${it.s || ''} ${it.k || ''}`).includes(termo)).slice(0, 6);
  if (!achados.length) {
    return `<a class="busca-it" href="#/lia">${ic('spark')}<span class="grow"><b>Nada encontrado</b><small>Pergunte para a Lia</small></span>${ic('chevR')}</a>`;
  }
  return achados.map((it) => `<a class="busca-it" href="${it.h}">${ic(it.i)}<span class="grow"><b>${esc(it.t)}</b>${it.s ? `<small>${esc(it.s)}</small>` : ''}</span>${ic('chevR')}</a>`).join('');
}

/* balãozinho da Lia: aparece uma vez por sessão na tela inicial */
function liaBalao() {
  try { if (sessionStorage.getItem('lia-balao')) return false; sessionStorage.setItem('lia-balao', '1'); } catch { return false; }
  return true;
}
function notificacoes() {
  const n = [];
  upcoming().filter((a) => estadoCheckin(a) === 'ok').forEach((a) => n.push({ icon: 'arrive', t: 'Chegou na clínica? Faça o check-in', d: `${a.nome} hoje às ${a.time} · receba sua senha`, to: '#/agendamento/' + a.id }));
  upcoming().filter((a) => diasAte(a.date) <= 7).forEach((a) => n.push({ icon: iconFor(a.nome), t: `${a.nome} ${quando(a.date).toLowerCase()}`, d: `${fmtDiaHora(a)} · ${a.unidade}`, to: '#/agendamento/' + a.id }));
  const ck = checkupDe('titular').urgentes.filter((c) => c.sit.st === 'atrasado');
  if (ck.length) n.push({ icon: 'calCheck', t: `Check-up: ${ck.length} ${ck.length === 1 ? 'exame atrasado' : 'exames atrasados'}`, d: `${ck[0].t}: último há ${tempoTxt(ck[0].sit.meses)}`, to: '#/checkup' });
  pendentes().forEach((a) => n.push({ icon: 'card', t: 'Pagamento pendente', d: `${a.nome} · ${money(a.valor)}`, to: '#/financeiro' }));
  S.results.filter((r) => r.status === 'disponivel').forEach((r) => n.push({ icon: 'chart', t: 'Resultado disponível', d: r.nome, to: '#/resultados' }));
  return n;
}

/* --- Check-up anual: exames recomendados por idade e sexo --- */
// Orientações gerais (sociedades médicas / Ministério da Saúde). TODO: revisar com a equipe médica da clínica.
// nome = item do CONFIG (vira botão de agendar); nome null = só orientação ("converse com o médico").
const CHECKUP = [
  { nome: 'Pediatria', tipo: 'consulta', de: 0, ate: 17, cada: 12, art: 'a', icon: 'steth', t: 'Consulta com o pediatra',
    m: 'Acompanha crescimento, desenvolvimento, vacinas e alimentação.', f: '1 vez por ano (bebês, com mais frequência)' },
  { nome: 'Clínica Médica', tipo: 'consulta', de: 18, cada: 12, art: 'a', icon: 'steth', t: 'Consulta de check-up',
    m: 'Avaliação geral: pressão, peso, histórico e pedido dos exames de rotina.', f: '1 vez por ano' },
  { nome: 'Exames laboratoriais', tipo: 'exame', de: 18, cada: 12, art: 'os', icon: 'flask', t: 'Exames de sangue de rotina',
    m: 'Glicose, colesterol, triglicerídeos e função dos rins, para prevenir diabetes e doenças do coração.', f: '1 vez por ano, ou conforme o médico' },
  { nome: 'Hemograma', tipo: 'exame', de: 18, cada: 12, art: 'o', icon: 'drop', t: 'Hemograma',
    m: 'Avalia anemia, sinais de infecção e o estado geral do sangue.', f: '1 vez por ano' },
  { nome: 'Oftalmologia', tipo: 'consulta', de: 3, cada: (a) => (a < 18 || a >= 60 ? 12 : 24), art: 'o', icon: 'eye', t: 'Exame de vista',
    m: (a) => (a < 18 ? 'Problemas de visão atrapalham o aprendizado e nem sempre a criança percebe.'
      : a >= 40 ? 'Depois dos 40: vista cansada e prevenção de glaucoma e catarata.' : 'Confere o grau e a saúde dos olhos.'),
    f: (a) => (a >= 60 ? '1 vez por ano' : 'A cada 1 ou 2 anos') },
  { nome: 'Ginecologia', tipo: 'consulta', sexo: 'F', de: 13, cada: 12, art: 'a', icon: 'steth', t: 'Consulta ginecológica',
    m: (a) => (a >= 25 && a <= 64 ? 'Inclui o preventivo (Papanicolau), que detecta cedo o câncer do colo do útero.' : 'Ciclo menstrual, saúde íntima e orientação sobre prevenção.'),
    f: '1 vez por ano' },
  { nome: 'Mamografia', tipo: 'exame', sexo: 'F', de: 40, cada: 12, art: 'a', icon: 'xray', t: 'Mamografia',
    m: 'Detecta cedo o câncer de mama, quando as chances de cura são maiores.', f: '1 vez por ano a partir dos 40, conforme o médico' },
  { nome: 'Cardiologia', tipo: 'consulta', de: 40, cada: 12, art: 'a', icon: 'heart', t: 'Avaliação do coração',
    m: 'Pressão, colesterol e risco de infarto e AVC.', f: '1 vez por ano' },
  { nome: 'Eletrocardiograma', tipo: 'exame', de: 40, cada: 12, art: 'o', icon: 'ecg', t: 'Eletrocardiograma',
    m: 'Mostra o ritmo e o funcionamento elétrico do coração.', f: '1 vez por ano, ou conforme o cardiologista' },
  { nome: 'Dermatologia', tipo: 'consulta', de: 18, cada: 12, art: 'a', icon: 'eye', t: 'Avaliação da pele',
    m: 'Examina pintas e manchas para detectar cedo o câncer de pele.', f: '1 vez por ano' },
  { nome: null, sexo: 'M', de: 50, icon: 'info', t: 'Saúde da próstata',
    m: 'Converse com o clínico sobre fazer ou não o PSA e o exame (a partir dos 45 se houver casos na família).', f: 'Decisão junto com o médico' },
  { nome: null, de: 45, ate: 75, icon: 'info', t: 'Prevenção do câncer de intestino',
    m: 'Pesquisa de sangue oculto nas fezes ou colonoscopia.', f: 'Pergunte ao médico qual exame e quando' },
  { nome: null, sexo: 'F', de: 65, icon: 'info', t: 'Densitometria óssea',
    m: 'Avalia a osteoporose, que deixa os ossos frágeis.', f: 'Conforme orientação médica' },
  { nome: null, de: 0, icon: 'checkC', t: 'Vacinas em dia',
    m: (a) => (a < 18 ? 'Confira a caderneta de vacinação com o pediatra.' : a >= 60 ? 'Gripe todo ano, e pergunte sobre pneumonia e herpes-zóster.' : 'Gripe todo ano e reforço do tétano a cada 10 anos.'),
    f: 'Gripe: 1 vez por ano' },
];
// pessoas da família com idade e sexo (o sexo do titular vem da calculadora de calorias; o dos dependentes é escolhido na tela)
function pessoaCheckup(id) {
  const p = pacienteInfo(id);
  const dep = S.dependentes.find((d) => d.id === p.id);
  S.sexos = S.sexos || {};
  const sexo = S.sexos[p.id] || (dep ? ({ Pai: 'M', 'Mãe': 'F' }[dep.parentesco] || null) : kcalDados().sexo);
  return { ...p, nasc: dep ? dep.nasc : S.user.nasc, idade: idade(dep ? dep.nasc : S.user.nasc), sexo };
}
// datas e tempo decorrido
const mesesAtras = (n) => { const d = today(); d.setDate(1); d.setMonth(d.getMonth() - n); return iso(d); };
const somaMeses = (s, n) => { const d = parse(s); d.setMonth(d.getMonth() + n); return iso(d); };
function mesesEntre(a, b = iso(today())) {
  const x = parse(a), y = parse(b);
  return (y.getFullYear() - x.getFullYear()) * 12 + (y.getMonth() - x.getMonth()) - (y.getDate() < x.getDate() ? 1 : 0);
}
function tempoTxt(m) {
  if (m < 1) return 'menos de 1 mês';
  const a = Math.floor(m / 12), r = m % 12;
  const ta = a ? `${a} ${a === 1 ? 'ano' : 'anos'}` : '', tr = r ? `${r} ${r === 1 ? 'mês' : 'meses'}` : '';
  return [ta, tr].filter(Boolean).join(' e ');
}
const mesAnoCk = (s) => { const d = parse(s); return `${MES[d.getMonth()]}/${d.getFullYear()}`; };
// "seu último hemograma" / "sua última mamografia" / "seus últimos exames de sangue"
const ART = { o: ['seu último', 'foi', 'do'], a: ['sua última', 'foi', 'da'], os: ['seus últimos', 'foram', 'dos'] };
const nomeMin = (c) => c.t[0].toLowerCase() + c.t.slice(1);

// último registro: atendimento concluído na clínica, resultado de exame no app ou data informada pelo paciente
function ultimoRegistro(item, pid) {
  const datas = [];
  S.appts.filter((a) => a.nome === item.nome && (a.pacienteId || 'titular') === pid && a.status !== 'cancelado' && a.date < iso(today()))
    .forEach((a) => datas.push({ data: a.date, fonte: 'na clínica' }));
  if (pid === 'titular') S.results.filter((r) => r.nome === item.nome && r.coleta <= iso(today())).forEach((r) => datas.push({ data: r.coleta, fonte: 'resultado no app' }));
  const inf = S.ckFeito?.[pid]?.[item.nome];
  if (inf) datas.push({ data: inf, fonte: 'informado por você', informado: true });
  return datas.sort((a, b) => b.data.localeCompare(a.data))[0] || null;
}
function situacaoCheckup(item, pid, cada) {
  if (!item.nome) return { st: 'orienta' };
  const ult = ultimoRegistro(item, pid);
  const prox = S.appts.filter((a) => a.nome === item.nome && (a.pacienteId || 'titular') === pid && a.status === 'agendado' && a.date >= iso(today()))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const base = { ult, prox, meses: ult ? mesesEntre(ult.data) : null, vence: ult ? somaMeses(ult.data, cada) : null };
  if (prox) return { ...base, st: 'agendado' };
  if (!ult) return { ...base, st: 'nunca' };
  if (base.meses >= cada) return { ...base, st: 'atrasado', atraso: base.meses - cada };
  if (cada - base.meses <= 1) return { ...base, st: 'vence' };
  return { ...base, st: 'ok' };
}
const PENDENTE = new Set(['atrasado', 'nunca']);
function checkupDe(pid) {
  const p = pessoaCheckup(pid);
  const val = (v) => (typeof v === 'function' ? v(p.idade) : v);
  const itens = CHECKUP.filter((c) => p.idade >= c.de && p.idade <= (c.ate ?? 200) && (!c.sexo || c.sexo === p.sexo))
    .map((c) => { const cada = val(c.cada) || 12; return { ...c, m: val(c.m), f: val(c.f), cada, sit: situacaoCheckup(c, p.id, cada) }; });
  const agendaveis = itens.filter((c) => c.nome);
  // mais urgentes primeiro: atrasados (mais tempo primeiro), sem registro, vencendo
  const urgentes = agendaveis.filter((c) => PENDENTE.has(c.sit.st) || c.sit.st === 'vence')
    .sort((a, b) => ({ atrasado: 0, nunca: 1, vence: 2 }[a.sit.st] - { atrasado: 0, nunca: 1, vence: 2 }[b.sit.st]) || (b.sit.meses ?? 0) - (a.sit.meses ?? 0));
  return { p, itens, urgentes, total: agendaveis.length, emDia: agendaveis.filter((c) => !PENDENTE.has(c.sit.st)).length };
}
const linkAgendar = (c, pid) => `#/agendar?tipo=${c.tipo}&nome=${encodeURIComponent(c.nome)}${pid !== 'titular' ? `&paciente=${pid}` : ''}`;
// frase personalizada sobre o tempo sem fazer o exame
function fraseCheckup(c, nome) {
  const [seu, foi, de] = ART[c.art || 'o'];
  const s = c.sit;
  if (s.st === 'atrasado') return `${nome}, ${seu} ${nomeMin(c)} ${foi} há ${tempoTxt(s.meses)}`;
  if (s.st === 'nunca') return `${nome}, ainda não há registro ${de} ${nomeMin(c)}`;
  if (s.st === 'vence') return `${nome}, ${seu} ${nomeMin(c)} vence em ${mesAnoCk(s.vence)}`;
  return '';
}
// lembretes do carrossel: um por exame mais urgente do titular (até 3)
function checkupSlides() {
  const { p, urgentes, total, emDia } = checkupDe('titular');
  const nome = esc(S.user.nome);
  if (!urgentes.length) {
    return [`<a class="tip ck-tip" href="#/checkup"><div class="tip-ico">${ic('calCheck')}</div>
      <div class="grow"><b>${nome}, seu check-up está em dia!</b><p>${emDia} de ${total} exames recomendados para ${p.idade} anos feitos ou agendados.</p>
      <span class="ck-tip-cta">Ver meu check-up ${ic('chevR')}</span></div></a>`];
  }
  return urgentes.slice(0, 3).map((c) => {
    const s = c.sit;
    const detalhe = s.st === 'atrasado'
      ? `Aos ${p.idade} anos, o recomendado é ${c.f.toLowerCase()}${s.atraso ? `. Está ${tempoTxt(s.atraso)} atrasado` : ''}.`
      : s.st === 'nunca' ? `Recomendado aos ${p.idade} anos: ${c.f.toLowerCase()}. Já fez em outro lugar? Informe no check-up.`
        : `Fez em ${mesAnoCk(s.ult.data)}. Agende com antecedência para não passar do prazo.`;
    return `<div class="tip ck-tip ck-${s.st}">
      <div class="tip-ico">${ic(c.icon)}</div>
      <div class="grow">
        <span class="ck-tip-tag">${s.st === 'atrasado' ? 'Exame atrasado' : s.st === 'nunca' ? 'Sem registro' : 'Vence em breve'}</span>
        <b>${fraseCheckup(c, nome)}</b>
        <p>${detalhe}</p>
        <span class="ck-tip-acoes"><a class="ck-tip-cta" href="${linkAgendar(c, 'titular')}">${ic('cal')} Agendar</a>
          <a class="ck-tip-link" href="#/checkup">Ver check-up completo</a></span>
      </div></div>`;
  });
}
function scrCheckup(params) {
  const ids = ['titular', ...S.dependentes.map((d) => d.id)];
  const pid = ids.includes(params.get('p')) ? params.get('p') : 'titular';
  const { p, itens, urgentes, total, emDia } = checkupDe(pid);
  const pct = total ? Math.round((emDia / total) * 100) : 0;
  const nomeCurto = pid === 'titular' ? 'você' : esc(p.nome.split(' ')[0]);
  const primeiro = pid === 'titular' ? esc(S.user.nome) : esc(p.nome.split(' ')[0]);
  const atrasados = itens.filter((c) => c.sit.st === 'atrasado').length, nunca = itens.filter((c) => c.sit.st === 'nunca').length;
  const pior = urgentes.find((c) => c.sit.st === 'atrasado');
  const tag = (s) => ({
    ok: `<span class="tag ok">${ic('check')} Em dia até ${s.vence ? mesAnoCk(s.vence) : ''}</span>`,
    vence: `<span class="tag ck-vence">${ic('clock')} Vence em ${s.vence ? mesAnoCk(s.vence) : ''}</span>`,
    agendado: `<span class="tag ck-ag">${ic('cal')} Agendado · ${s.prox ? fmtDia(s.prox.date) : ''}</span>`,
    atrasado: `<span class="tag bad">Atrasado${s.atraso ? ` há ${tempoTxt(s.atraso)}` : ''}</span>`,
    nunca: '<span class="tag bad">Sem registro</span>',
    orienta: '<span class="tag gray">Converse com o médico</span>',
  }[s.st]);
  const ultimoTxt = (c) => {
    if (!c.nome) return '';
    const s = c.sit;
    return `<div class="ck-ult ${s.st}">${ic('history')}<span>${s.ult
      ? `Último: <b>${mesAnoCk(s.ult.data)}</b> · há ${tempoTxt(s.meses)} <small>(${s.ult.fonte})</small>`
      : `Nenhum registro${pid === 'titular' ? ' seu' : ''} ainda`}</span></div>`;
  };
  const acoes = (c) => {
    if (!c.nome) return '';
    const s = c.sit;
    const ag = s.st === 'agendado' ? `<a class="btn light sm" href="#/agendamento/${s.prox.id}">Ver agendamento</a>`
      : `<a class="btn sm" href="${linkAgendar(c, pid)}">${ic('cal')} Agendar</a>`;
    return `${ag}<button class="btn ghost sm" data-act="ck-ja-fiz" data-id="${pid}" data-n="${esc(c.nome)}">${s.ult?.informado ? 'Corrigir data' : 'Já fiz'}</button>`;
  };
  return `${header('Check-up anual')}
  <main>
    <div class="quem-row ck-quem">
      ${ids.map((id) => { const q = pessoaCheckup(id); const qp = checkupDe(id); const n = qp.total - qp.emDia; return `<a class="quem ${id === pid ? 'on' : ''}" href="#/checkup?p=${id}">
        <span class="quem-av" style="background:${q.cor}">${esc(iniciais(q.nome))}<i>${ic('check')}</i></span>
        <b>${id === 'titular' ? 'Você' : esc(q.nome.split(' ')[0])}</b><small>${q.idade} anos</small>
        ${n ? `<em class="ck-quem-n">${n}</em>` : ''}</a>`; }).join('')}
    </div>
    <div class="card ck-resumo">
      <div class="ck-ring" style="--p:${pct}"><div><b>${emDia}/${total}</b><small>em dia</small></div></div>
      <div class="grow">
        <b>${pid === 'titular' ? esc(S.user.nome) : esc(p.nome)}, ${p.idade} anos</b>
        <p class="muted">${atrasados + nunca
    ? `${atrasados ? `<b>${atrasados}</b> ${atrasados === 1 ? 'exame atrasado' : 'exames atrasados'}` : ''}${atrasados && nunca ? ' e ' : ''}${nunca ? `<b>${nunca}</b> sem registro` : ''}.`
    : `${pid === 'titular' ? 'Seu check-up' : `O check-up de ${nomeCurto}`} está em dia!`}</p>
        <div class="seg ck-sexo" role="group" aria-label="Sexo">
          <button class="${p.sexo === 'F' ? 'on' : ''}" data-act="ck-sexo" data-id="${pid}" data-s="F">Feminino</button>
          <button class="${p.sexo === 'M' ? 'on' : ''}" data-act="ck-sexo" data-id="${pid}" data-s="M">Masculino</button>
        </div>
      </div>
    </div>
    ${pior ? `<div class="ck-alerta">${ic('clock')}<span><b>${fraseCheckup(pior, primeiro)}.</b> O recomendado para ${p.idade} anos é ${pior.f.toLowerCase()}.</span></div>` : ''}
    ${p.sexo ? '' : `<div class="info">${ic('info')}<span>Escolha o sexo de ${nomeCurto} acima para ver também os exames específicos (como ginecologia e mamografia).</span></div>`}
    <div class="sec-title">Recomendados para ${p.idade} anos</div>
    <div class="stagger">
    ${[...itens].sort((a, b) => (urgentes.indexOf(a) + 1 || 99) - (urgentes.indexOf(b) + 1 || 99)).map((c) => `<div class="card ck-item ${c.sit.st}">
      <div class="row">
        <span class="ico-badge">${ic(c.icon)}</span>
        <div class="grow">
          <div class="ck-cab"><b>${c.t}</b>${tag(c.sit)}</div>
          <p class="ck-m">${c.m}</p>
          <div class="ck-f">${ic('clock')} Recomendado: ${c.f.toLowerCase()}</div>
          ${ultimoTxt(c)}
          ${c.nome ? `<div class="ck-st">${acoes(c)}</div>` : ''}
        </div>
      </div></div>`).join('')}
    </div>
    <div class="info">${ic('info')}<span>Estas são orientações gerais por idade. O médico pode indicar outros exames ou outra frequência conforme o histórico de saúde e da família. Exames feitos fora da clínica podem ser informados em "Já fiz".</span></div>
  </main>${nav('')}`;
}
// informar exame feito fora da clínica (mês e ano)
function jaFizSheet(pid, nome) {
  const item = CHECKUP.find((c) => c.nome === nome);
  const atual = S.ckFeito?.[pid]?.[nome];
  const d = atual ? parse(atual) : today();
  const anoAtual = today().getFullYear();
  sheet(`<h2>Quando fez ${esc(nomeMin(item))}?</h2>
    <p class="muted">Informe o mês e o ano aproximados${pid === 'titular' ? '' : ` de ${esc(pessoaCheckup(pid).nome.split(' ')[0])}`}. Assim o app calcula quando fazer de novo.</p>
    <div class="ck-data">
      <div><label class="label" for="ck-mes">Mês</label>
        <div class="field"><select id="ck-mes">${MES_LONGO.map((m, i) => `<option value="${i}" ${i === d.getMonth() ? 'selected' : ''}>${m}</option>`).join('')}</select>${ic('chevD')}</div></div>
      <div><label class="label" for="ck-ano">Ano</label>
        <div class="field"><select id="ck-ano">${Array.from({ length: 11 }, (_, i) => anoAtual - i).map((a) => `<option ${a === d.getFullYear() ? 'selected' : ''}>${a}</option>`).join('')}</select>${ic('chevD')}</div></div>
    </div>
    <p class="small muted ck-data-aviso" id="ck-data-aviso"></p>
    <button class="btn block" data-act="ck-ja-fiz-ok" data-id="${pid}" data-n="${esc(nome)}">${ic('check')} Salvar</button>
    ${atual ? `<button class="btn block outline-red" style="margin-top:6px" data-act="ck-ja-fiz-del" data-id="${pid}" data-n="${esc(nome)}">${ic('trash')} Remover data informada</button>` : ''}
    <button class="btn block ghost" style="margin-top:4px" data-act="fechar">Cancelar</button>`);
}

/* --- Agendar --- */
let D = null; // rascunho de agendamento
let stepPrev = 0;
const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const CORES_MED = ['#0f766e', '#1f8f41', '#3f7d20', '#136f63', '#2d6a9f', '#7b5ea7'];
const minutos = (h) => { const [a, b] = h.split('h').map(Number); return a * 60 + b; };
const iniciais = (n) => n.replace(/^Dra?\.\s*/, '').split(' ').filter(Boolean).map((p) => p[0]).slice(0, 2).join('');
// exames (ou especialidades sem lista) usam a "equipe" da clínica
const medicosDe = (tipo, nome) => (tipo === 'consulta' && CONFIG.medicos[nome]) || [{ id: 'eq', nome: null, dias: [1, 2, 3, 4, 5, 6] }];
const medById = (id) => medicosDe(D.tipo, D.nome).find((m) => m.id === id);
const medsAtivos = () => (D.modo === 'especifico' && D.medico ? medicosDe(D.tipo, D.nome).filter((m) => m.id === D.medico) : medicosDe(D.tipo, D.nome));
const modoOk = () => D.tipo === 'exame' || D.modo === 'rapido' || (D.modo === 'especifico' && !!D.medico);

function newDraft(params) {
  const re = params.get('reagendar');
  const base = re && S.appts.find((a) => a.id === re);
  const t = today(); t.setDate(t.getDate() + 3); // perto do fim do mês, já abre no mês seguinte
  const tipo = base?.tipo || params.get('tipo') || 'consulta';
  const nome = base?.nome || params.get('nome') || '';
  const medBase = base?.medico && (CONFIG.medicos[nome] || []).find((m) => m.nome === base.medico);
  D = {
    tipo, nome,
    unidade: base?.unidade || CONFIG.unidades[0],
    date: null, time: null, med: null, q: '',
    modo: tipo === 'exame' ? 'rapido' : (medBase ? 'especifico' : null),
    medico: medBase?.id || null,
    verCal: false,
    // para quem é o atendimento: 'titular' (dona da conta) ou o id de um dependente
    paciente: base ? (base.pacienteId || 'titular') : (S.dependentes.some((d) => d.id === params.get('paciente')) ? params.get('paciente') : 'titular'),
    reagendar: base?.id || null,
    vy: t.getFullYear(), vm: t.getMonth(),
  };
}
/* disponibilidade simulada (estável por dia e por médico) */
function slotsMed(dateStr, med) {
  const dt = parse(dateStr);
  if (dt < today() || !med.dias.includes(dt.getDay())) return [];
  let h = 0; for (const c of dateStr + D.nome + med.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const ocupados = new Set(S.appts.filter((a) => a.status === 'agendado' && a.date === dateStr && a.id !== D.reagendar
    && (!med.nome || !a.medico || a.medico === med.nome)).map((a) => a.time));
  const agora = dateStr === iso(today()) ? new Date().getHours() * 60 + new Date().getMinutes() + 60 : -1;
  return CONFIG.horarios.filter((x, i) => ((h >> (i + 2)) & 1) === 0 || i % 5 === 0)
    .filter((x) => !ocupados.has(x) && minutos(x) > agora);
}
function slotsDia(dateStr, meds = medsAtivos()) {
  const map = new Map();
  meds.forEach((m) => slotsMed(dateStr, m).forEach((t) => { if (!map.has(t)) map.set(t, m); }));
  return [...map.entries()].sort((a, b) => minutos(a[0]) - minutos(b[0])).map(([time, med]) => ({ time, med }));
}
function proximos(meds, n, porDia = 2) {
  const out = [];
  for (let i = 0; i < 60 && out.length < n; i++) {
    const s = addDays(i);
    slotsDia(s, meds).slice(0, porDia).forEach((x) => { if (out.length < n) out.push({ date: s, ...x }); });
  }
  return out;
}
function calHTML() {
  const t = today();
  const first = new Date(D.vy, D.vm, 1);
  const days = new Date(D.vy, D.vm + 1, 0).getDate();
  const isCur = D.vy === t.getFullYear() && D.vm === t.getMonth();
  const max = new Date(t); max.setDate(max.getDate() + 90);
  const meds = medsAtivos();
  let cells = SEMANA.map((w) => `<div class="wd">${w}</div>`).join('');
  for (let i = 0; i < first.getDay(); i++) cells += '<div></div>';
  for (let d = 1; d <= days; d++) {
    const dt = new Date(D.vy, D.vm, d); const s = iso(dt);
    const dis = dt < t || dt > max || dt.getDay() === 0 || !meds.some((m) => m.dias.includes(dt.getDay()));
    cells += `<button data-act="dia" data-d="${s}" ${dis ? 'disabled' : ''}
      class="${s === D.date ? 'on' : ''} ${s === iso(t) ? 'today' : ''}">${d}</button>`;
  }
  return `<div class="cal">
    <div class="cal-head">
      <button data-act="mes" data-n="-1" ${isCur ? 'disabled' : ''} aria-label="Mês anterior">${ic('chevL')}</button>
      <span>${MES_LONGO[D.vm]} de ${D.vy}</span>
      <button data-act="mes" data-n="1" aria-label="Próximo mês">${ic('chevR')}</button>
    </div>
    <div class="cal-grid">${cells}</div></div>`;
}
function suggestHTML() {
  const lista = Object.keys(D.tipo === 'consulta' ? CONFIG.consultas : CONFIG.exames);
  const q = D.q.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const f = lista.filter((n) => n.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').includes(q));
  return f.length ? f.map((n) => `<button class="chip ${n === D.nome ? 'on' : ''}" data-act="esp" data-n="${esc(n)}">${esc(n)}</button>`).join('')
    : '<span class="muted">Nenhum resultado. Fale com a equipe para outras opções.</span>';
}
/* Para quem é o atendimento: titular ou dependentes do Cartão Consulta */
function pacienteInfo(id) {
  const i = S.dependentes.findIndex((d) => d.id === id);
  if (i < 0) return { id: 'titular', nome: `${S.user.nome} ${S.user.sobrenome}`, sub: 'Você', cor: 'var(--grad)' };
  const d = S.dependentes[i];
  return { id: d.id, nome: d.nome, sub: `${d.parentesco} · ${idadeTxt(d.nasc)}`, cor: corMembro(i + 1) };
}
function quemHTML() {
  const pessoas = [pacienteInfo('titular'), ...S.dependentes.map((d) => pacienteInfo(d.id))];
  return `<div class="label" style="margin-top:0">Para quem é o atendimento?</div>
    <div class="quem-row">
      ${pessoas.map((p) => `<button class="quem ${D.paciente === p.id ? 'on' : ''}" data-act="quem" data-id="${p.id}" aria-pressed="${D.paciente === p.id}">
        <span class="quem-av" style="background:${p.cor}">${esc(iniciais(p.nome))}<i>${ic('check')}</i></span>
        <b>${esc(p.id === 'titular' ? `${S.user.nome} (você)` : p.nome.split(' ')[0])}</b>
        <small>${esc(p.id === 'titular' ? 'Titular da conta' : p.sub)}</small>
      </button>`).join('')}
      <a class="quem quem-add" href="#/dependentes"><span class="quem-av">${ic('plus')}</span><b>Adicionar</b><small>Dependente</small></a>
    </div>`;
}
function modoHTML() {
  const todos = medicosDe(D.tipo, D.nome);
  const rap = proximos(todos, 1)[0];
  return `<div class="label" id="modo">Como prefere ser atendido?</div>
    <div class="modo-grid">
      <button class="modo ${D.modo === 'rapido' ? 'on' : ''}" data-act="modo" data-m="rapido">
        <span class="modo-ico m-rap">${ic('zap')}</span>
        <b>Mais rápido</b><small>Primeiro horário livre, com qualquer médico</small>
        ${rap ? `<span class="modo-tag">${ic('clock')} ${quando(rap.date)}, ${rap.time}</span>` : ''}
        <span class="modo-check">${ic('check')}</span>
      </button>
      <button class="modo ${D.modo === 'especifico' ? 'on' : ''}" data-act="modo" data-m="especifico">
        <span class="modo-ico m-med">${ic('user')}</span>
        <b>Médico específico</b><small>Escolha o profissional de sua preferência</small>
        <span class="modo-tag">${ic('users')} ${todos.length} ${todos.length === 1 ? 'médico' : 'médicos'}</span>
        <span class="modo-check">${ic('check')}</span>
      </button>
    </div>`;
}
function rapidoHTML() {
  const lista = proximos(medicosDe(D.tipo, D.nome), 4);
  return `<div class="label" id="alvo">${ic('zap', 'style="width:16px;height:16px;color:#e9b021;vertical-align:-3px"')} Primeiros horários disponíveis</div>
    ${lista.length ? `<div class="quick-list stagger fresh">${lista.map((s) => {
    const dt = parse(s.date); const on = !D.verCal && D.date === s.date && D.time === s.time;
    return `<button class="quick ${on ? 'on' : ''}" data-act="quick" data-d="${s.date}" data-h="${s.time}" data-m="${s.med.id}">
        <span class="q-date"><small>${SEMANA[dt.getDay()]}</small><b>${dt.getDate()}</b><small>${MES[dt.getMonth()]}</small></span>
        <span class="grow"><b>${quando(s.date)} às ${s.time}</b><span class="muted q-doc">${ic('user')} ${esc(s.med.nome)}</span></span>
        <span class="radio"></span></button>`;
  }).join('')}</div>` : '<p class="muted">Sem horários nos próximos dias. Fale com a equipe.</p>'}
    <button class="btn block ghost" data-act="vercal">${ic('cal')} ${D.verCal ? 'Ocultar calendário' : 'Ver outras datas'}</button>`;
}
function medicosHTML() {
  return `<div class="label" id="alvo">Escolha o médico</div>
    <div class="stagger fresh">${medicosDe(D.tipo, D.nome).map((m, i) => {
    const p = proximos([m], 1)[0];
    return `<button class="doc ${D.medico === m.id ? 'on' : ''}" data-act="medico" data-id="${m.id}">
        <span class="doc-av" style="background:${CORES_MED[i % CORES_MED.length]}">${iniciais(m.nome)}</span>
        <span class="grow">
          <b>${esc(m.nome)}</b>
          <span class="doc-sub">${esc(D.nome)} · <span class="stars">★ ${fmtNum(m.nota)}</span></span>
          <span class="doc-dias">${SEMANA.map((w, d) => `<i class="${m.dias.includes(d) ? 'on' : ''}">${w[0]}</i>`).join('')}</span>
          ${p ? `<span class="doc-next">${ic('clock')} Próximo: ${quando(p.date).toLowerCase()} às ${p.time}</span>` : ''}
        </span>
        <span class="radio"></span></button>`;
  }).join('')}</div>`;
}
function scrAgendar(params) {
  if (params.toString()) { newDraft(params); history.replaceState(null, '', '#/agendar'); } else if (!D) newDraft(params);
  const ok = D.nome && D.date && D.time;
  const passo = !D.nome ? 0 : !modoOk() ? 1 : !(D.date && D.time) ? 2 : 3;
  const from = stepPrev; stepPrev = passo;
  const consulta = D.tipo === 'consulta';
  const mostrarCal = D.nome && (!consulta || (D.modo === 'especifico' && D.medico) || (D.modo === 'rapido' && D.verCal));
  const slots = mostrarCal && D.date ? slotsDia(D.date) : [];
  const med = D.med && medById(D.med);
  return `${header(D.reagendar ? 'Reagendar' : 'Agendamento', D.reagendar ? '#/agendamentos' : '#/inicio')}
  <main>
    <div class="steps">
      <div class="steps-bar"><div style="--from:${Math.min(from, 2) * 50}%;--to:${Math.min(passo, 2) * 50}%"></div></div>
      ${['Especialidade', 'Atendimento', 'Horário'].map((s, i) => `<div class="step ${passo > i ? 'done' : passo === i ? 'cur' : ''}">
        <span>${passo > i ? ic('check') : i + 1}</span><small>${s}</small></div>`).join('')}
    </div>
    ${D.reagendar ? `<div class="info">${ic('refresh')}<span>Escolha a nova data e horário para <b>${esc(D.nome)}</b>${D.paciente !== 'titular' ? ` de <b>${esc(pacienteInfo(D.paciente).nome)}</b>` : ''}.</span></div>` : `
    ${quemHTML()}
    <div class="seg" style="margin-top:16px">
      <button class="${consulta ? 'on' : ''}" data-act="tipo" data-t="consulta">Consulta</button>
      <button class="${!consulta ? 'on' : ''}" data-act="tipo" data-t="exame">Exame</button>
    </div>
    <label class="label" for="q">Especialidade ou exame</label>
    <div class="field">${ic('search')}<input id="q" type="search" placeholder="Digite a especialidade ou exame" value="${esc(D.q)}" autocomplete="off"></div>
    <div class="suggest" id="sug">${suggestHTML()}</div>`}

    <label class="label" for="un">Unidade</label>
    <div class="field">${ic('pin')}<select id="un">${CONFIG.unidades.map((u) => `<option ${u === D.unidade ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>${ic('chevD')}</div>

    ${D.nome && consulta ? modoHTML() : ''}
    ${D.nome && consulta && D.modo === 'rapido' ? rapidoHTML() : ''}
    ${D.nome && consulta && D.modo === 'especifico' ? medicosHTML() : ''}

    ${mostrarCal ? `${calHTML()}
      ${D.date ? `<div class="label">Horários disponíveis · ${fmtDia(D.date)}${D.modo === 'especifico' && D.medico ? ` · ${esc(medById(D.medico).nome)}` : ''}</div>
        ${slots.length ? `<div class="slots">${slots.map((s) => `<button class="slot ${s.time === D.time ? 'on' : ''}" data-act="hora" data-h="${s.time}" data-m="${s.med.id}">${s.time}${consulta && D.modo === 'rapido' ? `<small>${esc(s.med.nome.replace(/^Dra?\.\s*/, '').split(' ')[0])}</small>` : ''}</button>`).join('')}</div>`
        : '<p class="muted">Sem horários livres neste dia. Escolha outra data.</p>'}` : '<p class="muted" style="margin-top:12px">Selecione um dia no calendário para ver os horários.</p>'}` : ''}
    ${!D.nome ? '<p class="muted" style="margin-top:14px">Escolha a especialidade ou exame para continuar.</p>' : ''}

    ${ok ? `<div class="resumo">${ic('calCheck')}<span><b>${fmtDia(D.date)} às ${D.time}</b>${med?.nome ? ` com ${esc(med.nome)}` : ''}${D.paciente !== 'titular' ? ` · para <b>${esc(pacienteInfo(D.paciente).nome.split(' ')[0])}</b>` : ''}</span></div>` : ''}
    <button class="btn block" data-act="confirmar" ${ok ? '' : 'disabled'}>${D.reagendar ? 'Confirmar nova data' : 'Confirmar agendamento'}</button>
  </main>${nav('agendar')}`;
}
function confirmarSheet() {
  const valor = (D.tipo === 'consulta' ? CONFIG.consultas : CONFIG.exames)[D.nome] || 0;
  const med = D.med && medById(D.med);
  sheet(`<h2>${D.reagendar ? 'Confirmar reagendamento' : 'Confirmar agendamento'}</h2>
    <div class="kv"><span>Paciente</span><span>${esc(pacienteInfo(D.paciente).nome)}${D.paciente === 'titular' ? ' (você)' : ''}</span></div>
    <div class="kv"><span>${D.tipo === 'consulta' ? 'Especialidade' : 'Exame'}</span><span>${esc(D.nome)}</span></div>
    ${med?.nome ? `<div class="kv"><span>Médico</span><span>${esc(med.nome)}</span></div>` : ''}
    <div class="kv"><span>Data</span><span>${fmtLongo(D.date)}</span></div>
    <div class="kv"><span>Horário</span><span>${D.time}</span></div>
    <div class="kv"><span>Unidade</span><span>${esc(D.unidade)}</span></div>
    ${D.reagendar ? '' : `<div class="kv"><span>Valor</span><span>${money(valor)}</span></div>`}
    ${ciAvisoHTML({ time: D.time })}
    <button class="btn block" data-act="salvar-agend">Confirmar</button>
    <button class="btn block ghost" style="margin-top:4px" data-act="fechar">Voltar</button>`);
}
function salvarAgendamento() {
  const medico = (D.med && medById(D.med)?.nome) || null;
  if (D.reagendar) {
    const a = S.appts.find((x) => x.id === D.reagendar);
    Object.assign(a, { date: D.date, time: D.time, unidade: D.unidade, medico });
    save();
    successSheet('Agendamento remarcado!', `${esc(a.nome)} · ${fmtDiaHora(a)}${medico ? `<br>${esc(medico)}` : ''}`, 'Ver meus agendamentos', '#/agendamentos',
      `${ciAvisoHTML(a)}<button class="btn block" data-act="ir" data-to="#/agendamentos">Ver meus agendamentos</button>`);
    D = null; return;
  }
  const valor = (D.tipo === 'consulta' ? CONFIG.consultas : CONFIG.exames)[D.nome] || 0;
  const id = 'a' + Date.now();
  const pac = pacienteInfo(D.paciente);
  const novo = { id, tipo: D.tipo, nome: D.nome, medico, date: D.date, time: D.time, unidade: D.unidade, status: 'agendado', pago: false, valor,
    pacienteId: pac.id === 'titular' ? null : pac.id, paciente: pac.id === 'titular' ? null : pac.nome };
  S.appts.push(novo);
  save(); D = null; stepPrev = 0;
  const detalhe = '#/agendamento/' + id;
  successSheet('Agendamento confirmado!', `${novo.paciente ? `Para <b>${esc(novo.paciente)}</b><br>` : ''}${esc(novo.nome)} · ${fmtDiaHora(novo)}${medico ? `<br>${esc(medico)}` : ''}<br>${esc(novo.unidade)}`, '', detalhe,
    `${ciAvisoHTML(novo)}<div class="pay-now">
      <div class="pay-now-txt"><span class="tag bad">Pagamento pendente</span><b>${money(valor)}</b></div>
      <p class="muted">Pague agora pelo app e chegue com tudo resolvido.</p>
      <button class="btn block" data-act="pagar-pos" data-id="${id}">${ic('card')} Pagar agora · ${money(valor)}</button>
      <button class="btn block ghost" data-act="ir" data-to="${detalhe}">Pagar depois</button>
    </div>`);
}

/* --- Check-in no dia: "Cheguei na clínica" → senha + sala --- */
const ehHoje = (a) => a.status === 'agendado' && a.date === iso(today());
const agoraMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
// 'cedo' (ainda não abriu), 'ok' (pode fazer), 'feito' ou null (não é hoje)
function estadoCheckin(a) {
  if (!ehHoje(a)) return null;
  if (a.checkin) return 'feito';
  return agoraMin() < minutos(a.time) - CONFIG.checkin.abreMinAntes ? 'cedo' : 'ok';
}
// aviso de que o check-in é feito pelo próprio app (no agendamento e nos detalhes)
function ciAvisoHTML(a) {
  const h = CONFIG.checkin.abreMinAntes / 60;
  const antes = h >= 1 ? `${fmtNum(h, h % 1 ? 1 : 0)} ${h === 1 ? 'hora' : 'horas'}` : `${CONFIG.checkin.abreMinAntes} minutos`;
  const abre = a ? ` (a partir das <b>${horaDe(Math.max(0, minutos(a.time) - CONFIG.checkin.abreMinAntes))}</b>)` : ` (abre ${antes} antes do horário)`;
  return `<div class="ci-aviso">
    <span class="ci-aviso-ico">${ic('arrive')}</span>
    <span class="grow"><b>Check-in pelo aplicativo</b>
      <small>No dia${abre}, ao chegar na clínica toque em <b>“Cheguei na clínica”</b> e receba na hora sua senha e a sala do atendimento.</small></span>
  </div>`;
}
const horaDe = (min) => `${pad(Math.floor(min / 60))}h${pad(min % 60)}`;
function salaPara(a) {
  if (a.tipo === 'exame') {
    const n = semAcento(a.nome);
    return CONFIG.salasExame.find((s) => n.includes(s.tem));
  }
  const base = a.medico || a.nome;
  const num = ([...base].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % CONFIG.consultorios) + 1;
  return { sala: `Consultório ${num}`, andar: num <= CONFIG.consultorios / 2 ? '1º andar' : '2º andar' };
}
function fazerCheckin(a, pref) {
  const { sala, andar } = salaPara(a);
  const letra = pref ? 'P' : a.tipo === 'exame' ? 'E' : 'C';
  const senha = letra + String(10 + Math.floor(Math.random() * 90)).padStart(3, '0');
  a.checkin = { senha, sala, andar, em: Date.now(), frente: 2 + Math.floor(Math.random() * (pref ? 2 : 4)), pref: !!pref };
  save();
}
const naFrente = (c) => Math.max(0, c.frente - Math.floor((Date.now() - c.em) / (CONFIG.checkin.minPorPessoa * 60000)));
const horaCheckin = (c) => { const d = new Date(c.em); return `${pad(d.getHours())}h${pad(d.getMinutes())}`; };

function checkinSheet(a) {
  sheet(`<div class="ci-sheet-top"><span class="ci-pin">${ic('arrive')}</span>
      <h2>Chegou na clínica?</h2>
      <p class="muted">Faça o check-in para receber sua senha e a sala do atendimento${a.paciente ? ` de <b>${esc(a.paciente.split(' ')[0])}</b>` : ''}.</p></div>
    <div class="kv"><span>Atendimento</span><span>${esc(a.nome)}</span></div>
    <div class="kv"><span>Horário</span><span>Hoje às ${a.time}</span></div>
    <div class="kv"><span>Unidade</span><span>${esc(a.unidade)}</span></div>
    <button class="check ci-pref" data-act="ci-pref">
      <span class="box"></span><span class="grow">Atendimento preferencial<small>60+ anos, gestantes, lactantes, pessoas com deficiência ou com criança de colo</small></span></button>
    ${a.pago ? '' : `<div class="info ci-aviso">${ic('card')}<span>O pagamento (${money(a.valor)}) ainda está pendente. Você pode pagar agora pelo app ou na recepção.</span></div>`}
    <button class="btn block" data-act="checkin-ok" data-id="${a.id}">${ic('checkC')} Confirmar chegada</button>
    ${a.pago ? '' : `<button class="btn block light" style="margin-top:6px" data-act="pagar" data-id="${a.id}">${ic('card')} Pagar agora</button>`}
    <button class="btn block ghost" style="margin-top:4px" data-act="fechar">Ainda não cheguei</button>`);
}

// senha impressa ("ticket") com fila ao vivo
function senhaHTML(a, compacto = false) {
  const c = a.checkin; const f = naFrente(c);
  const status = f === 0
    ? `<span class="ci-status vez"><i></i>Você é o próximo! Fique de olho no painel</span>`
    : `<span class="ci-status"><i></i>${f} ${f === 1 ? 'pessoa' : 'pessoas'} na sua frente · cerca de ${f * CONFIG.checkin.minPorPessoa} min</span>`;
  if (compacto) {
    return `<a class="ci-mini" href="#/agendamento/${a.id}">
      <span class="ci-mini-senha"><small>Senha</small><b>${c.senha}</b></span>
      <span class="grow"><b>${esc(c.sala)}</b><small>${esc(c.andar)} · ${f === 0 ? 'você é o próximo' : `${f} na sua frente`}</small></span>${ic('chevR')}</a>`;
  }
  const bolinhas = Array.from({ length: c.frente + 1 }, (_, i) => `<span class="${i < c.frente - f ? 'foi' : i === c.frente ? 'eu' : ''}"></span>`).join('');
  return `<div class="ci-ticket" id="ci-ticket">
    <div class="ci-top">${hdrFx()}
      <small>${c.pref ? 'SENHA PREFERENCIAL' : 'SUA SENHA'}</small>
      <b class="ci-senha">${c.senha}</b>
      <span>${esc(a.paciente || `${S.user.nome} ${S.user.sobrenome}`)} · ${esc(a.nome)}</span>
    </div>
    <div class="ci-corte"></div>
    <div class="ci-body">
      <div class="ci-sala">
        <span class="ci-sala-ico">${ic('door')}</span>
        <span class="grow"><small>Dirija-se à</small><b>${esc(c.sala)}</b><small>${esc(c.andar)} · aguarde ser chamado(a)</small></span>
      </div>
      <div class="ci-fila" aria-hidden="true">${bolinhas}</div>
      ${status}
      <div class="ci-info"><span>${ic('clock')} Chegada ${horaCheckin(c)}</span><span>${ic('cal')} Horário ${a.time}</span></div>
    </div>
  </div>`;
}
// atualiza a fila na tela sem redesenhar tudo
let filaTimer;
function vigiarFila() {
  clearInterval(filaTimer);
  if (!document.querySelector('.ci-ticket, .ci-mini')) return;
  filaTimer = setInterval(() => {
    if (document.hidden || document.querySelector('.overlay')) return;
    const y = window.scrollY; render(); window.scrollTo(0, y);
  }, 30000);
}

/* --- Meus agendamentos --- */
let abaAg = 'proximos';
function apptCard(a, showActions = true) {
  const passado = a.status !== 'agendado' || a.date < iso(today());
  const st = a.status === 'cancelado' ? '<span class="meta" style="color:var(--red)">' + ic('xC') + ' Cancelado</span>'
    : passado ? `<span class="meta" style="color:var(--g700)">${ic('checkC')} Concluído</span>`
      : (!a.pago ? '<span class="tag bad">Pagamento pendente</span>' : '');
  return `<div class="card">
    <button class="row" style="width:100%;text-align:left" data-act="detalhe" data-id="${a.id}">
      <div class="ico-badge">${ic(iconFor(a.nome))}</div>
      <div class="grow">
        <div class="title">${esc(a.nome)} ${passado ? '' : `<span class="chip-when sm">${quando(a.date)}</span>`}</div>
        ${st}
        ${a.paciente ? `<span class="para-chip">${ic('users')} Para ${esc(a.paciente.split(' ')[0])}</span>` : ''}
        ${a.medico ? `<div class="meta">${ic('user')} ${esc(a.medico)}</div>` : ''}
        <div class="meta">${ic('cal')} ${fmtDiaHora(a)}</div>
        <div class="meta">${ic('pin')} ${esc(a.unidade)}</div>
        ${!passado && !ehHoje(a) ? `<span class="ci-chip">${ic('arrive')} Check-in pelo app no dia</span>` : ''}
      </div>${ic('chevR')}
    </button>
    ${showActions && estadoCheckin(a) === 'ok' ? `<button class="btn block ci-btn" data-act="checkin" data-id="${a.id}">${ic('arrive')} Cheguei na clínica</button>` : ''}
    ${showActions && estadoCheckin(a) === 'feito' ? senhaHTML(a, true) : ''}
    ${showActions ? `<div class="actions">
      <button class="btn light" data-act="detalhe" data-id="${a.id}">Ver detalhes</button>
      <button class="btn light" data-act="reagendar" data-id="${a.id}">${passado ? 'Agendar de novo' : 'Reagendar'}</button>
      ${passado ? '' : `<button class="btn outline-red" data-act="cancelar" data-id="${a.id}">Cancelar</button>`}
    </div>` : ''}
  </div>`;
}
function scrAgendamentos() {
  const list = abaAg === 'proximos' ? upcoming() : past();
  return `${header('Meus agendamentos')}
  <main>
    <div class="seg">
      <button class="${abaAg === 'proximos' ? 'on' : ''}" data-act="aba" data-a="proximos">Próximos</button>
      <button class="${abaAg === 'anteriores' ? 'on' : ''}" data-act="aba" data-a="anteriores">Anteriores</button>
    </div>
    <div style="margin-top:14px" class="stagger">
    ${list.length ? list.map((a) => apptCard(a)).join('') : `<div class="empty">${ic('calList')}<p>${abaAg === 'proximos' ? 'Você não tem agendamentos futuros.' : 'Nenhum atendimento anterior.'}</p>
      ${abaAg === 'proximos' ? '<a class="btn" href="#/agendar?novo">Agendar agora</a>' : ''}</div>`}
    </div>
  </main>${nav('agendamentos')}`;
}
function scrDetalhe(id) {
  const a = S.appts.find((x) => x.id === id);
  if (!a) return scrAgendamentos();
  const futuro = a.status === 'agendado' && a.date >= iso(today());
  const prep = a.tipo === 'exame' && PREPAROS.find((p) => a.nome.toLowerCase().includes(p.nome.toLowerCase().slice(0, 8)));
  const ci = estadoCheckin(a);
  const ciHTML = ci === 'feito' ? senhaHTML(a)
    : ci === 'ok' ? `<div class="ci-box">
        <div class="row"><span class="ci-cta-ico">${ic('arrive')}</span>
          <div class="grow"><b>É hoje! Já chegou na clínica?</b><div class="small muted">Faça o check-in pelo app para receber sua senha e saber a sala.</div></div></div>
        <button class="btn block" data-act="checkin" data-id="${a.id}">${ic('arrive')} Cheguei na clínica</button></div>`
      : ci === 'cedo' ? `<div class="info">${ic('clock')}<span>O check-in pelo app abre às <b>${horaDe(Math.max(0, minutos(a.time) - CONFIG.checkin.abreMinAntes))}</b>. Quando chegar à clínica, toque em "Cheguei na clínica" para receber sua senha.</span></div>`
        : futuro ? ciAvisoHTML(a) : '';
  return `${header('Detalhes', '#/agendamentos')}
  <main>
    ${ciHTML}
    <div class="card hero-card"><div class="row">
      <div class="ico-badge ${futuro ? 'beat' : ''}">${ic(iconFor(a.nome))}</div>
      <div class="grow"><div class="small">${a.tipo === 'consulta' ? 'Consulta' : 'Exame'}</div><div class="big">${esc(a.nome)}</div></div>
      ${futuro ? `<div class="countdown">${diasAte(a.date) === 0 ? '<b style="font-size:16px">Hoje</b>' : `<small>faltam</small><b>${diasAte(a.date)}</b><small>${diasAte(a.date) === 1 ? 'dia' : 'dias'}</small>`}</div>` : ''}
    </div></div>
    <div class="card">
      <div class="kv"><span>Paciente</span><span>${esc(a.paciente || `${S.user.nome} ${S.user.sobrenome}`)}${a.paciente ? '' : ' (você)'}</span></div>
      <div class="kv"><span>Data</span><span>${fmtLongo(a.date)}</span></div>
      <div class="kv"><span>Horário</span><span>${a.time}</span></div>
      <div class="kv"><span>Unidade</span><span>${esc(a.unidade)}</span></div>
      ${a.medico ? `<div class="kv"><span>Médico</span><span>${esc(a.medico)}</span></div>` : ''}
      <div class="kv"><span>Situação</span><span>${a.status === 'cancelado' ? '<span class="tag bad">Cancelado</span>' : futuro ? (ci === 'feito' ? `<span class="tag ok">Na clínica · senha ${a.checkin.senha}</span>` : '<span class="tag ok">Agendado</span>') : '<span class="tag gray">Concluído</span>'}</span></div>
      <div class="kv" style="border:0"><span>Pagamento</span><span>${a.pago ? '<span class="tag ok">Pago</span>' : `<span class="tag bad">Pendente · ${money(a.valor)}</span>`}</span></div>
      ${futuro && !a.pago ? `<button class="btn block" data-act="pagar" data-id="${a.id}">Pagar agora ${ic('chevR')}</button>` : ''}
    </div>
    ${prep && futuro ? `<a class="list-btn" href="#/preparo?abrir=${prep.id}">${ic('doc')}<span class="grow">Ver preparo do exame</span>${ic('chevR')}</a>` : ''}
    ${ci === 'feito' ? '' : `<div class="info">${ic('info')}<span>Chegue com 15 minutos de antecedência e leve um documento com foto${a.tipo === 'exame' ? ' e o pedido médico' : ''}.</span></div>`}
    ${futuro && ci !== 'feito' ? `<div class="actions" style="margin-top:16px">
      <button class="btn light" data-act="reagendar" data-id="${a.id}">${ic('refresh')} Reagendar</button>
      <button class="btn outline-red" data-act="cancelar" data-id="${a.id}">${ic('x')} Cancelar</button></div>` : ''}
  </main>${nav('agendamentos')}`;
}

/* --- Preparo de exames --- */
let abertoPrep = 'usg';
let justOpened = null;
const prevPct = {};
function scrPreparo(params) {
  if (params.get('abrir')) { abertoPrep = params.get('abrir'); history.replaceState(null, '', '#/preparo'); }
  return `${header('Preparo de exames')}
  <main>
    <div class="card green"><div class="row">${ic('doc', 'style="width:28px;height:28px;color:var(--g800)"')}
      <div class="grow">Confira as orientações antes do atendimento.</div></div></div>
    ${PREPAROS.map((p) => {
    const st = S.prep[p.id] || [];
    const feitos = st.filter(Boolean).length;
    const open = abertoPrep === p.id;
    const pct = (feitos / p.itens.length) * 100;
    const pronto = feitos === p.itens.length;
    const anim = justOpened === p.id ? 'opening' : '';
    return `<div class="acc ${open ? 'open' : ''}">
        <button class="acc-h" data-act="acc" data-id="${p.id}" aria-expanded="${open}">
          <div class="ring" style="--p:${pct}"><div class="ico-badge">${ic(p.icon)}</div></div>
          <span class="grow">${p.nome}<div class="muted" style="font-weight:600">${pronto ? '<span class="tag ok">Tudo pronto ✓</span>' : `${feitos}/${p.itens.length} concluídos`}</div></span>
          <span class="chev">${ic('chevD')}</span>
        </button>
        ${open ? `<div class="acc-b ${anim}">
          <div class="progress"><div style="--from:${anim ? 0 : (prevPct[p.id] ?? 0)}%;--to:${pct}%"></div></div>
          ${p.itens.map((t, i) => `<button class="check ${st[i] ? 'done' : ''}" data-act="chk" data-id="${p.id}" data-i="${i}">
            <span class="box">${st[i] ? ic('check') : ''}</span>${t}</button>`).join('')}
          <button class="btn block" data-act="prep-full" data-id="${p.id}">Ver preparo completo ${ic('chevR')}</button>
        </div>` : ''}
      </div>`;
  }).join('')}${(() => { PREPAROS.forEach((p) => { prevPct[p.id] = ((S.prep[p.id] || []).filter(Boolean).length / p.itens.length) * 100; }); justOpened = null; return ''; })()}
    <div class="info">${ic('info')}<span>Estas são orientações gerais. Siga sempre as instruções do seu pedido médico e, em caso de dúvida, fale com a equipe.</span></div>
  </main>${nav('')}`;
}

/* --- Resultados --- */
let qRes = '';
function resultsList() {
  const q = qRes.trim().toLowerCase();
  const list = S.results.filter((r) => r.nome.toLowerCase().includes(q));
  if (!list.length) return `<div class="empty">${ic('search')}<p>Nenhum exame encontrado.</p></div>`;
  return list.map((r) => {
    const disp = r.status === 'disponivel';
    return `<div class="card">
      <div class="row">
        <div class="ico-badge">${ic(iconFor(r.nome))}</div>
        <div class="grow"><div class="title">${esc(r.nome)}</div><div class="muted">Coleta: ${fmtDia(r.coleta)} ${parse(r.coleta).getFullYear()}</div></div>
        <span class="tag ${disp ? 'ok' : 'warn'}">${disp ? 'Disponível' : 'Em análise'}</span>
      </div>
      <div class="actions">
        <button class="pill-btn" data-act="res-ver" data-id="${r.id}" ${disp ? '' : 'disabled'}>${ic('eye')} Visualizar</button>
        <button class="pill-btn" data-act="res-pdf" data-id="${r.id}" ${disp ? '' : 'disabled'}>${ic('down')} Baixar PDF</button>
        <button class="pill-btn" data-act="res-share" data-id="${r.id}" ${disp ? '' : 'disabled'}>${ic('share')} Compartilhar</button>
      </div>
    </div>`;
  }).join('');
}
let resLoaded = false;
function scrResultados() {
  const skel = Array.from({ length: 3 }, () => `<div class="card skel"><div class="row"><span class="sk sk-ico"></span>
    <div class="grow"><span class="sk" style="width:60%"></span><span class="sk" style="width:35%;margin-top:8px"></span></div></div>
    <div class="row" style="margin-top:14px;gap:8px"><span class="sk sk-btn"></span><span class="sk sk-btn"></span><span class="sk sk-btn"></span></div></div>`).join('');
  if (!resLoaded) setTimeout(() => { resLoaded = true; const l = document.getElementById('reslist'); if (l) { l.innerHTML = resultsList(); l.classList.add('stagger', 'fresh'); } }, 750);
  return `${header('Resultados')}
  <main>
    <div class="field">${ic('search')}<input id="qres" type="search" placeholder="Buscar exame" value="${esc(qRes)}" autocomplete="off"></div>
    <div id="reslist" class="stagger" style="margin-top:14px">${resLoaded ? resultsList() : skel}</div>
    <div class="info">${ic('info')}<span>Resultados liberados conforme prazo informado pela clínica.</span></div>
  </main>${nav('resultados')}`;
}
function resultadoDoc(r) {
  return `<h2>${esc(r.nome)}</h2>
    <div class="kv"><span>Paciente</span><span>${esc(S.user.nome + ' ' + S.user.sobrenome)}</span></div>
    <div class="kv"><span>Coleta</span><span>${fmtLongo(r.coleta)}</span></div>
    <div class="kv"><span>Local</span><span>${esc(CONFIG.clinica)}</span></div>
    <div class="info">${ic('info')}<span>Visualização de demonstração. Quando o sistema da clínica for integrado, o laudo oficial aparecerá aqui.</span></div>`;
}

/* --- Financeiro --- */
function scrFinanceiro() {
  const pend = pendentes();
  const c = S.cartao;
  return `${header('Financeiro')}
  <main>
    <div class="card green">
      <div class="row">
        ${ic('card', 'style="width:40px;height:40px;color:var(--g800)"')}
        <div class="grow"><div class="title">${CONFIG.cartaoConsulta.nome}</div>
          <div class="muted">${c.ativo ? `Ativo até ${fmtDia(c.validade)} ${parse(c.validade).getFullYear()}` : 'Acesse, pague e acompanhe seus agendamentos.'}</div></div>
        ${c.ativo ? '<span class="tag ok">Ativo</span>' : ''}
      </div>
      <button class="btn block" data-act="pagar-cartao">${c.ativo ? 'Renovar cartão consulta' : 'Pagar cartão consulta'} ${ic('chevR')}</button>
      <a class="btn block light" href="#/dependentes" style="margin-top:8px">${ic('users')} Dependentes no plano (${S.dependentes.length})</a>
    </div>

    <div class="total-card">
      <div><div class="small">Total pendente</div><div class="total" data-count="${pend.reduce((s, a) => s + a.valor, 0)}">${money(pend.reduce((s, a) => s + a.valor, 0))}</div></div>
      <div style="text-align:right"><div class="small">Pago este ano</div><b>${money(S.pagamentos.filter((p) => p.data.slice(0, 4) === iso(today()).slice(0, 4)).reduce((s, p) => s + p.valor, 0))}</b></div>
    </div>

    <div class="sec-title">Agendamentos com pagamento pendente ${pend.length ? `<span class="dot-badge pulse">${pend.length}</span>` : ''}</div>
    <div class="stagger">
    ${pend.length ? pend.map((a) => `<div class="card">
      <div class="row">
        <div class="ico-badge">${ic(a.tipo === 'exame' ? 'flask' : 'cal')}</div>
        <div class="grow">
          <div class="title">${a.tipo === 'exame' ? 'Exame' : 'Consulta'} – ${esc(a.nome)}</div>
          <div class="meta">${ic('cal')} ${fmtDiaHora(a)}</div>
          <div class="meta">${ic('pin')} ${esc(a.unidade)}</div>
          <div style="margin-top:6px;display:flex;gap:8px;align-items:center"><span class="tag bad">Pagamento pendente</span><b>${money(a.valor)}</b></div>
        </div>
      </div>
      <button class="btn block" style="margin-top:12px" data-act="pagar" data-id="${a.id}">Pagar agora ${ic('chevR')}</button>
    </div>`).join('') : `<div class="card"><div class="row">${ic('checkC', 'style="color:var(--g700)"')}<span>Tudo em dia! Nenhum pagamento pendente.</span></div></div>`}
    </div>

    <button class="list-btn" data-act="historico">${ic('doc')}<span class="grow">Histórico de pagamentos</span>${ic('chevR')}</button>
    <button class="list-btn" data-act="formas">${ic('card')}<span class="grow">Formas de pagamento</span>${ic('chevR')}</button>
  </main>${nav('')}`;
}
let pagMetodo = 'Pix';
let pagDestino = null; // para onde ir depois de pagar (ex.: logo após agendar → detalhes)
function pagarSheet(alvo, replace = false) {
  const isCartao = alvo === 'cartao';
  const a = !isCartao && S.appts.find((x) => x.id === alvo);
  const desc = isCartao ? CONFIG.cartaoConsulta.nome + ' (12 meses)' : `${a.tipo === 'exame' ? 'Exame' : 'Consulta'} – ${a.nome}`;
  const valor = isCartao ? CONFIG.cartaoConsulta.valor : a.valor;
  sheet(`<h2>Pagamento</h2>
    <div class="kv"><span>Referente a</span><span>${esc(desc)}</span></div>
    <div class="kv"><span>Valor</span><span>${money(valor)}</span></div>
    <div class="label">Forma de pagamento</div>
    ${['Pix', 'Cartão de crédito', 'Cartão de débito'].map((m) => `<button class="opt ${m === pagMetodo ? 'on' : ''}" data-act="metodo" data-m="${m}" data-alvo="${alvo}">
      ${ic(m === 'Pix' ? 'pix' : 'card')}<span class="grow">${m}</span>${m === pagMetodo ? ic('checkC') : ''}</button>`).join('')}
    ${pagMetodo === 'Pix' ? `<div class="code">00020126PIX-DEMONSTRACAO-${esc(alvo).toUpperCase()}-${Math.round(valor * 100)}</div>
      <button class="btn block light" data-act="copiar-pix">Copiar código Pix</button>` : ''}
    <button class="btn block" data-act="confirmar-pag" data-alvo="${alvo}">${pagMetodo === 'Pix' ? 'Já paguei' : 'Pagar ' + money(valor)}</button>
    <p class="muted" style="text-align:center">Ambiente de demonstração: nenhuma cobrança real é feita.</p>`, replace);
}
function confirmarPagamento(alvo) {
  if (alvo === 'cartao') {
    const v = today(); v.setFullYear(v.getFullYear() + 1);
    S.cartao = { ativo: true, validade: iso(v) };
    S.pagamentos.unshift({ id: 'p' + Date.now(), desc: CONFIG.cartaoConsulta.nome, valor: CONFIG.cartaoConsulta.valor, data: iso(today()), metodo: pagMetodo });
  } else {
    const a = S.appts.find((x) => x.id === alvo);
    a.pago = true;
    S.pagamentos.unshift({ id: 'p' + Date.now(), desc: `${a.tipo === 'exame' ? 'Exame' : 'Consulta'} – ${a.nome}`, valor: a.valor, data: iso(today()), metodo: pagMetodo });
  }
  save(); render();
  const p = S.pagamentos[0];
  const destino = pagDestino || location.hash || '#/inicio'; pagDestino = null;
  successSheet('Pagamento confirmado!', `${esc(p.desc)}<br><b>${money(p.valor)}</b> via ${esc(p.metodo)}`,
    destino.startsWith('#/agendamento/') ? 'Ver meu agendamento' : 'Concluir', destino);
}

/* --- IMC --- */
const IMC_FAIXAS = [
  { max: 18.5, nome: 'Abaixo do peso', cor: '#3d9be0', cls: 'f0', frase: 'Você está abaixo do peso', dica: 'Procure orientação médica para avaliar sua alimentação e possíveis causas.' },
  { max: 25, nome: 'Peso normal', cor: '#2fb35a', cls: 'f1', frase: 'Seu peso está adequado', dica: 'Parabéns! Mantenha uma alimentação equilibrada e atividade física regular.' },
  { max: 30, nome: 'Sobrepeso', cor: '#e9b021', cls: 'f2', frase: 'Você está acima do peso', dica: 'Pequenas mudanças na alimentação e caminhadas diárias já ajudam bastante.' },
  { max: 35, nome: 'Obesidade grau I', cor: '#f08a3c', cls: 'f3', frase: 'Você está com obesidade (grau I)', dica: 'Recomendamos uma avaliação médica para um acompanhamento adequado.' },
  { max: 40, nome: 'Obesidade grau II', cor: '#e5533d', cls: 'f4', frase: 'Você está com obesidade (grau II)', dica: 'É importante buscar acompanhamento médico para cuidar da sua saúde.' },
  { max: Infinity, nome: 'Obesidade grau III', cor: '#c62f2f', cls: 'f5', frase: 'Você está com obesidade (grau III)', dica: 'Procure acompanhamento médico. Nossa equipe pode ajudar você.' },
];
const calcImc = (peso, altCm) => peso / ((altCm / 100) ** 2);
const faixaImc = (v) => IMC_FAIXAS.find((f) => v < f.max);
const fmtNum = (v, d = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
// ponteiro: IMC 15 → 40 ocupa o semicírculo
const imcFrac = (v) => Math.min(1, Math.max(0, (v - 15) / 25));
function arco(a, b, r = 80) {
  const pt = (f) => { const t = Math.PI * (1 - f); return `${(100 + r * Math.cos(t)).toFixed(2)} ${(100 - r * Math.sin(t)).toFixed(2)}`; };
  return `M ${pt(a)} A ${r} ${r} 0 0 1 ${pt(b)}`;
}
// --- resultado do IMC: bonecos, régua, peso saudável, altura e dicas por faixa ---
const IMC_BONECOS = [[0.78, 'Abaixo'], [1, 'Normal'], [1.3, 'Sobrepeso'], [1.6, 'Obesidade I'], [1.9, 'Obesidade II+']];
const imcGrupo = (f) => Math.min(4, IMC_FAIXAS.indexOf(f));     // grau II e III dividem o último boneco/dicas
function bonecoSvg(k) {
  const tw = 20 * k, tx = 30 - tw / 2, aw = 6 + (k - 1) * 3, lw = 8 + (k - 1) * 6, gap = 2 + (k - 1) * 4;
  return `<svg viewBox="0 0 60 120" aria-hidden="true"><circle cx="30" cy="13" r="9"/>
    <rect x="${tx}" y="25" width="${tw}" height="44" rx="${Math.min(tw / 2, 11)}"/>
    <rect x="${tx - aw - 1}" y="27" width="${aw}" height="36" rx="${aw / 2}"/><rect x="${tx + tw + 1}" y="27" width="${aw}" height="36" rx="${aw / 2}"/>
    <rect x="${30 - gap / 2 - lw}" y="64" width="${lw}" height="50" rx="${lw / 2}"/><rect x="${30 + gap / 2}" y="64" width="${lw}" height="50" rx="${lw / 2}"/></svg>`;
}
// altura média de adultos no Brasil (IBGE): homens ≈ 1,73 m · mulheres ≈ 1,61 m
function alturaInfo(cm, sexo) {
  const m = sexo === 'M' ? 173 : 161, d = cm - m;
  const grupo = sexo === 'M' ? 'dos homens adultos brasileiros' : 'das mulheres adultas brasileiras';
  const med = (m / 100).toFixed(2).replace('.', ',');
  if (d > 7) return { cls: 'alta', t: 'Pessoa alta', txt: `Acima da média ${grupo} (≈ ${med} m).` };
  if (d < -7) return { cls: 'baixa', t: 'Pessoa de baixa estatura', txt: `Abaixo da média ${grupo} (≈ ${med} m).` };
  return { cls: 'normal', t: 'Altura normal', txt: `Na média ${grupo} (≈ ${med} m).` };
}
// hábitos saudáveis por faixa (orientações gerais — sem dietas ou remédios)
const IMC_DICAS = [
  { t: 'Dicas para ganhar peso com saúde', med: 'Perda de peso sem motivo pode ter uma causa. Um médico ou nutricionista pode ajudar.', esp: 'Clínica Médica', itens: [
    ['prato', 'Faça de 5 a 6 refeições por dia', 'Não pule o café da manhã nem os lanches.'],
    ['folha', 'Escolha alimentos nutritivos', 'Feijão, ovos, carnes, leite, castanhas e abacate.'],
    ['maca', 'Frutas nos lanches', 'Banana, manga e abacate dão energia de forma saudável.'],
    ['drop', 'Beba água ao longo do dia', 'Evite muito líquido logo antes das refeições.'],
    ['haltere', 'Faça exercícios de força', 'Ajudam a ganhar massa muscular, não só gordura.'],
    ['moon', 'Durma de 7 a 9 horas', 'O descanso ajuda o corpo a se recuperar.']] },
  { t: 'Continue assim! Dicas para manter', itens: [
    ['folha', 'Prefira comida de verdade', 'Arroz, feijão, legumes e verduras todos os dias.'],
    ['maca', 'Frutas todos os dias', 'Pelo menos 3 porções ao longo do dia.'],
    ['drop', 'Beba água', 'Tenha sempre uma garrafinha por perto.'],
    ['caminhar', 'Movimente-se', 'Pelo menos 150 minutos de atividade física por semana.'],
    ['moon', 'Durma bem', 'De 7 a 9 horas por noite.'],
    ['steth', 'Faça check-up de rotina', 'Consultas e exames periódicos.']] },
  { t: 'Pequenas mudanças para chegar ao peso saudável', med: 'Se quiser um plano feito para você, um médico ou nutricionista pode ajudar.', esp: 'Clínica Médica', itens: [
    ['folha', 'Metade do prato com legumes', 'Legumes e verduras dão saciedade com poucas calorias.'],
    ['maca', 'Troque doces por frutas', 'Fruta no lugar de bolacha, doce e salgadinho.'],
    ['drop', 'Água no lugar de refrigerante', 'Evite também sucos de caixinha e bebidas açucaradas.'],
    ['caminhar', 'Caminhe 30 minutos por dia', 'Pode dividir em 3 caminhadas de 10 minutos.'],
    ['prato', 'Coma devagar', 'Mastigue bem, sem telas na hora de comer, e evite repetir o prato.'],
    ['moon', 'Durma de 7 a 9 horas', 'Dormir pouco aumenta a fome no dia seguinte.']] },
  { t: 'Seu plano para cuidar do peso', med: 'Recomendamos uma consulta com o Clínico Geral para criar seu plano.', esp: 'Clínica Médica', itens: [
    ['steth', 'Comece com uma consulta', 'O médico avalia sua saúde e indica o melhor caminho para você.'],
    ['folha', 'Monte um prato equilibrado', 'Metade legumes, um quarto arroz/feijão e um quarto de proteína.'],
    ['proibido', 'Corte os ultraprocessados', 'Refrigerante, embutidos, salgadinhos e congelados prontos.'],
    ['caminhar', 'Mexa-se todos os dias', 'Comece com 15 minutos de caminhada e aumente aos poucos.'],
    ['drop', 'Beba água', 'Tenha sempre uma garrafinha por perto ao longo do dia.'],
    ['proibido', 'Nada de remédio por conta própria', 'Evite dietas da moda e remédios para emagrecer sem receita.']] },
  { t: 'Sua saúde merece atenção agora', med: 'Agende uma avaliação: o médico vai indicar o tratamento adequado.', esp: 'Endocrinologia', itens: [
    ['steth', 'Agende uma consulta logo', 'Neste nível, o acompanhamento médico é o passo mais importante.'],
    ['heart', 'Confira pressão e glicemia', 'O excesso de peso aumenta o risco de pressão alta e diabetes.'],
    ['users', 'Tenha uma equipe com você', 'Médico e nutricionista juntos tornam o tratamento mais seguro.'],
    ['waves', 'Movimento leve e seguro', 'Caminhada curta ou hidroginástica, com liberação do médico.'],
    ['folha', 'Comida de verdade', 'Legumes, frutas, arroz e feijão; deixe de lado os ultraprocessados.'],
    ['proibido', 'Nada de remédio por conta própria', 'Tratamentos para emagrecer só com indicação e acompanhamento médico.']] },
];
function imcDicasHTML(g) {
  const d = IMC_DICAS[g], n = d.itens.length;
  return `<div class="ir-dicas-top"><b class="ir-dicas-t">${d.t}</b><span class="ir-count">Dica <b id="ir-i">1</b> de ${n}</span></div>
    <div class="ir-track" id="ir-track">${d.itens.map(([e, t, p]) => `<div class="ir-slide"><span class="ir-emo">${ic(e)}</span><div><b>${t}</b><p>${p}</p></div></div>`).join('')}</div>
    <div class="ir-nav"><button type="button" class="ir-seta" data-dir="-1" aria-label="Dica anterior">${ic('chevL')}</button>
      <span class="ir-dots">${d.itens.map((_, i) => `<i class="${i ? '' : 'on'}" data-i="${i}"></i>`).join('')}</span>
      <button type="button" class="ir-seta" data-dir="1" aria-label="Próxima dica">${ic('chevR')}</button></div>
    ${d.med ? `<div class="ir-med">${ic('info')}<span>${d.med}</span>
      <a class="ir-btn" href="#/agendar?tipo=consulta&nome=${encodeURIComponent(d.esp)}">Agendar</a></div>` : ''}`;
}
function ligarDicasImc() {
  const tr = document.getElementById('ir-track'); if (!tr) return;
  const box = tr.parentElement, n = tr.children.length;
  const passo = () => tr.children[0].offsetWidth + 10;
  const atual = () => Math.max(0, Math.min(n - 1, Math.round(tr.scrollLeft / passo())));
  const marcar = () => {
    const i = atual();
    box.querySelectorAll('.ir-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    document.getElementById('ir-i').textContent = i + 1;
    box.querySelector('[data-dir="-1"]').disabled = i === 0;
    box.querySelector('[data-dir="1"]').disabled = i === n - 1;
  };
  const ir = (i) => tr.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * passo(), behavior: 'smooth' });
  tr.addEventListener('scroll', marcar, { passive: true });
  box.querySelectorAll('.ir-seta').forEach((b) => { b.onclick = () => ir(atual() + Number(b.dataset.dir)); });
  box.querySelectorAll('.ir-dots i').forEach((d) => { d.onclick = () => ir(Number(d.dataset.i)); });
  marcar();
}
const horaImc = (h) => { const d = new Date(h.em); return `${pad(d.getHours())}h${pad(d.getMinutes())}`; };
function scrImc() {
  const peso = S.imcPeso || 70, alt = S.imcAlt || 165;
  const lim = [15, 18.5, 25, 30, 35, 40, 40.01];
  const hist = S.imcHist || [];
  const maxH = Math.max(35, ...hist.map((h) => h.imc));
  if (imcAba === 'kcal') return scrKcal();
  return `${header('IMC e gasto calórico')}
  <main>
    ${abasSaude()}
    <div class="card ir" id="imc-res">
      <div class="ir-top">
        <div class="ir-num"><small>Seu IMC</small><b id="imc-val">--</b></div>
        <div class="ir-msg"><b id="imc-frase">&nbsp;</b><span>Classificação: <span id="imc-cat">—</span></span></div>
      </div>
      <div class="ir-bonecos">${IMC_BONECOS.map(([k, nome], i) => `<div class="ib" data-i="${i}"><em>Você</em>${bonecoSvg(k)}<span>${nome}</span></div>`).join('')}</div>
      <div class="ir-regua"><i class="g0"></i><i class="g1"></i><i class="g2"></i><i class="g3"></i><i class="g4"></i><i class="g5"></i>
        <span class="ir-mark" id="imc-mark"><em id="imc-mark-v"></em></span></div>
      <div class="ir-escala"><span>Abaixo</span><span>Normal</span><span>Acima</span><span>Obesidade</span></div>
      <p class="ir-ideal">Para a sua altura, o peso considerado saudável fica entre <b id="imc-ideal">--</b>.</p>
    </div>

    <div class="card">
      <div class="imc-row">
        <label for="imc-peso-r"><b>Peso</b></label>
        <div class="stepper">
          <button data-act="imc-step" data-k="peso" data-v="-0.5" aria-label="Diminuir peso">${ic('minus')}</button>
          <span><input id="imc-peso-n" type="number" inputmode="decimal" min="30" max="250" step="0.5" value="${peso}"> kg</span>
          <button data-act="imc-step" data-k="peso" data-v="0.5" aria-label="Aumentar peso">${ic('plus')}</button>
        </div>
      </div>
      <input id="imc-peso-r" class="range" type="range" min="30" max="200" step="0.5" value="${peso}">
      <div class="imc-row" style="margin-top:18px">
        <label for="imc-alt-r"><b>Altura</b></label>
        <div class="stepper">
          <button data-act="imc-step" data-k="alt" data-v="-1" aria-label="Diminuir altura">${ic('minus')}</button>
          <span><input id="imc-alt-n" type="number" inputmode="numeric" min="100" max="230" step="1" value="${alt}"> cm</span>
          <button data-act="imc-step" data-k="alt" data-v="1" aria-label="Aumentar altura">${ic('plus')}</button>
        </div>
      </div>
      <input id="imc-alt-r" class="range" type="range" min="120" max="220" step="1" value="${alt}">
      <div class="label" style="margin-top:18px">Sexo <small class="muted">(para comparar a altura)</small></div>
      <div class="seg">
        <button class="${kcalDados().sexo === 'F' ? 'on' : ''}" data-act="kcal-sexo" data-s="F">Feminino</button>
        <button class="${kcalDados().sexo === 'M' ? 'on' : ''}" data-act="kcal-sexo" data-s="M">Masculino</button>
      </div>
      <div class="ir-alt" id="imc-alt-res"><span class="ir-alt-ic">${ic('user')}</span><span><b id="imc-alt-t"></b><small id="imc-alt-txt"></small></span></div>
    </div>

    <div class="card ir ir-dicas" id="imc-dicas"></div>

    <button class="btn block" data-act="imc-salvar">${ic('check')} Salvar medição</button>

    <div class="sec-title">Minhas medições ${hist.length ? `<button class="pill-btn" style="margin-left:auto" data-act="imc-limpar">${ic('trash')} Limpar</button>` : ''}</div>
    ${hist.length ? `<div class="card">
      ${hist.length > 8 ? '<div class="small muted" style="margin-bottom:4px">Últimas 8 medições</div>' : ''}
      <div class="imc-chart">${hist.slice(-8).map((h, i, ult) => {
    const f = faixaImc(h.imc);
    const mesmoDia = ult.some((o, j) => j !== i && o.data === h.data);
    return `<div class="bar-w"><small>${fmtNum(h.imc)}</small><div class="bar" style="--h:${(h.imc / maxH) * 100}%;background:${f.cor}"></div><span>${fmtDia(h.data)}</span>${mesmoDia && h.em ? `<span class="bar-hora">${horaImc(h)}</span>` : ''}</div>`;
  }).join('')}</div></div>
    <div class="imc-lista">${hist.map((h, i) => ({ h, i })).reverse().map(({ h, i }) => {
    const f = faixaImc(h.imc); const ant = hist[i - 1];
    const dif = ant ? Math.round((h.peso - ant.peso) * 10) / 10 : 0;
    return `<div class="imc-med">
        <span class="imc-med-val" style="background:${f.cor}">${fmtNum(h.imc)}</span>
        <span class="grow"><b>${fmtDia(h.data)}${h.em ? ` · ${horaImc(h)}` : ''}</b>
          <small>${fmtNum(h.peso)} kg${h.alt ? ` · ${(h.alt / 100).toFixed(2).replace('.', ',')} m` : ''} · ${f.nome}</small></span>
        ${ant && dif ? `<span class="imc-dif ${dif > 0 ? 'sobe' : 'desce'}">${dif > 0 ? '▲' : '▼'} ${fmtNum(Math.abs(dif))} kg</span>` : ''}
        <button class="imc-del" data-act="imc-del" data-i="${i}" aria-label="Apagar medição de ${fmtDia(h.data)}">${ic('trash')}</button>
      </div>`;
  }).join('')}</div>` : `<div class="card"><p class="muted" style="margin:0">Salve suas medições para acompanhar a evolução do seu IMC.</p></div>`}

    <div class="info">${ic('info')}<span>O IMC é um indicador geral e não substitui a avaliação médica. Não se aplica a crianças, gestantes, idosos e atletas da mesma forma.</span></div>
  </main>${nav('')}`;
}
let imcGrupoAtual = -1;
function atualizarImc(animar) {
  const res = document.getElementById('imc-res'); if (!res) return;
  const peso = S.imcPeso || 70, alt = S.imcAlt || 165;
  const v = calcImc(peso, alt), f = faixaImc(v), g = imcGrupo(f);
  const mudou = res.dataset.f !== f.cls;
  res.className = 'card ir ' + f.cls; res.dataset.f = f.cls;
  document.getElementById('imc-val').textContent = fmtNum(v);
  document.getElementById('imc-frase').textContent = f.frase;
  document.getElementById('imc-cat').textContent = f.nome;
  res.querySelectorAll('.ib').forEach((b) => {
    const on = Number(b.dataset.i) === g;
    if (on && !b.classList.contains('on')) { b.classList.remove('on'); void b.offsetWidth; }
    b.classList.toggle('on', on);
  });
  const mark = document.getElementById('imc-mark');
  const pos = Math.max(0, Math.min(100, ((v - 15) / 25) * 100));
  if (animar) { mark.style.left = '0%'; requestAnimationFrame(() => requestAnimationFrame(() => { mark.style.left = pos + '%'; })); } else mark.style.left = pos + '%';
  document.getElementById('imc-mark-v').textContent = fmtNum(v);
  const h2 = (alt / 100) ** 2;
  document.getElementById('imc-ideal').textContent = `${fmtNum(18.5 * h2)} kg e ${fmtNum(24.9 * h2)} kg`;
  const ai = alturaInfo(alt, kcalDados().sexo);
  document.getElementById('imc-alt-res').className = 'ir-alt ' + ai.cls;
  document.getElementById('imc-alt-t').textContent = `Altura ${(alt / 100).toFixed(2).replace('.', ',')} m · ${ai.t}`;
  document.getElementById('imc-alt-txt').textContent = ai.txt;
  const dc = document.getElementById('imc-dicas');
  dc.className = 'card ir ir-dicas ' + f.cls;
  if (g !== imcGrupoAtual || !dc.firstChild) { imcGrupoAtual = g; dc.innerHTML = imcDicasHTML(g); ligarDicasImc(); }
  if (mudou && !animar) { res.classList.remove('troca'); void res.offsetWidth; res.classList.add('troca'); }
}
/* --- Gasto calórico diário (Mifflin-St Jeor × nível de atividade) --- */
let imcAba = 'imc';
const ATIVIDADES = [
  { f: 1.2, nome: 'Sedentário', desc: 'Pouco ou nenhum exercício', icon: 'user' },
  { f: 1.375, nome: 'Leve', desc: 'Exercício 1 a 3 dias por semana', icon: 'heart' },
  { f: 1.55, nome: 'Moderado', desc: 'Exercício 3 a 5 dias por semana', icon: 'zap' },
  { f: 1.725, nome: 'Intenso', desc: 'Exercício 6 a 7 dias por semana', icon: 'chart' },
  { f: 1.9, nome: 'Muito intenso', desc: 'Treino 2x ao dia ou trabalho pesado', icon: 'gauge' },
];
const abasSaude = () => `<div class="seg seg-ico" style="margin-bottom:14px">
  <button class="${imcAba === 'imc' ? 'on' : ''}" data-act="saude-aba" data-a="imc">${ic('gauge')} IMC</button>
  <button class="${imcAba === 'kcal' ? 'on' : ''}" data-act="saude-aba" data-a="kcal">${ic('zap')} Gasto calórico</button></div>`;
function kcalDados() {
  S.kcal = S.kcal || { sexo: 'F', idade: S.user.nasc ? idade(S.user.nasc) : 30, atv: 1.375 };
  return S.kcal;
}
function calcKcal() {
  const k = kcalDados(); const peso = S.imcPeso || 70, alt = S.imcAlt || 165;
  const tmb = 10 * peso + 6.25 * alt - 5 * k.idade + (k.sexo === 'M' ? 5 : -161);
  const total = tmb * k.atv;
  const minimo = k.sexo === 'M' ? 1500 : 1200;
  return { tmb, total, perder: Math.max(minimo, total - 500), ganhar: total + 300, agua: (peso * 35) / 1000, minimo };
}
const kcalFmt = (v) => Math.round(v).toLocaleString('pt-BR');
function scrKcal() {
  const k = kcalDados(); const peso = S.imcPeso || 70, alt = S.imcAlt || 165;
  const C = 2 * Math.PI * 52;
  return `${header('IMC e gasto calórico')}
  <main>
    ${abasSaude()}
    <div class="card kcal-hero">
      <div class="kcal-donut">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="52" class="kd-fundo"/>
          <circle cx="60" cy="60" r="52" class="kd-ativ" id="kd-ativ" stroke-dasharray="0 ${C}"/>
          <circle cx="60" cy="60" r="52" class="kd-basal" id="kd-basal" stroke-dasharray="0 ${C}"/>
        </svg>
        <div class="kd-centro"><b id="kcal-total">0</b><small>kcal por dia</small></div>
      </div>
      <div class="kcal-leg">
        <span><i class="lb"></i>Basal (em repouso) <b id="kcal-tmb">—</b></span>
        <span><i class="la"></i>Atividades do dia <b id="kcal-atv">—</b></span>
      </div>
    </div>

    <div class="card">
      <div class="label" style="margin-top:0">Sexo</div>
      <div class="seg">
        <button class="${k.sexo === 'F' ? 'on' : ''}" data-act="kcal-sexo" data-s="F">Feminino</button>
        <button class="${k.sexo === 'M' ? 'on' : ''}" data-act="kcal-sexo" data-s="M">Masculino</button>
      </div>
      <div class="imc-row" style="margin-top:16px">
        <label for="kcal-idade"><b>Idade</b></label>
        <div class="stepper">
          <button data-act="kcal-idade" data-v="-1" aria-label="Diminuir idade">${ic('minus')}</button>
          <span><input id="kcal-idade" type="number" inputmode="numeric" min="18" max="100" value="${k.idade}"> anos</span>
          <button data-act="kcal-idade" data-v="1" aria-label="Aumentar idade">${ic('plus')}</button>
        </div>
      </div>
      <div class="imc-row" style="margin-top:14px">
        <label for="imc-peso-r"><b>Peso</b></label>
        <div class="stepper">
          <button data-act="imc-step" data-k="peso" data-v="-0.5" aria-label="Diminuir peso">${ic('minus')}</button>
          <span><input id="imc-peso-n" type="number" inputmode="decimal" min="30" max="250" step="0.5" value="${peso}"> kg</span>
          <button data-act="imc-step" data-k="peso" data-v="0.5" aria-label="Aumentar peso">${ic('plus')}</button>
        </div>
      </div>
      <input id="imc-peso-r" class="range" type="range" min="30" max="200" step="0.5" value="${peso}">
      <div class="imc-row" style="margin-top:14px">
        <label for="imc-alt-r"><b>Altura</b></label>
        <div class="stepper">
          <button data-act="imc-step" data-k="alt" data-v="-1" aria-label="Diminuir altura">${ic('minus')}</button>
          <span><input id="imc-alt-n" type="number" inputmode="numeric" min="100" max="230" step="1" value="${alt}"> cm</span>
          <button data-act="imc-step" data-k="alt" data-v="1" aria-label="Aumentar altura">${ic('plus')}</button>
        </div>
      </div>
      <input id="imc-alt-r" class="range" type="range" min="120" max="220" step="1" value="${alt}">
    </div>

    <div class="sec-title">Nível de atividade física</div>
    <div class="atv-lista">${ATIVIDADES.map((a) => `<button class="atv ${k.atv === a.f ? 'on' : ''}" data-act="kcal-atv" data-f="${a.f}">
      <span class="l-ico">${ic(a.icon)}</span><span class="grow"><b>${a.nome}</b><small>${a.desc}</small></span><span class="radio"></span></button>`).join('')}</div>

    <div class="sec-title">Quanto comer por dia</div>
    <div class="metas">
      <div class="meta-c perder"><small>Para perder peso</small><b id="kcal-perder">—</b><span>kcal · cerca de 0,5 kg/semana</span></div>
      <div class="meta-c manter"><small>Para manter</small><b id="kcal-manter">—</b><span>kcal por dia</span></div>
      <div class="meta-c ganhar"><small>Para ganhar peso</small><b id="kcal-ganhar">—</b><span>kcal por dia</span></div>
    </div>
    <div class="info">${ic('drop')}<span>Água recomendada: cerca de <b id="kcal-agua">—</b> por dia (35 ml por kg).</span></div>
    <p class="info" id="kcal-aviso" style="display:none">${ic('info')}<span></span></p>

    <a class="btn block light" href="#/agendar?tipo=consulta&nome=Endocrinologia">${ic('steth')} Agendar avaliação com Endocrinologia</a>
    <div class="info">${ic('info')}<span>Estimativa pela fórmula de Mifflin-St Jeor. Não substitui a orientação de médico ou nutricionista e não vale para gestantes, lactantes e menores de 18 anos.</span></div>
  </main>${nav('')}`;
}
let kcalAnt = 0;
function atualizarKcal() {
  const el = document.getElementById('kcal-total'); if (!el) return;
  const r = calcKcal(); const k = kcalDados();
  // número subindo/descendo até o valor novo
  const de = kcalAnt, para = r.total, t0 = performance.now(); kcalAnt = para;
  const passo = (t) => { const p = Math.min(1, (t - t0) / 600); el.textContent = kcalFmt(de + (para - de) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
  const C = 2 * Math.PI * 52, fb = r.tmb / r.total;
  requestAnimationFrame(() => {
    document.getElementById('kd-basal').setAttribute('stroke-dasharray', `${C * fb} ${C}`);
    document.getElementById('kd-ativ').setAttribute('stroke-dasharray', `${C} ${C}`);
  });
  document.getElementById('kcal-tmb').textContent = `${kcalFmt(r.tmb)} kcal`;
  document.getElementById('kcal-atv').textContent = `${kcalFmt(r.total - r.tmb)} kcal`;
  document.getElementById('kcal-perder').textContent = kcalFmt(r.perder);
  document.getElementById('kcal-manter').textContent = kcalFmt(r.total);
  document.getElementById('kcal-ganhar').textContent = kcalFmt(r.ganhar);
  document.getElementById('kcal-agua').textContent = `${fmtNum(r.agua)} L`;
  const aviso = document.getElementById('kcal-aviso');
  const msg = k.idade < 18 ? 'Para menores de 18 anos o cálculo é diferente: procure orientação de um pediatra.'
    : r.total - 500 < r.minimo ? `Não recomendamos comer menos de ${kcalFmt(r.minimo)} kcal por dia sem acompanhamento profissional.` : '';
  aviso.style.display = msg ? '' : 'none'; aviso.querySelector('span').textContent = msg;
  document.querySelectorAll('.meta-c b').forEach((b) => { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
}
function setIdadeKcal(v) {
  if (!Number.isFinite(v)) return;
  kcalDados().idade = Math.min(100, Math.max(10, Math.round(v))); save();
  const i = document.getElementById('kcal-idade'); if (i && Number(i.value) !== S.kcal.idade) i.value = S.kcal.idade;
  atualizarKcal();
}

function setImc(k, v, origem) {
  const [min, max] = k === 'peso' ? [30, 250] : [100, 230];
  if (!Number.isFinite(v)) return;
  v = Math.min(max, Math.max(min, v));
  if (k === 'peso') S.imcPeso = v; else S.imcAlt = v;
  save();
  const n = document.getElementById(`imc-${k}-n`), r = document.getElementById(`imc-${k}-r`);
  if (origem !== 'n') n.value = v;
  if (origem !== 'r') r.value = v;
  pintarRange(r);
  atualizarImc();
  atualizarKcal();
}
function pintarRange(r) { if (r) r.style.setProperty('--pct', `${((r.value - r.min) / (r.max - r.min)) * 100}%`); }

/* --- Dependentes do Cartão Consulta --- */
const idade = (nasc) => { const n = parse(nasc), h = today(); let a = h.getFullYear() - n.getFullYear(); if (h < new Date(h.getFullYear(), n.getMonth(), n.getDate())) a--; return a; };
const idadeTxt = (nasc) => { const a = idade(nasc); return a < 1 ? 'menos de 1 ano' : `${a} ${a === 1 ? 'ano' : 'anos'}`; };
// mesmo padrão do verso da carteirinha (***.456.789-**) em todo o app — misturar padrões revelaria o CPF inteiro
const cpfMascarado = (c) => { const m = cpfVerso(c); return m === 'Não informado' ? 'CPF não informado' : m; };
const corMembro = (i) => CORES_MED[i % CORES_MED.length];
const fmtData = (s) => { const d = parse(s); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const mesAno = (d = new Date()) => `${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
// número da carteirinha: 16 dígitos começando com 0025, sempre o mesmo para cada pessoa (TODO: usar o número real)
function numeroCarteirinha(chave) {
  let h = 2166136261; for (const ch of chave) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  let s = '0025';
  while (s.length < 16) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; s += String(h % 10); }
  return s.replace(/(\d{4})(?=\d)/g, '$1 ');
}
const CART_ECG = 'M0 26 H96 l6 -3 l6 3 h10 l5 4 l7 -22 l7 30 l5 -12 h16 l8 -5 l8 5 H300';
/* Carteirinha do paciente (titular ou dependente) — com efeito 3D ao mexer */
function carteirinha(p) {
  const numero = numeroCarteirinha(p.chave);
  return `<div class="cart-wrap">
  <div class="cart3d" tabindex="0" role="button" aria-label="Carteirinha de ${esc(p.nome)} (${esc(p.papel.toLowerCase())}). Toque para virar e ver o verso.">
  <div class="cart cart-frente">
    <div class="cart-glare"></div>
    <div class="cart-top">
      ${logoCart(`f${p.idx}`, 'cart-logo')}
      <span class="cart-marca"><small>Policlínica</small><b>São Francisco de Paula</b><em>DESDE 1974</em></span>
      <span class="cart-pill">${esc(p.papel)}</span>
    </div>
    <div class="cart-mid">
      <span class="cart-av">${esc(p.nome.trim()[0] || '?')}</span>
      <span class="cart-dados"><b>${esc(p.nome)}</b><small>${idadeTxt(p.nasc)}</small><small>Nasc. ${fmtData(p.nasc)}</small></span>
    </div>
    <div class="cart-ecg">
      <svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path class="base" d="${CART_ECG}"/><path class="pulso" pathLength="100" d="${CART_ECG}"/></svg>
      <span class="cart-bpm"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 16 2 12.5 2 8.5A5 5 0 0 1 12 6a5 5 0 0 1 10 2.5C22 12.5 19 16 12 21z"/></svg><b>71</b><small>bpm</small></span>
    </div>
    <div class="cart-band">
      <svg class="cart-onda" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V12C360 28 300 27 250 17S90 2 0 21Z"/></svg>
      <div class="cart-band-row">
        <div><small>Nº da carteirinha</small><b>${numero}</b></div>
        <div class="dir"><small>Paciente desde</small><b>${esc(p.desde)}</b></div>
      </div>
    </div>
  </div>
  <div class="cart cart-verso" aria-hidden="true">
    <div class="cart-glare"></div>
    <div class="cv-tarja"></div>
    <div class="cv-corpo">
      <div class="cv-marca">${logoCart(`v${p.idx}`, 'cv-logo')}<b>Policlínica São Francisco de Paula</b></div>
      <div class="cv-linha"><span>CPF</span><b>${esc(cpfVerso(p.cpf))}</b></div>
      <div class="cv-linha"><span>Celular</span><b>${esc(p.tel || 'Não informado')}</b></div>
      <div class="cv-linha"><span>E-mail</span><b>${esc(p.email || 'Não informado')}</b></div>
      <div class="cv-barras">${codigoBarras(numero)}</div>
      <small class="cv-legenda">Apresente este cartão na recepção</small>
    </div>
    <div class="cv-borda"></div>
  </div>
  </div>
  <p class="cart-giro">${ic('refresh')} Toque para virar · arraste para os lados para girar</p>
</div>`;
}
function logoCart(id, cls) {
  return `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true">
    <defs><linearGradient id="cl${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2aa556"/><stop offset="1" stop-color="#0b5d2a"/></linearGradient></defs>
    <path d="M20 37C8 29 2 22 2 13.5A9.2 9.2 0 0 1 20 9.5a9.2 9.2 0 0 1 18 4C38 22 32 29 20 37z" fill="url(#cl${id})"/>
    <rect x="16.4" y="12" width="7.2" height="18" rx="1.6" fill="#fff"/><rect x="11" y="17.4" width="18" height="7.2" rx="1.6" fill="#fff"/>
  </svg>`;
}
// CPF no verso: mostra só os números do meio (ex.: ***.456.789-**)
const cpfVerso = (c) => { const d = (c || '').replace(/\D/g, ''); return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : 'Não informado'; };
/* Código de barras real no padrão Interleaved 2 of 5 (ITF), lido por leitores comuns */
const ITF = ['nnwwn', 'wnnnw', 'nwnnw', 'wwnnn', 'nnwnw', 'wnwnn', 'nwwnn', 'nnnww', 'wnnwn', 'nwnwn'];
function codigoBarras(numero) {
  let d = numero.replace(/\D/g, ''); if (d.length % 2) d = `0${d}`;
  const larg = { n: 1, w: 2.5 };
  const partes = [['n', 1], ['n', 0], ['n', 1], ['n', 0]]; // início: barra, espaço, barra, espaço (finos)
  for (let i = 0; i < d.length; i += 2) {
    const a = ITF[d[i]], b = ITF[d[i + 1]];
    for (let k = 0; k < 5; k++) partes.push([a[k], 1], [b[k], 0]);
  }
  partes.push(['w', 1], ['n', 0], ['n', 1]); // fim
  let x = 10; let rects = '';
  for (const [w, barra] of partes) { const l = larg[w]; if (barra) rects += `<rect x="${x}" y="0" width="${l}" height="40"/>`; x += l; }
  return `<svg viewBox="0 0 ${x + 10} 40" preserveAspectRatio="none" role="img" aria-label="Código de barras ${d}">${rects}</svg>`;
}
const cartTitular = () => carteirinha({ nome: `${S.user.nome} ${S.user.sobrenome}`, nasc: S.user.nasc, desde: S.user.desde, papel: 'PACIENTE', chave: S.user.cpf, idx: 0, cpf: S.user.cpf, tel: S.user.tel, email: S.user.email });
const cartDependente = (d, i) => carteirinha({ nome: d.nome, nasc: d.nasc, desde: d.desde || S.user.desde, papel: 'DEPENDENTE', chave: S.user.cpf + d.id, idx: i + 1, cpf: d.cpf, tel: S.user.tel, email: S.user.email });
function scrDependentes() {
  const deps = S.dependentes;
  const max = CONFIG.cartaoConsulta.maxDependentes;
  const cheio = deps.length >= max;
  const ativo = S.cartao.ativo;
  return `${header('Dependentes', '#/financeiro')}
  <main>
    <p class="cart-dica">Confira seus dados · mexa no cartão em 3D se quiser</p>
    ${cartTitular()}
    ${ativo ? '' : `<div class="alert-bar" style="margin-top:14px">${ic('info')}<span class="grow">Seu Cartão Consulta está <b>inativo</b>. Ative para você e seus dependentes usarem os benefícios.</span></div>
      <button class="btn block" data-act="pagar-cartao">${ic('card')} Ativar Cartão Consulta</button>`}

    <div class="vagas">
      <div class="row"><b class="grow">Vagas de dependentes</b><span class="muted"><b>${deps.length}</b> de ${max}</span></div>
      <div class="vagas-bar">${Array.from({ length: max }, (_, i) => `<span class="${i < deps.length ? 'on' : ''}" style="animation-delay:${i * 0.08}s"></span>`).join('')}</div>
    </div>

    <div class="sec-title">Pessoas no plano</div>
    <div class="stagger">
      <div class="membro titular">
        <span class="m-av" style="background:var(--grad)">${esc(iniciais(`${S.user.nome} ${S.user.sobrenome}`))}</span>
        <span class="grow"><b>${esc(`${S.user.nome} ${S.user.sobrenome}`)}</b><span class="muted small">Titular · ${cpfMascarado(S.user.cpf)}</span></span>
        <span class="tag ok">Titular</span>
      </div>
      ${deps.map((d, i) => `<button class="membro" data-act="dep-ver" data-id="${d.id}">
        <span class="m-av" style="background:${corMembro(i + 1)}">${esc(iniciais(d.nome))}</span>
        <span class="grow"><b>${esc(d.nome)}</b><span class="muted small">${esc(d.parentesco)} · ${idadeTxt(d.nasc)}</span></span>
        <span class="tag ${ativo ? 'ok' : 'warn'}">${ativo ? 'Coberto' : 'Aguardando'}</span>${ic('chevR')}
      </button>`).join('')}
      ${deps.length ? '' : `<div class="empty">${ic('users')}<p>Nenhum dependente no plano ainda.</p></div>`}
    </div>

    <button class="btn block" data-act="dep-add" ${cheio ? 'disabled' : ''}>${ic('plus')} Adicionar dependente</button>
    ${cheio ? `<p class="muted" style="text-align:center">O plano permite até ${max} dependentes.</p>` : ''}
    <div class="info">${ic('info')}<span>As regras de inclusão (parentesco, idade e carência) seguem o contrato do ${CONFIG.cartaoConsulta.nome}. Em caso de dúvida, fale com a equipe.</span></div>
  </main>${nav('')}`;
}
function depFormSheet() {
  sheet(`<h2>Adicionar dependente</h2>
    <label class="label" for="dep-nome">Nome completo</label>
    <div class="field"><input id="dep-nome" autocomplete="off" maxlength="80" placeholder="Ex.: Ana Silva"></div>
    <label class="label" for="dep-par">Parentesco</label>
    <div class="field"><select id="dep-par">${CONFIG.parentescos.map((p) => `<option>${p}</option>`).join('')}</select>${ic('chevD')}</div>
    <label class="label" for="dep-nasc">Data de nascimento</label>
    <div class="field"><input id="dep-nasc" type="date" max="${iso(today())}"></div>
    <label class="label" for="dep-cpf">CPF <span class="muted">(opcional)</span></label>
    <div class="field"><input id="dep-cpf" inputmode="numeric" maxlength="14" placeholder="000.000.000-00"></div>
    <p class="muted small" id="dep-erro" style="color:var(--red);min-height:18px;margin:8px 0 0"></p>
    <button class="btn block" data-act="dep-salvar">${ic('check')} Adicionar ao plano</button>
    <button class="btn block ghost" data-act="fechar">Cancelar</button>`);
  setTimeout(() => document.getElementById('dep-nome')?.focus(), 350);
}
function depSalvar() {
  const v = (i) => document.getElementById(i).value.trim();
  const erro = (m) => { const e = document.getElementById('dep-erro'); e.textContent = m; e.closest('.sheet').classList.remove('shake'); void e.offsetWidth; e.closest('.sheet').classList.add('shake'); };
  const nome = v('dep-nome').replace(/\s+/g, ' '), nasc = v('dep-nasc'), cpf = v('dep-cpf');
  if (nome.length < 3 || !nome.includes(' ')) return erro('Informe o nome completo.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nasc) || nasc > iso(today()) || nasc < '1900-01-01') return erro('Informe uma data de nascimento válida.');
  if (cpf && cpf.replace(/\D/g, '').length !== 11) return erro('O CPF deve ter 11 números.');
  if (S.dependentes.length >= CONFIG.cartaoConsulta.maxDependentes) return erro('O plano já está com todas as vagas ocupadas.');
  S.dependentes.push({ id: 'd' + Date.now(), nome, parentesco: v('dep-par'), nasc, cpf, desde: mesAno() });
  save(); closeSheet(); render();
  setTimeout(() => document.querySelector('.membro:last-of-type')?.classList.add('pop', 'novo'), 50);
  toast(`${nome.split(' ')[0]} foi adicionado(a) ao plano!`);
}
function depVerSheet(id) {
  const i = S.dependentes.findIndex((d) => d.id === id); const d = S.dependentes[i];
  if (!d) return;
  sheet(`${cartDependente(d, i)}
    <div class="kv" style="margin-top:14px"><span>Parentesco</span><span>${esc(d.parentesco)}</span></div>
    <div class="kv"><span>Nascimento</span><span>${fmtDia(d.nasc)} ${parse(d.nasc).getFullYear()} · ${idadeTxt(d.nasc)}</span></div>
    <div class="kv"><span>CPF</span><span>${esc(cpfMascarado(d.cpf))}</span></div>
    <div class="kv" style="border:0"><span>Situação</span><span>${S.cartao.ativo ? '<span class="tag ok">Coberto pelo plano</span>' : '<span class="tag warn">Aguardando ativação</span>'}</span></div>
    <a class="btn block" href="#/agendar?paciente=${d.id}" data-act="fechar">${ic('cal')} Agendar para ${esc(d.nome.split(' ')[0])}</a>
    <button class="btn block outline-red" data-act="dep-remover" data-id="${d.id}">${ic('trash')} Remover do plano</button>
    <button class="btn block ghost" data-act="fechar">Fechar</button>`);
}

/* --- Lia: assistente virtual --- */
let liaOcupada = false;
let liaModo = null; // 'ia' quando a IA respondeu; 'basico' quando usamos as respostas prontas
const LIA_SUGESTOES = ['Quando é minha próxima consulta?', 'Como me preparar para a ultrassonografia?', 'Tenho pagamento pendente?', 'Quero marcar um dermatologista'];
const semAcento = (s) => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

function catalogoLia() {
  return {
    clinica: CONFIG.clinica, unidades: CONFIG.unidades,
    consultas: Object.fromEntries(Object.entries(CONFIG.consultas).map(([k, v]) => [k, money(v)])),
    exames: Object.fromEntries(Object.entries(CONFIG.exames).map(([k, v]) => [k, money(v)])),
    medicos: Object.fromEntries(Object.entries(CONFIG.medicos).map(([k, l]) => [k, l.map((m) => `${m.nome} (${m.dias.map((d) => SEMANA[d]).join(', ')})`)])),
    cartaoConsulta: `${CONFIG.cartaoConsulta.nome}: ${money(CONFIG.cartaoConsulta.valor)} por 12 meses`,
    formasPagamento: ['Pix', 'Cartão de crédito', 'Cartão de débito', 'Na recepção no dia'],
    preparos: PREPAROS.map((p) => ({ exame: p.nome, checklist: p.itens, orientacoes: p.texto.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() })),
  };
}
function contextoLia() {
  const u = (S.imcHist || []).slice(-1)[0];
  const ag = (a) => ({ paciente: a.paciente || `${S.user.nome} (titular)`, tipo: a.tipo, nome: a.nome, medico: a.medico || null, data: fmtLongo(a.date), hora: a.time, unidade: a.unidade, pagamento: a.pago ? 'pago' : `pendente (${money(a.valor)})`,
    checkin: a.checkin ? `feito às ${horaCheckin(a.checkin)}: senha ${a.checkin.senha}, ${a.checkin.sala} (${a.checkin.andar}), ${naFrente(a.checkin)} pessoa(s) na frente`
      : ehHoje(a) ? (estadoCheckin(a) === 'cedo' ? `abre às ${horaDe(Math.max(0, minutos(a.time) - CONFIG.checkin.abreMinAntes))}` : 'disponível: ao chegar, tocar em "Cheguei na clínica" no agendamento') : undefined });
  return {
    agora: `${hojeLongo()} de ${new Date().getFullYear()}, ${pad(new Date().getHours())}h${pad(new Date().getMinutes())}`,
    paciente: S.user.nome,
    proximosAgendamentos: upcoming().map(ag),
    atendimentosAnteriores: past().slice(0, 5).map((a) => ({ ...ag(a), situacao: a.status === 'cancelado' ? 'cancelado' : 'concluído' })),
    resultados: S.results.map((r) => ({ exame: r.nome, coleta: fmtLongo(r.coleta), situacao: r.status === 'disponivel' ? 'disponível no app' : 'em análise' })),
    cartaoConsulta: S.cartao.ativo ? `ativo até ${fmtLongo(S.cartao.validade)}` : 'não contratado',
    dependentesNoCartao: S.dependentes.map((d) => `${d.nome} (${d.parentesco}, ${idadeTxt(d.nasc)})`),
    vagasDeDependentes: `${S.dependentes.length} de ${CONFIG.cartaoConsulta.maxDependentes}`,
    checkupAnual: checkupDe('titular').itens.filter((i) => i.nome).map((i) => ({ item: i.t, recomendado: i.f, ultimo: i.sit.ult ? `${mesAnoCk(i.sit.ult.data)} (há ${tempoTxt(i.sit.meses)}, ${i.sit.ult.fonte})` : 'sem registro', situacao: { ok: 'em dia', vence: 'vence em breve', agendado: 'agendado', atrasado: 'atrasado', nunca: 'sem registro' }[i.sit.st] })),
    ultimoImc: u ? `${fmtNum(u.imc)} (${faixaImc(u.imc).nome}) em ${fmtLongo(u.data)}` : null,
  };
}

/* transforma o texto da Lia em HTML: **negrito**, listas e botões [[Texto|destino]] */
const LIA_DESTINOS = { agendar: '#/agendar?novo', agendamentos: '#/agendamentos', preparo: '#/preparo', resultados: '#/resultados', financeiro: '#/financeiro', imc: '#/imc', perfil: '#/perfil', checkup: '#/checkup' };
function destinoLia(d) {
  d = d.trim();
  if (d === 'equipe') return { act: 'ajuda' };
  if (d.startsWith('agendar:')) {
    const n = d.slice(8).trim();
    const achar = (lista) => Object.keys(lista).find((k) => semAcento(k) === semAcento(n));
    const c = achar(CONFIG.consultas), x = achar(CONFIG.exames);
    if (c) return { href: `#/agendar?tipo=consulta&nome=${encodeURIComponent(c)}` };
    if (x) return { href: `#/agendar?tipo=exame&nome=${encodeURIComponent(x)}` };
    return { href: LIA_DESTINOS.agendar };
  }
  return LIA_DESTINOS[d] ? { href: LIA_DESTINOS[d] } : null;
}
function liaHTML(texto, final = true) {
  const botoes = [];
  let t = texto.replace(/\[\[([^\]|]{1,40})\|([^\]]{1,60})\]\]/g, (_, label, dest) => { const d = destinoLia(dest); if (d) botoes.push({ label, ...d }); return ''; });
  if (!final) t = t.replace(/\[\[[^\]]*$/, ''); // esconde botão ainda chegando
  const linhas = esc(t.trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n');
  let html = '', lista = false;
  for (const l of linhas) {
    const item = l.match(/^\s*[-•]\s+(.*)/);
    if (item) { if (!lista) { html += '<ul>'; lista = true; } html += `<li>${item[1]}</li>`; continue; }
    if (lista) { html += '</ul>'; lista = false; }
    html += l.trim() ? `<p>${l}</p>` : '';
  }
  if (lista) html += '</ul>';
  if (final && botoes.length) {
    html += `<div class="lia-btns">${botoes.slice(0, 3).map((b) => b.act
      ? `<button class="lia-btn" data-act="${b.act}">${esc(b.label)} ${ic('chevR')}</button>`
      : `<a class="lia-btn" href="${b.href}">${esc(b.label)} ${ic('chevR')}</a>`).join('')}</div>`;
  }
  return html;
}

/* respostas prontas quando a IA não está disponível (sem chave/sem internet) */
function liaBasica(pergunta) {
  const q = semAcento(pergunta);
  const tem = (...p) => p.some((x) => q.includes(x));
  const nome = S.user.nome;
  const espec = [...Object.keys(CONFIG.consultas), ...Object.keys(CONFIG.exames)].find((k) => q.includes(semAcento(k).slice(0, 6)))
    || (tem('dermato') && 'Dermatologia') || (tem('cardio', 'coracao') && 'Cardiologia') || (tem('ginec') && 'Ginecologia')
    || (tem('pediatr', 'crianca') && 'Pediatria') || (tem('oftalm', 'olho', 'vista') && 'Oftalmologia') || (tem('ortoped', 'joelho', 'coluna') && 'Ortopedia');

  if (tem('dor no peito', 'falta de ar', 'desmai', 'avc', 'derrame', 'sangramento', 'emergencia', 'urgencia', 'convuls', 'suicid', 'me matar'))
    return 'Se for uma **emergência**, ligue agora para o **SAMU 192** ou vá ao pronto-socorro mais próximo. Não espere por uma consulta.\nSe precisar de apoio emocional, o **CVV atende no 188**, 24 horas.';
  if (tem('check-up', 'checkup', 'check up', 'exames de rotina', 'exame de rotina', 'preventivo', 'quais exames')) {
    const c = checkupDe('titular');
    const linha = (i) => (i.sit.st === 'atrasado' ? `- **${i.t}**: último há ${tempoTxt(i.sit.meses)} (recomendado ${i.f.toLowerCase()})`
      : i.sit.st === 'nunca' ? `- **${i.t}**: sem registro` : `- **${i.t}**: vence em ${mesAnoCk(i.sit.vence)}`);
    return `Aos **${c.p.idade} anos**, você está com **${c.emDia} de ${c.total}** itens do check-up em dia.${c.urgentes.length ? `\nPrecisam de atenção:\n${c.urgentes.map(linha).join('\n')}` : ''}${c.urgentes[0] ? `\n[[Agendar ${c.urgentes[0].t.toLowerCase()}|agendar:${c.urgentes[0].nome}]]` : ''}\n[[Ver meu check-up|checkup]]`;
  }
  if (tem('senha', 'sala', 'cheguei', 'check-in', 'checkin', 'estou na clinica', 'ja estou aqui', 'fila')) {
    const hj = upcoming().filter(ehHoje);
    const feito = hj.find((a) => a.checkin);
    if (feito) { const c = feito.checkin; const f = naFrente(c); return `Sua senha é **${c.senha}**. Dirija-se à **${c.sala}** (${c.andar}) e aguarde ser chamado(a)${f ? `: há ${f} ${f === 1 ? 'pessoa' : 'pessoas'} na sua frente.` : '. Você é o próximo!'}`; }
    if (hj.length) return `No dia do atendimento, ao chegar na clínica, toque em **Cheguei na clínica** no seu agendamento. Você recebe na hora a senha e a sala.\n[[Fazer check-in|agendamentos]]`;
    return 'O check-in fica disponível no dia do atendimento: ao chegar na clínica, toque em **Cheguei na clínica** no agendamento para receber sua senha e a sala. Hoje você não tem atendimento marcado.\n[[Ver meus agendamentos|agendamentos]]';
  }
  if (tem('proxim', 'minha consulta', 'meus agendamentos', 'quando e', 'quando sera', 'marcado')) {
    const l = upcoming();
    if (!l.length) return `Você não tem nenhum atendimento marcado, ${nome}. Quer agendar agora?\n[[Agendar consulta|agendar]]`;
    return `Seus próximos atendimentos:\n${l.slice(0, 4).map((a) => `- **${a.nome}**: ${fmtLongo(a.date)} às ${a.time}${a.medico ? ` com ${a.medico}` : ''}${a.pago ? '' : ' (pagamento pendente)'}`).join('\n')}\n[[Ver meus agendamentos|agendamentos]]`;
  }
  if (tem('cancel', 'remarc', 'reagend', 'mudar a data', 'trocar o horario'))
    return 'Você pode **reagendar ou cancelar** pela tela Meus agendamentos: é só tocar no atendimento e escolher a opção.\n[[Meus agendamentos|agendamentos]]';
  if (tem('prepar', 'jejum', 'antes do exame')) {
    const p = PREPAROS.find((x) => q.includes(semAcento(x.nome).slice(0, 6)) || (x.id === 'usg' && tem('ultrass', 'usg')) || (x.id === 'lab' && tem('sangue', 'laborat', 'hemograma')));
    if (p) return `Preparo para **${p.nome}**:\n${p.texto.replace(/<[^>]+>/g, '').split(/(?<=\.)\s+/).filter((s) => s.trim()).slice(0, 4).map((s) => `- ${s.trim()}`).join('\n')}\nSiga sempre o seu pedido médico.\n[[Ver preparo completo|preparo]]`;
    return 'Tenho orientações de preparo para **Ultrassonografia**, **Endoscopia** e **Exames laboratoriais**. Qual deles você vai fazer?\n[[Ver preparos|preparo]]';
  }
  if (tem('resultado', 'laudo')) {
    const d = S.results.filter((r) => r.status === 'disponivel'), a = S.results.filter((r) => r.status !== 'disponivel');
    return `${d.length ? `Disponíveis no app: ${d.map((r) => `**${r.nome}**`).join(', ')}.` : 'Nenhum resultado disponível ainda.'}${a.length ? `\nEm análise: ${a.map((r) => r.nome).join(', ')}.` : ''}\n[[Ver resultados|resultados]]`;
  }
  if (tem('pag', 'pix', 'pendente', 'debito', 'boleto', 'cartao consulta', 'financeiro')) {
    const p = pendentes();
    if (!p.length) return `Está tudo em dia, ${nome}! Nenhum pagamento pendente.\n[[Abrir financeiro|financeiro]]`;
    return `Você tem **${p.length} pagamento${p.length > 1 ? 's' : ''} pendente${p.length > 1 ? 's' : ''}**, total de **${money(p.reduce((s, a) => s + a.valor, 0))}**:\n${p.map((a) => `- ${a.nome} (${fmtDia(a.date)}): ${money(a.valor)}`).join('\n')}\nDá para pagar por Pix ou cartão no app.\n[[Pagar agora|financeiro]]`;
  }
  if (tem('preco', 'valor', 'quanto custa', 'quanto e')) {
    if (espec) { const v = CONFIG.consultas[espec] ?? CONFIG.exames[espec]; return `${CONFIG.consultas[espec] ? 'A consulta de' : 'O exame de'} **${espec}** custa **${money(v)}**.\n[[Agendar ${espec}|agendar:${espec}]]`; }
    return `Os valores aparecem na hora de agendar. O **${CONFIG.cartaoConsulta.nome}** custa ${money(CONFIG.cartaoConsulta.valor)} por 12 meses. Qual especialidade você procura?`;
  }
  if (tem('medico', 'doutor', 'doutora', 'dr.', 'dra')) {
    const l = espec && CONFIG.medicos[espec];
    if (l) return `Em **${espec}** atendem:\n${l.map((m) => `- **${m.nome}**: ${m.dias.map((d) => SEMANA[d]).join(', ')}`).join('\n')}\nNo agendamento você pode escolher o médico ou o horário mais rápido.\n[[Agendar ${espec}|agendar:${espec}]]`;
    return 'Ao agendar você escolhe entre o **horário mais rápido** ou um **médico específico**. Qual especialidade você procura?\n[[Agendar consulta|agendar]]';
  }
  if (tem('marcar', 'agendar', 'consulta', 'quero um', 'quero uma', 'preciso de um') || espec) {
    if (espec) return `Claro! Vamos agendar **${espec}**. Você pode escolher o horário mais rápido ou um médico específico.\n[[Agendar ${espec}|agendar:${espec}]]`;
    return 'Posso te ajudar a agendar! Qual especialidade ou exame você precisa?\n[[Agendar consulta|agendar]]';
  }
  if (tem('calori', 'kcal', 'dieta', 'quanto comer', 'gasto'))
    return 'Na aba **Gasto calórico** você descobre quantas calorias gasta por dia e quanto comer para perder, manter ou ganhar peso. Para um plano alimentar, o ideal é ter acompanhamento profissional.\n[[Calcular meu gasto calórico|imc]]';
  if (tem('imc', 'peso', 'obesid', 'emagre')) return 'Na calculadora de IMC você vê sua faixa de peso e o peso ideal para sua altura, e pode salvar suas medições.\n[[Calcular meu IMC|imc]]';
  if (tem('endereco', 'onde fica', 'horario de funcionamento', 'telefone', 'whatsapp', 'atendente', 'falar com alguem', 'humano'))
    return `Nossa equipe pode te atender pelo WhatsApp ou telefone. A unidade é **${CONFIG.unidades.join(', ')}**.\n[[Falar com a equipe|equipe]]`;
  if (tem('obrigad', 'valeu')) return `Por nada, ${nome}! Se precisar, é só chamar.`;
  if (tem('oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'tudo bem')) return `${saudacao()}, ${nome}! Posso ajudar com agendamentos, preparo de exames, resultados e pagamentos. O que você precisa?`;
  return 'Ainda não sei responder isso por aqui. Posso ajudar com **agendamentos**, **preparo de exames**, **resultados** e **pagamentos**, ou você pode falar com nossa equipe.\n[[Falar com a equipe|equipe]]';
}

function scrLia() {
  const msgs = S.lia || [];
  const status = liaModo === 'basico' ? 'Modo básico' : 'Assistente virtual · online';
  return `
  <header class="hdr lia-hdr">${hdrFx()}
    <button class="back" data-act="back" data-to="#/inicio" aria-label="Voltar">${ic('back')}</button>
    <div class="lia-av sm">${ic('spark')}<span class="lia-on ${liaModo === 'basico' ? 'off' : ''}"></span></div>
    <div class="grow"><b>Lia</b><div class="lia-status" id="lia-status">${status}</div></div>
    <button class="back" data-act="lia-limpar" aria-label="Limpar conversa">${ic('trash')}</button>
  </header>
  <main class="lia-main" id="lia-chat">
    <div class="lia-intro">
      <div class="lia-av lg">${ic('spark')}</div>
      <b>Lia</b><small>Assistente virtual da Policlínica</small>
    </div>
    <div class="msg lia">${liaHTML(`Olá, ${S.user.nome}! Eu sou a **Lia**, assistente virtual da Policlínica. Posso te ajudar com agendamentos, preparo de exames, resultados e pagamentos. Como posso ajudar?`)}</div>
    ${msgs.length ? '' : `<div class="lia-sug" id="lia-sug">${LIA_SUGESTOES.map((s) => `<button class="chip" data-act="lia-sug" data-t="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}
    ${msgs.map((m) => `<div class="msg ${m.role === 'user' ? 'eu' : 'lia'}">${m.role === 'user' ? `<p>${esc(m.text).replace(/\n/g, '<br>')}</p>` : liaHTML(m.text)}</div>`).join('')}
  </main>
  <form class="lia-bar" id="lia-form">
    <textarea id="lia-in" rows="1" maxlength="1000" placeholder="Escreva sua mensagem…" ${liaOcupada ? 'disabled' : ''}></textarea>
    <button class="lia-send" type="submit" aria-label="Enviar" ${liaOcupada ? 'disabled' : ''}>${ic('send')}</button>
    <small class="lia-aviso">A Lia pode errar. Em emergências, ligue 192.</small>
  </form>`;
}
function liaRolar(suave = true) {
  const fim = document.body.scrollHeight;
  window.scrollTo({ top: fim, behavior: suave ? 'smooth' : 'auto' });
}
function liaStatus() {
  const s = document.getElementById('lia-status'); if (!s) return;
  s.textContent = liaModo === 'basico' ? 'Modo básico' : 'Assistente virtual · online';
  document.querySelector('.lia-on')?.classList.toggle('off', liaModo === 'basico');
}
async function liaEnviar(texto) {
  texto = texto.trim();
  if (!texto || liaOcupada) return;
  liaOcupada = true;
  S.lia = [...(S.lia || []), { role: 'user', text: texto.slice(0, 1000) }].slice(-40); save();
  const chat = document.getElementById('lia-chat');
  document.getElementById('lia-sug')?.remove();
  chat?.insertAdjacentHTML('beforeend', `<div class="msg eu nova"><p>${esc(texto).replace(/\n/g, '<br>')}</p></div>
    <div class="msg lia nova" id="lia-resp"><div class="digitando"><i></i><i></i><i></i></div></div>`);
  const input = document.getElementById('lia-in'); if (input) { input.value = ''; input.style.height = ''; input.disabled = true; }
  document.querySelector('.lia-send')?.setAttribute('disabled', '');
  liaRolar();

  const atualizar = (t, final) => {
    const el = document.getElementById('lia-resp');
    if (el) { el.innerHTML = liaHTML(t, final) + (final ? '' : '<span class="cursor"></span>'); liaRolar(false); }
  };
  let resposta = '';
  const ctrl = new AbortController();
  const limite = setTimeout(() => ctrl.abort(), 35000); // sem resposta em 35 s → modo básico
  try {
    const r = await fetch('/api/lia', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ messages: S.lia.slice(-20), catalogo: catalogoLia(), contexto: contextoLia() }),
    });
    if (!r.ok || !r.body) throw new Error('sem IA');
    const leitor = r.body.getReader(); const dec = new TextDecoder();
    for (;;) {
      const { value, done } = await leitor.read();
      if (done) break;
      if (!resposta) { clearTimeout(limite); liaModo = 'ia'; liaStatus(); }
      resposta += dec.decode(value, { stream: true });
      atualizar(resposta, false);
    }
    if (!resposta.trim()) throw new Error('vazia');
  } catch {
    clearTimeout(limite);
    if (resposta.trim()) resposta += '\n\n(A conexão caiu no meio da resposta. Tente de novo.)';
    else {
      // sem servidor/chave/internet: respostas prontas, com um pequeno "digitando"
      liaModo = 'basico'; liaStatus();
      await new Promise((ok) => setTimeout(ok, 700));
      resposta = liaBasica(texto);
    }
  }
  atualizar(resposta, true);
  document.getElementById('lia-resp')?.removeAttribute('id');
  S.lia = [...S.lia, { role: 'assistant', text: resposta.slice(0, 4000) }].slice(-40); save();
  liaOcupada = false;
  const inp = document.getElementById('lia-in');
  if (inp) { inp.disabled = false; inp.focus({ preventScroll: true }); }
  document.querySelector('.lia-send')?.removeAttribute('disabled');
  liaRolar();
}

/* --- Perfil --- */
function scrPerfil() {
  const u = S.user;
  return `${header('Perfil')}
  <main>
    <div class="card" style="text-align:center;padding:20px">
      <div class="avatar" style="width:72px;height:72px;font-size:30px;margin:0 auto 8px;background:var(--grad)">${esc(u.nome[0])}</div>
      <div class="big">${esc(u.nome + ' ' + u.sobrenome)}</div>
      <div class="muted">CPF ${esc(u.cpf)}</div>
    </div>
    <div class="card">
      <div class="kv"><span>Telefone</span><span>${esc(u.tel)}</span></div>
      <div class="kv" style="border:0"><span>E-mail</span><span>${esc(u.email)}</span></div>
      <button class="btn block light" data-act="editar">${ic('edit')} Editar dados</button>
    </div>
    <div class="card" style="margin-top:12px">
      <div class="row" style="margin-bottom:10px"><span class="l-ico">${ic(temaAtual() === 'dark' ? 'moon' : 'sun')}</span><b class="grow">Aparência</b></div>
      <div class="seg seg-ico">${[['claro', 'sun', 'Claro'], ['escuro', 'moon', 'Escuro'], ['auto', 'auto', 'Automático']].map(([t, i, l]) =>
    `<button class="${S.tema === t ? 'on' : ''}" data-act="tema" data-t="${t}">${ic(i)}${l}</button>`).join('')}</div>
      <p class="muted" style="margin:8px 0 0">No automático, o app segue o modo do seu celular.</p>
    </div>
    <button class="list-btn" data-act="notif">${ic('bell')}<span class="grow">Lembretes de consultas</span><span class="switch ${S.notif ? 'on' : ''}"></span></button>
    <a class="list-btn" href="#/financeiro">${ic('card')}<span class="grow">Financeiro</span>${ic('chevR')}</a>
    <a class="list-btn" href="#/dependentes">${ic('users')}<span class="grow">Dependentes do Cartão Consulta</span><span class="muted">${S.dependentes.length}</span>${ic('chevR')}</a>
    <a class="list-btn" href="#/preparo">${ic('doc')}<span class="grow">Preparo de exames</span>${ic('chevR')}</a>
    <a class="list-btn" href="#/imc">${ic('gauge')}<span class="grow">IMC e gasto calórico</span>${ic('chevR')}</a>
    <a class="list-btn" href="#/lia">${ic('spark')}<span class="grow">Conversar com a Lia (assistente virtual)</span>${ic('chevR')}</a>
    <button class="list-btn" data-act="ajuda">${ic('headset')}<span class="grow">Falar com a equipe</span>${ic('chevR')}</button>
    <button class="list-btn" data-act="privacidade">${ic('lock')}<span class="grow">Privacidade (LGPD)</span>${ic('chevR')}</button>
    <button class="list-btn" data-act="reset" style="color:var(--red)">${ic('logout')}<span class="grow">Sair e limpar dados deste aparelho</span></button>
    <p class="muted" style="text-align:center;margin-top:18px">${CONFIG.clinica}<br>versão 1.0</p>
  </main>${nav('perfil')}`;
}

/* ---------------- Roteador ---------------- */
function render() {
  const [path, qs] = (location.hash.slice(1) || '/inicio').split('?');
  const params = new URLSearchParams(qs || '');
  const [, r, id] = path.split('/');
  const screens = {
    inicio: scrInicio, agendar: () => scrAgendar(params), agendamentos: scrAgendamentos,
    agendamento: () => scrDetalhe(id), preparo: () => scrPreparo(params), resultados: scrResultados,
    financeiro: scrFinanceiro, perfil: scrPerfil, imc: scrImc, lia: scrLia, dependentes: scrDependentes, checkup: () => scrCheckup(params),
  };
  const prevRoute = $app.dataset.route;
  const mudou = prevRoute !== r || $app.dataset.id !== (id || '');
  clearInterval(carouselTimer);
  // mantém as animações contínuas do cabeçalho sem "pular" quando a tela é redesenhada
  document.documentElement.style.setProperty('--t0', `${-(performance.now() / 1000).toFixed(2)}s`);
  $app.innerHTML = (screens[r] || scrInicio)();
  $app.dataset.route = r; $app.dataset.id = id || '';
  if (mudou) {
    window.scrollTo(0, 0);
    $app.classList.remove('enter'); void $app.offsetWidth; $app.classList.add('enter');
    clearTimeout(enterTimer); enterTimer = setTimeout(() => $app.classList.remove('enter'), 900);
    countUp();
  }
  bindInputs();
  setupCarousel();
  vigiarFila();
  if (mudou) rolagem.nova(); else rolagem.atualizar();
  if (r === 'lia') liaRolar(false);
}
let enterTimer, carouselTimer;
function setupCarousel() {
  const c = document.getElementById('dicas');
  if (!c) return;
  const dots = [...document.querySelectorAll('#dicas-dots button')];
  const idx = () => Math.round(c.scrollLeft / c.firstElementChild.offsetWidth);
  c.addEventListener('scroll', () => { const i = idx(); dots.forEach((d, j) => d.classList.toggle('on', i === j)); }, { passive: true });
  let pausa = false;
  c.addEventListener('touchstart', () => { pausa = true; }, { passive: true });
  carouselTimer = setInterval(() => {
    if (pausa || document.hidden) return;
    const n = (idx() + 1) % c.children.length;
    c.scrollTo({ left: n * c.firstElementChild.offsetWidth, behavior: 'smooth' });
  }, 4000);
}
function bindInputs() {
  const busca = document.getElementById('busca');
  if (busca) {
    const res = document.getElementById('busca-res');
    busca.addEventListener('input', () => { res.innerHTML = buscaHTML(busca.value); });
    busca.addEventListener('keydown', (e) => { // Enter abre o primeiro resultado
      if (e.key !== 'Enter') return;
      const a = res.querySelector('a'); if (a) { e.preventDefault(); location.hash = a.getAttribute('href'); }
    });
  }
  const q = document.getElementById('q');
  if (q) q.addEventListener('input', () => { D.q = q.value; document.getElementById('sug').innerHTML = suggestHTML(); });
  const un = document.getElementById('un');
  if (un) un.addEventListener('change', () => { D.unidade = un.value; });
  ['peso', 'alt'].forEach((k) => {
    const r = document.getElementById(`imc-${k}-r`), n = document.getElementById(`imc-${k}-n`);
    if (!r) return;
    pintarRange(r);
    r.addEventListener('input', () => setImc(k, Number(r.value), 'r'));
    n.addEventListener('input', () => { const v = Number(n.value.replace(',', '.')); if (v) setImc(k, v, 'n'); });
    n.addEventListener('change', () => setImc(k, Number(n.value.replace(',', '.')) || (k === 'peso' ? S.imcPeso : S.imcAlt)));
  });
  if (document.getElementById('imc-res')) { imcGrupoAtual = -1; atualizarImc(true); }
  const ki = document.getElementById('kcal-idade');
  if (ki) {
    ki.addEventListener('input', () => { const v = Number(ki.value); if (v >= 10) setIdadeKcal(v); });
    ki.addEventListener('change', () => setIdadeKcal(Number(ki.value) || kcalDados().idade));
  }
  if (document.getElementById('kcal-total')) { kcalAnt = 0; atualizarKcal(); }
  const lf = document.getElementById('lia-form');
  if (lf) {
    const ta = document.getElementById('lia-in');
    const crescer = () => { ta.style.height = 'auto'; ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`; };
    ta.addEventListener('input', crescer);
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); liaEnviar(ta.value); } });
    lf.addEventListener('submit', (e) => { e.preventDefault(); liaEnviar(ta.value); });
  }
  const qr = document.getElementById('qres');
  if (qr) qr.addEventListener('input', () => { qRes = qr.value; document.getElementById('reslist').innerHTML = resultsList(); });
}
window.addEventListener('hashchange', render);

/* Indicador de "tem mais conteúdo abaixo": esfumado + botão com seta, some ao chegar no fim */
const rolagem = (() => {
  const fade = document.createElement('div'); fade.className = 'mais-fade'; fade.setAttribute('aria-hidden', 'true');
  const btn = document.createElement('button'); btn.className = 'mais-btn'; btn.type = 'button';
  btn.innerHTML = `<span class="mais-txt">Role para ver mais</span>${ic('chevD')}`;
  btn.setAttribute('aria-label', 'Rolar para ver mais conteúdo');
  document.body.append(fade, btn);
  let rolou = false, pedido = 0;
  btn.addEventListener('click', () => window.scrollBy({ top: Math.round(innerHeight * 0.7), behavior: 'smooth' }));
  function atualizar() {
    cancelAnimationFrame(pedido);
    pedido = requestAnimationFrame(() => {
      const el = document.scrollingElement;
      const falta = el.scrollHeight - (window.scrollY + innerHeight);
      const semNav = !document.querySelector('#app .nav') || $app.dataset.route === 'lia';
      const mostrar = !semNav && falta > 90 && !document.querySelector('.overlay');
      document.body.classList.toggle('tem-mais', mostrar);
      // depois da primeira rolagem, o botão vira só a setinha (sem o texto)
      if (window.scrollY > 60) rolou = true;
      btn.classList.toggle('so-seta', rolou);
    });
  }
  window.addEventListener('scroll', atualizar, { passive: true });
  window.addEventListener('resize', atualizar);
  // janelas (sheets) abrindo/fechando escondem/mostram o indicador
  new MutationObserver(atualizar).observe(document.body, { childList: true });
  return { atualizar, nova() { rolou = false; atualizar(); setTimeout(atualizar, 400); setTimeout(atualizar, 1000); } };
})();

/* ---------------- Ações ---------------- */
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const { act, id } = el.dataset;
  const keepScroll = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
  switch (act) {
    case 'back': go(el.dataset.to); break;
    case 'fechar': closeSheet(); break;
    case 'imc-step': {
      const k = el.dataset.k; const atual = k === 'peso' ? (S.imcPeso || 70) : (S.imcAlt || 165);
      setImc(k, Math.round((atual + Number(el.dataset.v)) * 2) / 2); break;
    }
    case 'saude-aba': if (imcAba !== el.dataset.a) { imcAba = el.dataset.a; render(); window.scrollTo(0, 0); } break;
    case 'kcal-sexo': kcalDados().sexo = el.dataset.s; save();
      document.querySelectorAll('[data-act="kcal-sexo"]').forEach((b) => b.classList.toggle('on', b === el)); atualizarKcal(); atualizarImc(); break;
    case 'kcal-atv': kcalDados().atv = Number(el.dataset.f); save();
      document.querySelectorAll('.atv').forEach((b) => b.classList.toggle('on', b === el)); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); atualizarKcal(); break;
    case 'kcal-idade': setIdadeKcal(kcalDados().idade + Number(el.dataset.v)); break;
    case 'imc-salvar': {
      const peso = S.imcPeso || 70, alt = S.imcAlt || 165;
      const v = Math.round(calcImc(peso, alt) * 10) / 10;
      S.imcHist = S.imcHist || [];
      const ult = S.imcHist[S.imcHist.length - 1];
      // evita duplicar sem querer (dois toques seguidos com os mesmos valores)
      if (ult && ult.peso === peso && ult.alt === alt && Date.now() - (ult.em || 0) < 60000) { toast('Essa medição já foi salva.', 'info'); break; }
      S.imcHist.push({ data: iso(today()), em: Date.now(), imc: v, peso, alt });
      S.imcHist = S.imcHist.slice(-60); save(); keepScroll();
      document.querySelector('.imc-chart')?.classList.add('grow-in');
      document.querySelector('.imc-med')?.classList.add('novo');
      toast(`IMC ${fmtNum(v)} salvo!`); break;
    }
    case 'imc-del': {
      S.imcHist.splice(Number(el.dataset.i), 1); save(); keepScroll(); toast('Medição apagada.', 'trash'); break;
    }
    case 'imc-limpar':
      sheet(`<h2>Apagar todas as medições?</h2><p class="muted">Isso remove as ${S.imcHist.length} medições salvas. Não dá para desfazer.</p>
        <button class="btn block outline-red" data-act="imc-limpar-ok">${ic('trash')} Apagar tudo</button>
        <button class="btn block ghost" style="margin-top:4px" data-act="fechar">Cancelar</button>`);
      break;
    case 'imc-limpar-ok': S.imcHist = []; save(); closeSheet(); keepScroll(); toast('Histórico apagado.', 'trash'); break;
    case 'dep-add': depFormSheet(); break;
    case 'dep-salvar': depSalvar(); break;
    case 'dep-ver': depVerSheet(id); break;
    case 'dep-remover': {
      const d = S.dependentes.find((x) => x.id === id);
      sheet(`<h2>Remover ${esc(d.nome.split(' ')[0])} do plano?</h2>
        <p>${esc(d.nome)} deixará de ter os benefícios do ${CONFIG.cartaoConsulta.nome}. Você pode adicionar de novo depois.</p>
        <button class="btn block outline-red" data-act="dep-remover-ok" data-id="${id}">Sim, remover</button>
        <button class="btn block ghost" data-act="fechar">Manter no plano</button>`);
      break;
    }
    case 'dep-remover-ok': S.dependentes = S.dependentes.filter((x) => x.id !== id); save(); closeSheet(); render(); toast('Dependente removido do plano.', 'trash'); break;
    case 'lia-sug': liaEnviar(el.dataset.t); break;
    case 'lia-limpar':
      if (!(S.lia || []).length) return;
      sheet(`<h2>Limpar conversa?</h2><p>As mensagens com a Lia serão apagadas deste aparelho.</p>
        <button class="btn block outline-red" data-act="lia-limpar-ok">Sim, limpar</button>
        <button class="btn block ghost" data-act="fechar">Cancelar</button>`);
      break;
    case 'lia-limpar-ok': S.lia = []; save(); closeSheet(); render(); toast('Conversa apagada.', 'trash'); break;
    case 'tema': mudarTema(el.dataset.t, e); break;
    case 'coracao':
      coracaoVivo = !coracaoVivo;
      el.classList.toggle('vivo', coracaoVivo); el.setAttribute('aria-pressed', coracaoVivo);
      if (coracaoVivo && navigator.vibrate) navigator.vibrate([40, 120, 40]);
      break;
    case 'tema-toggle': mudarTema(temaAtual() === 'dark' ? 'claro' : 'escuro', e); break;
    case 'ir': closeSheet(); if (location.hash !== el.dataset.to) go(el.dataset.to); else render(); break;
    case 'dica': {
      const c = document.getElementById('dicas');
      c.scrollTo({ left: Number(el.dataset.i) * c.firstElementChild.offsetWidth, behavior: 'smooth' }); break;
    }
    case 'notifs': {
      const n = notificacoes();
      sheet(`<h2>Notificações</h2>
        ${n.length ? `<div class="stagger fresh">${n.map((x) => `<a class="notif" href="${x.to}" data-act="fechar"><span class="l-ico">${ic(x.icon)}</span>
          <span class="grow"><b>${esc(x.t)}</b><br><small class="muted">${esc(x.d)}</small></span>${ic('chevR')}</a>`).join('')}</div>`
        : `<div class="empty">${ic('bell')}<p>Nenhuma notificação no momento.</p></div>`}`);
      break;
    }
    case 'detalhe': go('#/agendamento/' + id); break;
    case 'ck-sexo': S.sexos = S.sexos || {}; S.sexos[id] = el.dataset.s; save(); keepScroll(); break;
    case 'ck-ja-fiz': jaFizSheet(id, el.dataset.n); break;
    case 'ck-ja-fiz-ok': {
      const data = iso(new Date(Number(document.getElementById('ck-ano').value), Number(document.getElementById('ck-mes').value), 1));
      if (data > iso(today())) {
        document.getElementById('ck-data-aviso').textContent = 'Essa data ainda não chegou. Escolha um mês que já passou.';
        document.querySelector('.overlay .sheet')?.classList.remove('shake'); void document.querySelector('.overlay .sheet')?.offsetWidth;
        document.querySelector('.overlay .sheet')?.classList.add('shake'); break;
      }
      S.ckFeito = S.ckFeito || {}; S.ckFeito[id] = S.ckFeito[id] || {}; S.ckFeito[id][el.dataset.n] = data;
      save(); closeSheet(); keepScroll(); toast(`Anotado: ${MES_LONGO[parse(data).getMonth()].toLowerCase()} de ${parse(data).getFullYear()}.`);
      break;
    }
    case 'ck-ja-fiz-del': delete S.ckFeito?.[id]?.[el.dataset.n]; save(); closeSheet(); keepScroll(); toast('Data removida.', 'trash'); break;
    case 'checkin': { const a = S.appts.find((x) => x.id === id); if (a && estadoCheckin(a) === 'ok') checkinSheet(a); break; }
    case 'ci-pref': {
      const on = el.classList.toggle('done');
      el.querySelector('.box').innerHTML = on ? ic('check') : '';
      break;
    }
    case 'checkin-ok': {
      const a = S.appts.find((x) => x.id === id);
      if (!a || estadoCheckin(a) !== 'ok') { closeSheet(); break; }
      fazerCheckin(a, !!document.querySelector('.ci-pref.done'));
      navigator.vibrate?.([30, 40, 30]);
      if (location.hash !== '#/agendamento/' + id) go('#/agendamento/' + id); else render();
      successSheet('Check-in feito!', `Sua senha é<br><b class="ci-senha-ok">${a.checkin.senha}</b><br>Dirija-se à <b>${esc(a.checkin.sala)}</b> (${esc(a.checkin.andar)}) e aguarde ser chamado(a).`, 'Ver minha senha', '#/agendamento/' + id);
      break;
    }

    // agendar
    case 'tipo': D.tipo = el.dataset.t; D.nome = ''; D.q = ''; D.date = null; D.time = null; D.med = null;
      D.modo = D.tipo === 'exame' ? 'rapido' : null; D.medico = null; D.verCal = false; keepScroll(); break;
    case 'esp': D.nome = el.dataset.n; D.date = null; D.time = null; D.med = null; D.medico = null; D.verCal = false;
      D.modo = D.tipo === 'exame' ? 'rapido' : null; keepScroll(); popSame(el);
      if (D.tipo === 'consulta') rolarPara('modo'); break;
    case 'quem': D.paciente = id; keepScroll(); popSame(el); break;
    case 'modo':
      if (D.modo !== el.dataset.m) { D.modo = el.dataset.m; D.medico = null; D.date = null; D.time = null; D.med = null; D.verCal = false; }
      keepScroll(); popSame(el); rolarPara('alvo'); break;
    case 'medico': D.medico = id; D.med = null; D.date = null; D.time = null; keepScroll(); popSame(el); rolarPara('cal'); break;
    case 'quick': D.date = el.dataset.d; D.time = el.dataset.h; D.med = el.dataset.m; D.verCal = false; keepScroll(); popSame(el);
      document.querySelector('.resumo')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); break;
    case 'vercal': D.verCal = !D.verCal; D.date = null; D.time = null; D.med = null; keepScroll(); if (D.verCal) rolarPara('cal'); break;
    case 'mes': {
      D.vm += Number(el.dataset.n);
      if (D.vm < 0) { D.vm = 11; D.vy--; } if (D.vm > 11) { D.vm = 0; D.vy++; }
      keepScroll(); break;
    }
    case 'dia': D.date = el.dataset.d; D.time = null; D.med = null; keepScroll(); popSame(el);
      document.querySelector('.slots')?.classList.add('stagger', 'fresh'); break;
    case 'hora': D.time = el.dataset.h; D.med = el.dataset.m; keepScroll(); popSame(el); break;
    case 'confirmar':
      if (!D.nome) return toast('Escolha a especialidade ou exame.');
      confirmarSheet(); break;
    case 'salvar-agend': salvarAgendamento(); break;

    // agendamentos
    case 'aba': abaAg = el.dataset.a; render(); break;
    case 'reagendar': {
      const a = S.appts.find((x) => x.id === id);
      const futuro = a.status === 'agendado' && a.date >= iso(today());
      go(futuro ? '#/agendar?reagendar=' + id : `#/agendar?tipo=${a.tipo}&nome=${encodeURIComponent(a.nome)}${a.pacienteId ? `&paciente=${a.pacienteId}` : ''}`);
      break;
    }
    case 'cancelar': {
      const a = S.appts.find((x) => x.id === id);
      sheet(`<h2>Cancelar agendamento?</h2><p>${esc(a.nome)} em ${fmtDiaHora(a)}, unidade ${esc(a.unidade)}.</p>
        <button class="btn block outline-red" data-act="cancelar-ok" data-id="${id}">Sim, cancelar</button>
        <button class="btn block ghost" style="margin-top:4px" data-act="fechar">Manter agendamento</button>`);
      break;
    }
    case 'cancelar-ok': {
      const a = S.appts.find((x) => x.id === id);
      a.status = 'cancelado'; save(); closeSheet(); toast('Agendamento cancelado.'); render(); break;
    }

    // preparo
    case 'acc': abertoPrep = abertoPrep === id ? null : id; justOpened = abertoPrep; keepScroll(); break;
    case 'chk': {
      const arr = S.prep[id] || (S.prep[id] = []);
      arr[el.dataset.i] = !arr[el.dataset.i]; save(); keepScroll(); popSame(el);
      const p = PREPAROS.find((x) => x.id === id);
      if (arr.filter(Boolean).length === p.itens.length && arr[el.dataset.i]) toast(`Preparo de ${p.nome} completo!`);
      break;
    }
    case 'prep-full': {
      const p = PREPAROS.find((x) => x.id === id);
      sheet(`<h2>Preparo – ${p.nome}</h2>${p.texto}
        <p><b>Sempre leve:</b> documento com foto, carteirinha/cartão consulta e pedido médico.</p>
        <button class="btn block" data-act="leitura" data-id="${id}">Li e entendi</button>`);
      break;
    }
    case 'leitura': {
      const arr = S.prep[id] || (S.prep[id] = []); arr[0] = true; arr[1] = true;
      save(); closeSheet(); keepScroll(); toast('Leitura confirmada.'); break;
    }

    // resultados
    case 'res-ver': sheet(resultadoDoc(S.results.find((r) => r.id === id)) + '<button class="btn block" data-act="fechar">Fechar</button>'); break;
    case 'res-pdf': {
      const r = S.results.find((x) => x.id === id);
      const w = window.open('', '_blank');
      if (!w) return toast('Permita pop-ups para baixar o PDF.');
      w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(r.nome)}</title>
        <style>body{font-family:system-ui,sans-serif;padding:32px;color:#15241a}h1{color:#0b5d2a}td{padding:6px 12px 6px 0}</style></head>
        <body><h1>${esc(CONFIG.clinica)}</h1><h2>${esc(r.nome)}</h2><table>
        <tr><td><b>Paciente</b></td><td>${esc(S.user.nome + ' ' + S.user.sobrenome)}</td></tr>
        <tr><td><b>CPF</b></td><td>${esc(S.user.cpf)}</td></tr>
        <tr><td><b>Data da coleta</b></td><td>${fmtLongo(r.coleta)}</td></tr></table>
        <p><i>Documento de demonstração.</i></p><script>window.print()<\/script></body></html>`);
      w.document.close();
      break;
    }
    case 'res-share': {
      const r = S.results.find((x) => x.id === id);
      const text = `Resultado de ${r.nome} – ${CONFIG.clinica}`;
      try {
        if (navigator.share) await navigator.share({ title: r.nome, text });
        else { await navigator.clipboard.writeText(text); toast('Copiado para a área de transferência.'); }
      } catch { /* usuário cancelou */ }
      break;
    }

    // financeiro
    case 'pagar': pagMetodo = 'Pix'; pagDestino = null; pagarSheet(id); break;
    case 'pagar-pos': pagMetodo = 'Pix'; pagDestino = '#/agendamento/' + id; pagarSheet(id); break;
    case 'pagar-cartao': pagMetodo = 'Pix'; pagarSheet('cartao'); break;
    case 'metodo': pagMetodo = el.dataset.m; pagarSheet(el.dataset.alvo, true); break;
    case 'copiar-pix': {
      const t = document.querySelector('.code')?.textContent || '';
      try { await navigator.clipboard.writeText(t); toast('Código Pix copiado!'); } catch { toast('Não foi possível copiar.'); }
      break;
    }
    case 'confirmar-pag': confirmarPagamento(el.dataset.alvo); break;
    case 'historico':
      sheet(`<h2>Histórico de pagamentos</h2>
        ${S.pagamentos.length ? S.pagamentos.map((p) => `<div class="kv"><span>${esc(p.desc)}<br><small>${fmtDia(p.data)} · ${esc(p.metodo)}</small></span><span>${money(p.valor)}</span></div>`).join('')
        : '<p class="muted">Nenhum pagamento ainda.</p>'}
        <button class="btn block" data-act="fechar">Fechar</button>`);
      break;
    case 'formas':
      sheet(`<h2>Formas de pagamento</h2>
        <div class="opt">${ic('pix')}<span class="grow">Pix<br><small class="muted">Aprovação imediata</small></span></div>
        <div class="opt">${ic('card')}<span class="grow">Cartão de crédito<br><small class="muted">Visa, Master, Elo</small></span></div>
        <div class="opt">${ic('card')}<span class="grow">Cartão de débito</span></div>
        <div class="opt">${ic('users')}<span class="grow">Na recepção<br><small class="muted">Dinheiro ou cartão no dia do atendimento</small></span></div>
        <button class="btn block" data-act="fechar">Fechar</button>`);
      break;

    // ajuda / perfil
    case 'ajuda':
      sheet(`<h2>Fale com a equipe</h2><p class="muted">Atendimento de segunda a sábado.</p>
        <a class="opt" href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">${ic('msg')}<span class="grow">WhatsApp</span>${ic('chevR')}</a>
        <a class="opt" href="tel:${CONFIG.telefone}">${ic('phone')}<span class="grow">Ligar para a clínica</span>${ic('chevR')}</a>
        <button class="btn block ghost" data-act="fechar">Fechar</button>`);
      break;
    case 'notif':
      S.notif = !S.notif; save();
      if (S.notif && 'Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch { /* ignore */ } }
      keepScroll(); toast(S.notif ? 'Lembretes ativados.' : 'Lembretes desativados.'); break;
    case 'editar': {
      const u = S.user;
      sheet(`<h2>Editar dados</h2>
        <label class="label">Nome</label><div class="field"><input id="e-nome" value="${esc(u.nome)}"></div>
        <label class="label">Sobrenome</label><div class="field"><input id="e-sob" value="${esc(u.sobrenome)}"></div>
        <label class="label">Data de nascimento</label><div class="field"><input id="e-nasc" type="date" max="${iso(today())}" value="${esc(u.nasc || '')}"></div>
        <label class="label">Telefone</label><div class="field"><input id="e-tel" type="tel" value="${esc(u.tel)}"></div>
        <label class="label">E-mail</label><div class="field"><input id="e-mail" type="email" value="${esc(u.email)}"></div>
        <button class="btn block" data-act="salvar-perfil">Salvar</button>`);
      break;
    }
    case 'salvar-perfil': {
      const v = (i) => document.getElementById(i).value.trim();
      if (!v('e-nome')) return toast('Informe o nome.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v('e-nasc')) || v('e-nasc') > iso(today())) return toast('Informe uma data de nascimento válida.', 'info');
      Object.assign(S.user, { nome: v('e-nome'), sobrenome: v('e-sob'), nasc: v('e-nasc'), tel: v('e-tel'), email: v('e-mail') });
      save(); closeSheet(); toast('Dados atualizados.'); render(); break;
    }
    case 'privacidade':
      sheet(`<h2>Privacidade</h2><p>Seus dados de saúde são tratados conforme a Lei Geral de Proteção de Dados (LGPD). Nesta versão, as informações ficam salvas apenas neste aparelho.</p>
        <button class="btn block" data-act="fechar">Entendi</button>`);
      break;
    case 'reset':
      sheet(`<h2>Sair e limpar dados?</h2><p>Os dados salvos neste aparelho serão apagados.</p>
        <button class="btn block outline-red" data-act="reset-ok">Sim, limpar</button>
        <button class="btn block ghost" data-act="fechar">Cancelar</button>`);
      break;
    case 'reset-ok':
      try { localStorage.removeItem(KEY); } catch { /* ignore */ }
      S = seed(); save(); closeSheet(); D = null; go('#/inicio'); render(); toast('Dados reiniciados.'); break;
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
/* Carteirinha em 3D: toque vira (frente/verso), arrastar para os lados gira, mouse por cima inclina */
let giro = null; // { el, x0, y0, ang0, arrastou }
const angDe = (el) => Number(el.dataset.ang || 0);
function posicionar(el, ang, inclX = 0, inclY = 0, rapido = false) {
  el.classList.toggle('mexendo', rapido);
  el.style.transform = `rotateY(${ang + inclY}deg) rotateX(${inclX}deg)${rapido ? ' scale(1.03)' : ''}`;
}
function fixar(el, ang) {
  el.dataset.ang = ang;
  posicionar(el, ang);
  const verso = Math.round(ang / 180) % 2 !== 0;
  el.setAttribute('aria-label', el.getAttribute('aria-label').replace(/Toque para .*$/, verso ? 'Toque para ver a frente.' : 'Toque para virar e ver o verso.'));
  el.querySelector('.cart-frente')?.setAttribute('aria-hidden', String(verso));
  el.querySelector('.cart-verso')?.setAttribute('aria-hidden', String(!verso));
}
function brilho(el, e) {
  const r = el.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  el.style.setProperty('--gx', `${x * 100}%`); el.style.setProperty('--gy', `${y * 100}%`);
  return { x, y };
}
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest?.('.cart3d'); if (!el || e.button > 0) return;
  giro = { el, x0: e.clientX, y0: e.clientY, ang0: angDe(el), arrastou: false };
  brilho(el, e);
});
document.addEventListener('pointermove', (e) => {
  if (giro) {
    const dx = e.clientX - giro.x0, dy = e.clientY - giro.y0;
    if (!giro.arrastou && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { giro.arrastou = true; giro.el.classList.add('arrastando'); }
    if (giro.arrastou) { brilho(giro.el, e); posicionar(giro.el, giro.ang0 + dx * 0.7, Math.max(-10, Math.min(10, -dy * 0.15)), 0, true); }
    return;
  }
  if (e.pointerType !== 'mouse') return;
  const el = e.target.closest?.('.cart3d'); if (!el) return;
  const { x, y } = brilho(el, e); // mouse por cima: inclinação leve
  const verso = Math.round(angDe(el) / 180) % 2 !== 0;
  posicionar(el, angDe(el), (0.5 - y) * 16, (x - 0.5) * 20 * (verso ? -1 : 1), true);
});
document.addEventListener('pointerup', (e) => {
  if (!giro) return;
  const { el, x0, ang0, arrastou } = giro; giro = null;
  el.classList.remove('arrastando');
  if (!arrastou) return fixar(el, ang0 + 180); // toque: vira
  const atual = ang0 + (e.clientX - x0) * 0.7;
  fixar(el, Math.round(atual / 180) * 180); // solta: encaixa na face mais próxima
});
document.addEventListener('pointercancel', () => { if (giro) { fixar(giro.el, Math.round(angDe(giro.el) / 180) * 180); giro.el.classList.remove('arrastando'); giro = null; } });
document.addEventListener('pointerout', (e) => {
  const el = e.target.closest?.('.cart3d');
  if (el && !giro && !el.contains(e.relatedTarget)) fixar(el, angDe(el));
});
document.addEventListener('keydown', (e) => {
  const el = e.target.closest?.('.cart3d');
  if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fixar(el, angDe(el) + 180); }
});

// máscara de CPF no cadastro de dependente
document.addEventListener('input', (e) => {
  if (e.target.id !== 'dep-cpf') return;
  const d = e.target.value.replace(/\D/g, '').slice(0, 11);
  e.target.value = d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
});

/* Efeito "ripple" ao tocar */
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.btn, .tile, .list-btn, .slot, .chip, .opt, .seg button, .pill-btn, .acc-h, .next-card, .notif, .alert-bar, .modo, .quick, .doc');
  if (!el || el.disabled) return;
  const r = el.getBoundingClientRect(); const s = Math.max(r.width, r.height) * 2;
  const w = document.createElement('span');
  w.className = 'ripple';
  w.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  el.appendChild(w); setTimeout(() => w.remove(), 600);
});

/* Abertura: o vídeo toca toda vez que o app abre (só pula logo depois do login/cadastro, que já mostrou) */
// agora = true: começa a contar já (ex.: voltou para o app). Dentro da casca Android, ao abrir,
// espera a casca terminar de carregar (ela chama reiniciarAbertura) para o vídeo aparecer desde o início.
function mostrarAbertura(agora) {
  let el = document.getElementById('splash');
  if (!el) {
    el = document.createElement('div'); el.id = 'splash'; el.className = 'splash-video'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<video id="splashVideo" src="abertura.mp4" muted playsinline preload="auto"></video>';
    document.body.appendChild(el);
  }
  const video = el.querySelector('video');
  let fim = false;
  const terminar = () => {
    if (fim) return; fim = true;
    el.classList.add('hide');
    setTimeout(() => { video.pause(); el.remove(); }, 500);
  };
  let tm;
  const agendar = (ms) => { clearTimeout(tm); tm = setTimeout(terminar, ms); };
  const naCasca = !!window.ReactNativeWebView && !agora;
  agendar(naCasca ? 9000 : 6000);              // segurança: nunca trava a tela
  if (!naCasca) video.addEventListener('playing', () => agendar(2200), { once: true });
  window.reiniciarAbertura = () => {           // a casca terminou de carregar: toca do começo
    if (fim) return;
    try { video.currentTime = 0; } catch { /* ignore */ }
    const q = video.play(); if (q && q.catch) q.catch(() => {});
    agendar(2400);
  };
  video.addEventListener('error', terminar);   // se o vídeo não carregar, entra direto
  el.addEventListener('click', terminar);      // tocar na tela pula a abertura
  try { video.currentTime = 0; } catch { /* ignore */ }
  const p = video.play(); if (p && p.catch) p.catch(() => {});
}
window.mostrarAbertura = mostrarAbertura;      // a casca Android chama ao voltar para o app depois de um tempo
{
  let pular = false;
  try { pular = sessionStorage.getItem('psfp-pula-abertura') === '1'; sessionStorage.removeItem('psfp-pula-abertura'); } catch { /* ignore */ }
  if (pular) document.getElementById('splash')?.remove(); else mostrarAbertura();
}

render();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
