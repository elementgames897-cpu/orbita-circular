/* ============================================================
   ÓRBITA CIRCULAR — E1-C: PRIMEIRA INTERFACE FUNCIONAL
   ------------------------------------------------------------
   Este módulo:
   1. Renderiza a estação orbital em SVG (#station-svg).
   2. Popula o painel "Visão Geral" com dados estáticos.
   3. Implementa navegação entre os 7 painéis existentes.
   4. Fornece um sistema reutilizável de notificações.
   5. Configura os indicadores iniciais da HUD.
   Nenhuma mecânica econômica/produtiva é implementada aqui.
   ============================================================ */

/* ============================================================
   1. ESTADO E CONSTANTES
   ============================================================ */

const INITIAL_STATE = Object.freeze({
  credits: 25,
  research: 0,
  energyCurrent: 0,
  energyMax: 12,
  stage: 1,
});

const PANEL_TITLES = Object.freeze({
  machines: "Máquinas",
  inventory: "Estoque",
  research: "Pesquisas",
  contracts: "Contratos",
  expansion: "Expansão",
  settings: "Configurações",
});

const NOTIFICATION_DEFAULT_TIMEOUT = 4500;
const NOTIFICATION_FADE_MS = 300;

/* ============================================================
   2. UTILITÁRIOS DOM
   ============================================================ */

function qs(selector, root = document) {
  return root.querySelector(selector);
}

function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

/* ============================================================
   3. HUD — INDICADORES SUPERIORES
   ============================================================ */

function formatCredits(value) {
  return `${value} Cr`;
}

function formatResearch(value) {
  return `${value} DP`;
}

function formatEnergy(current, max) {
  return `${current} / ${max} kW`;
}

function formatStage(value) {
  return String(value);
}

function setCredits(value) {
  const el = qs("#stat-credits");
  if (el) el.textContent = formatCredits(value);
}

function setResearch(value) {
  const el = qs("#stat-research");
  if (el) el.textContent = formatResearch(value);
}

function setEnergy(current, max) {
  const el = qs("#stat-energy");
  if (el) el.textContent = formatEnergy(current, max);
}

function setStage(value) {
  const el = qs("#stat-stage");
  if (el) el.textContent = formatStage(value);
}

function initHud() {
  setCredits(INITIAL_STATE.credits);
  setResearch(INITIAL_STATE.research);
  setEnergy(INITIAL_STATE.energyCurrent, INITIAL_STATE.energyMax);
  setStage(INITIAL_STATE.stage);
}

/* ============================================================
   4. NOTIFICAÇÕES
   ============================================================ */

function notify(message, type = "info", options = {}) {
  const list = qs("#notifications-list");
  if (!list) return null;

  const item = document.createElement("li");
  item.dataset.type = type;
  item.textContent = message;
  list.appendChild(item);

  const timeout =
    typeof options.timeout === "number"
      ? options.timeout
      : NOTIFICATION_DEFAULT_TIMEOUT;

  if (timeout > 0) {
    window.setTimeout(() => {
      dismissNotification(item);
    }, timeout);
  }

  return item;
}

function dismissNotification(item) {
  if (!item || !item.isConnected) return;

  item.style.transition = `opacity ${NOTIFICATION_FADE_MS}ms ease`;
  item.style.opacity = "0";

  window.setTimeout(() => {
    if (item.isConnected) item.remove();
  }, NOTIFICATION_FADE_MS);
}

/* ============================================================
   5. NAVEGAÇÃO ENTRE PAINÉIS
   ============================================================ */

let currentTab = null;

