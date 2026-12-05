# App Policlínica São Francisco de Paula

App para celular (PWA): abre no navegador e pode ser instalado na tela inicial como um aplicativo.

## Testar
1. No computador: `npm install` (só na primeira vez) e depois `npm start`
2. Abra `http://localhost:5173` — ou, no celular (mesma Wi-Fi), o endereço "No celular" que aparece no terminal.
3. Instalar no celular: Android/Chrome → menu ⋮ → **Instalar app**; iPhone/Safari → Compartilhar → **Adicionar à Tela de Início**.

> A instalação e o modo offline exigem HTTPS quando o app estiver publicado (ex.: Netlify, Vercel, GitHub Pages — basta enviar esta pasta).

## Telas
Início · Agendar (consulta/exame, calendário, horários) · Meus agendamentos (detalhes, reagendar, cancelar) ·
Preparo de exames (checklists) · Resultados (visualizar, PDF, compartilhar) · Financeiro (cartão consulta, pendências, histórico) · Perfil.

## Lia (assistente virtual com IA)
A Lia funciona em dois modos:
- **Com IA (Claude):** conversa livre, conhece os agendamentos, pagamentos e resultados do paciente e sugere botões para as telas do app.
- **Modo básico:** respostas prontas para as dúvidas mais comuns. É usado automaticamente quando não há chave da API ou internet.

Para ativar a IA:
1. Crie uma chave em https://console.anthropic.com (menu API Keys).
2. Copie `.env.example` para `.env` e cole a chave em `ANTHROPIC_API_KEY=`.
3. Reinicie com `npm start` — o terminal mostra "Lia: IA ativada (Claude)".

A chave fica só no servidor (arquivo `.env`), nunca vai para o celular. Cada mensagem tem custo de uso da API (cobrado pela Anthropic).
As instruções da Lia (tom, limites, emergências) ficam em `server.js`, na constante `SISTEMA`.

## Personalizar
No topo de `app.js`, bloco `CONFIG`: unidades, WhatsApp, telefone, valores das consultas/exames, valor do cartão consulta e horários.

## Limitações desta versão
- Dados ficam salvos **apenas no aparelho** (localStorage), com dados de exemplo.
- Pagamentos, Pix e laudos são **simulados**. Para uso real é preciso um servidor/backend
  (login do paciente, agenda real, integração com gateway de pagamento e sistema de laudos).

## Testar como app no celular (Expo Go)

A pasta `celular/` tem um projeto Expo que abre este app dentro de uma "casca" de aplicativo nativo.

1. Instale o **Expo Go** no celular (Play Store / App Store). O celular e o computador precisam estar na **mesma rede Wi-Fi**.
2. Primeira vez: `cd celular` e `npm install`.
3. Terminal 1, na pasta do app: `npm start` (servidor do app, porta 5173).
4. Terminal 2, na pasta do app: `npm run celular` (servidor do Expo). Vai aparecer um **QR code**.
5. Android: abra o Expo Go e leia o QR code. iPhone: leia o QR code com a câmera.

Se aparecer "Não consegui abrir o app": confira se o `npm start` está rodando e, no Windows, permita o **Node.js** no Firewall para **redes privadas**.
Se o Expo não conectar (rede da empresa, Wi-Fi com isolamento), use `npx expo start --tunnel` dentro de `celular/` e coloque em `celular/app.json` → `extra.appUrl` um endereço que o celular alcance.
Emulador no computador: instale o Android Studio, crie um aparelho virtual e aperte **a** no terminal do Expo.

## APK (Android)
O arquivo `apk/PoliclinicaSFP.apk` é a casca Android pronta para instalar.
Ela abre o app pelo endereço de `celular/app.json` → `extra.appUrl`. Com esse campo vazio, ela procura o computador
em `http://10.0.2.2:5173/`, que só funciona no **emulador** do Android Studio com o `npm start` rodando.
Para instalar num celular de verdade, publique o app (pasta raiz) num endereço HTTPS, coloque esse endereço em
`extra.appUrl` e gere o APK de novo: `cd celular/android` e `gradlew assembleRelease`
(o resultado fica em `celular/android/app/build/outputs/apk/release/app-release.apk`).

Antes de publicar para pacientes, mude `DEMO_MODE` para `false` em `entrar.js` (esconde a conta de teste).