function activateTab(tabName) {
  if (!tabName || tabName === currentTab) return;

  const panels = qsa(".panel");
  const sidebarTabs = qsa(".sidebar__item");
  const bottomTabs = qsa(".bottom-nav__item");

  panels.forEach((panel) => {
    const match = panel.dataset.panel === tabName;
    panel.hidden = !match;
    panel.classList.toggle("is-active", match);
  });

  sidebarTabs.forEach((tab) => {
    const match = tab.dataset.tab === tabName;
    tab.classList.toggle("is-active", match);
    tab.setAttribute("aria-selected", match ? "true" : "false");
  });

  bottomTabs.forEach((tab) => {
    const match = tab.dataset.tab === tabName;
    tab.classList.toggle("is-active", match);
    if (match) {
      tab.setAttribute("aria-current", "page");
    } else {
      tab.removeAttribute("aria-current");
    }
  });

  currentTab = tabName;
}

function initNavigation() {
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const tabEl = target.closest(".sidebar__item, .bottom-nav__item");
    if (!tabEl) return;

    const tabName = tabEl.dataset.tab;
    if (!tabName) return;

    event.preventDefault();
    activateTab(tabName);
  });
}

/* ============================================================
   6. CONTEÚDO DOS PAINÉIS
   ============================================================ */

function renderOverviewPanel() {
  const container = qs('[data-panel-content="overview"]');
  if (!container) return;

  container.innerHTML = `
    <section style="
      padding: var(--space-5);
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      margin-bottom: var(--space-5);
      box-shadow: var(--shadow-inset-top);
    ">
      <h3 style="
        font-size: var(--text-lg);
        font-weight: var(--weight-semibold);
        color: var(--text-primary);
        margin-bottom: var(--space-2);
        letter-spacing: var(--tracking-tight);
      ">Painel de Operação</h3>
      <p style="
        font-size: var(--text-sm);
        color: var(--text-secondary);
        line-height: var(--leading-loose);
      ">
        Estação Orbital Alcance-1 — posicionada em órbita baixa terrestre.
        Todos os sistemas estão em modo de espera, aguardando a
        inicialização das linhas de reciclagem.
      </p>
    </section>

    <div style="
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: var(--space-3);
      margin-bottom: var(--space-5);
    ">
      ${renderMetricCard("Produção", "Aguardando inicialização")}
      ${renderMetricCard("Máquinas operacionais", "0")}
      ${renderMetricCard("Capacidade de armazenamento", "100 unidades")}
      ${renderMetricCard("Geração energética", "12 kW")}
      ${renderMetricCard("Consumo energético", "0 kW")}
    </div>

    <button
      type="button"
      data-action="capture"
      style="
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--space-2);
        width: 100%;
        min-height: 56px;
        padding: var(--space-4) var(--space-6);
        background: linear-gradient(135deg, var(--cyan) 0%, #0ea5e9 100%);
        color: #0b111b;
        font-family: inherit;
        font-size: var(--text-md);
        font-weight: var(--weight-bold);
        letter-spacing: var(--tracking-wider);
        text-transform: uppercase;
        border: none;
        border-radius: var(--radius-md);
        box-shadow:
          0 6px 20px rgba(56, 189, 248, 0.28),
          var(--shadow-inset-top);
        cursor: pointer;
        transition: transform var(--trans-fast), box-shadow var(--trans-fast);
      "
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" />
        <line x1="12" y1="2" x2="12" y2="6" />
        <line x1="12" y1="18" x2="12" y2="22" />
        <line x1="2" y1="12" x2="6" y2="12" />
        <line x1="18" y1="12" x2="22" y2="12" />
      </svg>
      Capturar Sucata
    </button>
  `;
}

function renderMetricCard(label, value) {
  return `
    <div style="
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      padding: var(--space-3);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-inset-top);
    ">
      <span style="
        font-size: var(--text-xs);
        font-weight: var(--weight-medium);
        color: var(--text-secondary);
        text-transform: uppercase;
        letter-spacing: var(--tracking-wide);
        line-height: 1.2;
      ">${label}</span>
      <span style="
        font-size: var(--text-base);
        font-weight: var(--weight-semibold);
        color: var(--text-primary);
        line-height: 1.3;
        font-variant-numeric: tabular-nums;
      ">${value}</span>
    </div>
  `;
}

function renderPlaceholderPanel(panelName) {
  const container = qs(`[data-panel-content="${panelName}"]`);
  if (!container) return;

  const title = PANEL_TITLES[panelName] || panelName;

  container.innerHTML = `
    <div style="
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--space-3);
      padding: var(--space-12) var(--space-6);
      text-align: center;
      border: 1px dashed var(--border);
      border-radius: var(--radius-lg);
      background: var(--border-subtle);
    ">
      <span style="
        display: inline-block;
        padding: 4px var(--space-3);
        background: var(--bg-elevated);
        border: 1px solid var(--border);
        border-radius: var(--radius-full);
        font-size: var(--text-xs);
        font-weight: var(--weight-semibold);
        color: var(--cyan);
        text-transform: uppercase;
        letter-spacing: var(--tracking-wider);
        line-height: 1.4;
      ">Em breve</span>

      <h3 style="
        font-size: var(--text-lg);
        font-weight: var(--weight-semibold);
        color: var(--text-primary);
        letter-spacing: var(--tracking-tight);
        line-height: var(--leading-tight);
      ">Módulo de ${title}</h3>

      <p style="
        font-size: var(--text-sm);
        color: var(--text-secondary);
        max-width: 420px;
        line-height: var(--leading-loose);
      ">
        Este módulo será disponibilizado em uma próxima etapa do
        desenvolvimento da estação.
      </p>
    </div>
  `;
}

function initPanels() {
  renderOverviewPanel();

  ["machines", "inventory", "research", "contracts", "expansion", "settings"]
    .forEach(renderPlaceholderPanel);
}

/* ============================================================
   7. BOTÃO DE CAPTURA DE SUCATA
   ============================================================ */

function initCaptureButton() {
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const button = target.closest('[data-action="capture"]');
    if (!button) return;

    event.preventDefault();
    notify(
      "A captura de sucata estará disponível na próxima etapa.",
      "info"
    );
  });
}

/* ============================================================
   8. SVG DA ESTAÇÃO ORBITAL
   ============================================================ */

function renderStationSvg() {
  const svg = qs("#station-svg");
  if (!svg) return;

  svg.innerHTML = `
    <defs>
      <radialGradient id="earth-gradient" cx="50%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#1e40af" />
        <stop offset="35%" stop-color="#1d4ed8" />
        <stop offset="65%" stop-color="#0e7490" />
        <stop offset="100%" stop-color="#0c1445" />
      </radialGradient>

      <radialGradient id="earth-atmosphere" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45" />
        <stop offset="70%" stop-color="#38bdf8" stop-opacity="0.08" />
        <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
      </radialGradient>

      <linearGradient id="body-metallic" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#e6edf7" />
        <stop offset="45%" stop-color="#94a3b8" />
        <stop offset="100%" stop-color="#475569" />
      </linearGradient>

      <linearGradient id="panel-blue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38bdf8" />
        <stop offset="50%" stop-color="#1e40af" />
        <stop offset="100%" stop-color="#1e3a8a" />
      </linearGradient>

      <linearGradient id="module-metal" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#cbd5e1" />
        <stop offset="100%" stop-color="#475569" />
      </linearGradient>

      <radialGradient id="beacon-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.9" />
        <stop offset="50%" stop-color="#f59e0b" stop-opacity="0.3" />
        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
      </radialGradient>

      <pattern id="solar-cells" width="10" height="10" patternUnits="userSpaceOnUse">
        <path
          d="M 10 0 L 0 0 0 10"
          fill="none"
          stroke="#60a5fa"
          stroke-width="0.6"
          opacity="0.6"
        />
      </pattern>
    </defs>

    <!-- Estrelas de fundo -->
    <g opacity="0.85" fill="#e6edf7">
      <circle cx="30" cy="40" r="1" />
      <circle cx="380" cy="60" r="1.2" />
      <circle cx="60" cy="80" r="0.8" />
      <circle cx="340" cy="30" r="1" />
      <circle cx="120" cy="20" r="0.8" />
      <circle cx="280" cy="90" r="1" />
      <circle cx="50" cy="120" r="0.8" />
      <circle cx="370" cy="140" r="1.2" />
      <circle cx="15" cy="180" r="0.8" />
      <circle cx="390" cy="200" r="1" />
      <circle cx="90" cy="60" r="0.6" />
      <circle cx="310" cy="70" r="0.7" />
    </g>

    <!-- Terra ao fundo -->
    <g>
      <circle cx="200" cy="480" r="310" fill="url(#earth-atmosphere)" />
      <circle cx="200" cy="480" r="280" fill="url(#earth-gradient)" />
      <circle
        cx="200"
        cy="480"
        r="280"
        fill="none"
        stroke="#38bdf8"
        stroke-width="1.5"
        opacity="0.35"
      />
      <g opacity="0.28" fill="#e6edf7">
        <ellipse cx="120" cy="280" rx="55" ry="8" transform="rotate(-20 120 280)" />
        <ellipse cx="290" cy="320" rx="45" ry="6" transform="rotate(15 290 320)" />
        <ellipse cx="180" cy="355" rx="65" ry="5" transform="rotate(-5 180 355)" />
      </g>
    </g>

    <!-- Detritos espaciais (camada intermediária) -->
    <g opacity="0.6" fill="#8fa3bf">
      <circle cx="80" cy="230" r="1.5" />
      <rect x="330" y="120" width="3" height="2" transform="rotate(30 331 121)" />
      <circle cx="350" cy="250" r="1" />
      <rect x="50" y="250" width="2" height="2" />
      <circle cx="300" cy="205" r="1.2" />
    </g>

    <!-- Estação orbital -->
    <g>
      <!-- Painel solar esquerdo -->
      <g>
        <rect x="140" y="158" width="15" height="4" fill="#475569" />
        <rect
          x="30"
          y="140"
          width="115"
          height="40"
          rx="2"
          fill="url(#panel-blue)"
          stroke="#1e3a8a"
          stroke-width="1"
        />
        <rect
          x="30"
          y="140"
          width="115"
          height="40"
          rx="2"
          fill="url(#solar-cells)"
        />
        <line
          x1="30"
          y1="142"
          x2="145"
          y2="142"
          stroke="#60a5fa"
          stroke-width="1"
          opacity="0.7"
        />
      </g>

      <!-- Painel solar direito -->
      <g>
        <rect x="245" y="158" width="15" height="4" fill="#475569" />
        <rect
          x="255"
          y="140"
          width="115"
          height="40"
          rx="2"
          fill="url(#panel-blue)"
          stroke="#1e3a8a"
          stroke-width="1"
        />
        <rect
          x="255"
          y="140"
          width="115"
          height="40"
          rx="2"
          fill="url(#solar-cells)"
        />
        <line
          x1="255"
          y1="142"
          x2="370"
          y2="142"
          stroke="#60a5fa"
          stroke-width="1"
          opacity="0.7"
        />
      </g>

      <!-- Corpo principal (cilindro) -->
      <g>
        <rect
          x="145"
          y="145"
          width="110"
          height="30"
          rx="6"
          fill="url(#body-metallic)"
          stroke="#0f172a"
          stroke-width="1"
        />
        <line x1="170" y1="145" x2="170" y2="175" stroke="#475569" stroke-width="0.8" />
        <line x1="200" y1="145" x2="200" y2="175" stroke="#475569" stroke-width="0.8" />
        <line x1="230" y1="145" x2="230" y2="175" stroke="#475569" stroke-width="0.8" />
        <circle cx="200" cy="160" r="4.5" fill="#38bdf8" opacity="0.9" />
        <circle cx="200" cy="160" r="2" fill="#e6edf7" />
      </g>

      <!-- Módulos industriais superiores -->
      <g>
        <rect
          x="155"
          y="125"
          width="18"
          height="20"
          rx="2"
          fill="url(#module-metal)"
          stroke="#0f172a"
          stroke-width="0.8"
        />
        <circle cx="164" cy="135" r="2" fill="#22c55e" />

        <rect
          x="180"
          y="128"
          width="14"
          height="17"
          rx="2"
          fill="url(#module-metal)"
          stroke="#0f172a"
          stroke-width="0.8"
        />
        <line x1="183" y1="133" x2="191" y2="133" stroke="#475569" stroke-width="0.8" />

        <rect
          x="200"
          y="120"
          width="20"
          height="25"
          rx="2"
          fill="url(#module-metal)"
          stroke="#0f172a"
          stroke-width="0.8"
        />
        <circle cx="210" cy="130" r="6" fill="url(#beacon-glow)" opacity="0.7" />
        <circle cx="210" cy="130" r="2.5" fill="#f59e0b" />
      </g>

      <!-- Módulos industriais inferiores -->
      <g>
        <rect
          x="155"
          y="175"
          width="22"
          height="14"
          rx="2"
          fill="url(#module-metal)"
          stroke="#0f172a"
          stroke-width="0.8"
        />
        <rect
          x="182"
          y="175"
          width="16"
          height="16"
          rx="2"
          fill="url(#module-metal)"
          stroke="#0f172a"
          stroke-width="0.8"
        />
        <circle cx="190" cy="183" r="2" fill="#38bdf8" opacity="0.85" />
        <rect
          x="205"
          y="175"
          width="14"
          height="12"
          rx="2"
          fill="url(#module-metal)"
          stroke="#0f172a"
          stroke-width="0.8"
        />
        <rect
          x="222"
          y="175"
          width="18"
          height="14"
          rx="2"
          fill="url(#module-metal)"
          stroke="#0f172a"
          stroke-width="0.8"
        />
      </g>

      <!-- Antena principal (topo) -->
      <g>
        <line x1="200" y1="120" x2="200" y2="90" stroke="#8fa3bf" stroke-width="1.2" />
        <circle cx="200" cy="88" r="3" fill="#e6edf7" />
        <circle
          cx="200"
          cy="88"
          r="5"
          fill="none"
          stroke="#38bdf8"
          stroke-width="0.8"
          opacity="0.7"
        />

        <line x1="175" y1="125" x2="160" y2="95" stroke="#8fa3bf" stroke-width="0.8" />
        <circle cx="160" cy="94" r="1.5" fill="#f59e0b" />
      </g>

      <!-- Antena inferior -->
      <g>
        <line x1="200" y1="189" x2="200" y2="210" stroke="#8fa3bf" stroke-width="0.8" />
        <circle cx="200" cy="212" r="2" fill="#22c55e" />
      </g>

      <!-- Linhas tecnológicas decorativas -->
      <g
        opacity="0.5"
        stroke="#38bdf8"
        stroke-width="0.5"
        fill="none"
        stroke-linecap="round"
      >
        <path d="M 30 190 Q 80 210, 140 190" />
        <path d="M 260 190 Q 320 210, 370 190" />
      </g>
    </g>

    <!-- Detritos em primeiro plano -->
    <g opacity="0.75" fill="#8fa3bf">
      <circle cx="120" cy="255" r="1.5" />
      <rect x="280" y="270" width="3" height="2" transform="rotate(-20 281 271)" />
      <circle cx="100" cy="295" r="1" />
    </g>
  `;
}

/* ============================================================
   9. INICIALIZAÇÃO
   ============================================================ */

function init() {
  initHud();
  renderStationSvg();
  initPanels();
  initNavigation();
  initCaptureButton();
  activateTab("overview");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}