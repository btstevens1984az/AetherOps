import "./app.css";
import { CONTEXT_ACTIONS, MENUS, SECTIONS, allActions } from "./catalog.js";
import { checkHost, runAction } from "./demo-engine.js";
import { THEMES } from "./themes.js";

const STORAGE = {
  theme: "aetherops.theme",
  settings: "aetherops.settings",
  fleet: "aetherops.fleet.sample",
};

const DEFAULT_SETTINGS = {
  confirmDestructive: true,
  density: "comfortable",
  fontSize: 14,
  showBanner: true,
};

const DANGEROUS = new Set(["restart", "shutdown", "proc-terminate", "svc-stop", "svc-restart", "rdp-disable"]);
const ACTIONS = new Map(allActions().map((action) => [action.id, action]));

const state = {
  section: "general",
  computer: "DC01",
  theme: localStorage.getItem(STORAGE.theme) || "ion",
  settings: { ...DEFAULT_SETTINGS, ...readJson(STORAGE.settings, {}) },
  fleet: readJson(STORAGE.fleet, ["DC01", "FILE01", "SQL01", "WS01", "WS02", "LAP01"]),
  status: null,
  output: {
    title: "Ready",
    kind: "text",
    text: "Select a target, run Check, then open any tab. Every original console action is here, plus Domain Scripts.",
  },
  log: [],
  fields: {
    service: "WinRM",
    process: "notepad.exe",
    port: "80",
    query: "error",
    command: "hostname",
    description: "",
    sydiFormat: "DOC",
    sydiArgs: "-wabefghipPqrsu -racdklp",
    calcIp: "192.0.2.10",
    calcPrefix: "24",
    pingParam: "-t",
    pathpingParam: "-n",
    tracertParam: "-d",
  },
  menuOpen: null,
  palette: false,
  paletteQuery: "",
  confirm: null,
  context: null,
  toast: "",
  liveApi: null,
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function persist() {
  localStorage.setItem(STORAGE.theme, state.theme);
  localStorage.setItem(STORAGE.settings, JSON.stringify(state.settings));
  localStorage.setItem(STORAGE.fleet, JSON.stringify(state.fleet));
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.style.fontSize = `${state.settings.fontSize}px`;
}

function nowStamp() {
  return new Date().toLocaleString("en-US", { timeZone: "UTC", hour12: false }) + " UTC";
}

function addLog(message) {
  state.log.unshift(`${nowStamp()}  ${message}`);
  state.log = state.log.slice(0, 80);
}

function validComputer(name) {
  return /^[A-Za-z0-9._-]{1,63}$/.test(name);
}

function currentSection() {
  return SECTIONS.find((s) => s.id === state.section) || SECTIONS[0];
}

function actionLabel(id) {
  return ACTIONS.get(id)?.label || id;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderOutput(result) {
  if (result.kind === "table") {
    const head = result.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join("");
    const body = result.rows
      .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(String(cell))}</td>`).join("")}</tr>`)
      .join("");
    return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }
  return `<pre>${escapeHtml(result.text || "")}</pre>`;
}

function fieldsForSection(sectionId) {
  if (sectionId === "processes") {
    return `<div class="fields"><label>Process name<input data-field="process" value="${escapeHtml(state.fields.process)}" /></label></div>`;
  }
  if (sectionId === "services") {
    return `<div class="fields"><label>Service name<input data-field="service" value="${escapeHtml(state.fields.service)}" /></label></div>`;
  }
  if (sectionId === "network" || sectionId === "tools") {
    return `<div class="fields">
      <label>Port<input data-field="port" value="${escapeHtml(state.fields.port)}" /></label>
      <label>Ping params<input data-field="pingParam" value="${escapeHtml(state.fields.pingParam)}" /></label>
      <label>PathPing params<input data-field="pathpingParam" value="${escapeHtml(state.fields.pathpingParam)}" /></label>
      <label>Tracert params<input data-field="tracertParam" value="${escapeHtml(state.fields.tracertParam)}" /></label>
      <label>IP calculator address<input data-field="calcIp" value="${escapeHtml(state.fields.calcIp)}" /></label>
      <label>Prefix<input data-field="calcPrefix" value="${escapeHtml(state.fields.calcPrefix)}" /></label>
      <label>SYDI format<select data-field="sydiFormat"><option ${state.fields.sydiFormat === "DOC" ? "selected" : ""}>DOC</option><option ${state.fields.sydiFormat === "XML" ? "selected" : ""}>XML</option></select></label>
      <label>SYDI arguments<input data-field="sydiArgs" value="${escapeHtml(state.fields.sydiArgs)}" /></label>
    </div>`;
  }
  if (sectionId === "events" || sectionId === "domain") {
    return `<div class="fields">
      <label>Search / query<input data-field="query" value="${escapeHtml(state.fields.query)}" /></label>
      <label>Description<input data-field="description" value="${escapeHtml(state.fields.description)}" placeholder="New computer description" /></label>
    </div>`;
  }
  if (sectionId === "general" || sectionId === "computer") {
    return `<div class="fields">
      <label>Send command<input data-field="command" value="${escapeHtml(state.fields.command)}" /></label>
      <label>Description<input data-field="description" value="${escapeHtml(state.fields.description)}" placeholder="New computer description" /></label>
    </div>`;
  }
  return "";
}

function renderSettings() {
  return `
    <div class="panel-head"><div><h2>Settings</h2><div class="muted">Pick a theme, then tune confirmations and inventory.</div></div></div>
    <div class="theme-grid">
      ${THEMES.map(
        (theme) => `<button class="theme-card ${state.theme === theme.id ? "active" : ""}" data-pick-theme="${theme.id}">
          <div class="swatches">${theme.swatch.map((c) => `<i style="background:${c}"></i>`).join("")}</div>
          <strong>${theme.name}</strong>
          <div class="muted">${theme.blurb}</div>
        </button>`
      ).join("")}
    </div>
    <div class="settings-grid">
      <label class="theme-card">Confirm destructive actions
        <select data-setting="confirmDestructive">
          <option value="true" ${state.settings.confirmDestructive ? "selected" : ""}>On</option>
          <option value="false" ${!state.settings.confirmDestructive ? "selected" : ""}>Off</option>
        </select>
      </label>
      <label class="theme-card">Output size
        <input data-setting="fontSize" type="number" min="12" max="20" value="${state.settings.fontSize}" />
      </label>
      <label class="theme-card">Fleet inventory
        <textarea data-setting="fleet" rows="7">${state.fleet.join("\n")}</textarea>
      </label>
    </div>
  `;
}

function paletteItems() {
  const q = state.paletteQuery.toLowerCase();
  return allActions()
    .filter((a) => `${a.label} ${a.section} ${a.id}`.toLowerCase().includes(q))
    .slice(0, 20);
}

function renderPaletteList() {
  return paletteItems()
    .map((item) => `<button data-action="${item.id}">${escapeHtml(item.label)} <span class="muted">· ${escapeHtml(item.section)}</span></button>`)
    .join("");
}

function render() {
  applyTheme();
  persist();
  const section = currentSection();
  const status = state.status;
  document.getElementById("app").innerHTML = `
    <div class="shell">
      <aside class="rail">
        <div class="brand">
          <img src="/favicon.svg" alt="" />
          <div>
            <h1>AetherOps</h1>
            <p>Windows & domain console</p>
          </div>
        </div>
        <nav class="nav">
          ${SECTIONS.map((s) => `<button class="${s.id === state.section ? "active" : ""}" data-section="${s.id}">${s.label}</button>`).join("")}
        </nav>
        <div class="rail-foot">Sample fleet preview<br/>Ctrl+K command palette</div>
      </aside>
      <div class="main">
        <div class="topbar">
          <div class="target">
            <input id="computer" value="${escapeHtml(state.computer)}" list="fleet-list" />
            <datalist id="fleet-list">${state.fleet.map((c) => `<option value="${escapeHtml(c)}"></option>`).join("")}</datalist>
            <button class="btn primary" data-action="check">Check</button>
          </div>
          <div class="top-actions">
            ${MENUS.map(
              (menu) => `<div class="menu-wrap">
                <button class="btn" data-menu="${menu.id}">${menu.label}</button>
                ${
                  state.menuOpen === menu.id
                    ? `<div class="menu-pop">
                        ${menu.items.map((item) => `<button class="action" data-action="${item.id}">${item.label}</button>`).join("")}
                      </div>`
                    : ""
                }
              </div>`
            ).join("")}
            <button class="btn" data-open="palette">Palette</button>
            <button class="btn" data-open="context">Target menu</button>
          </div>
          <div class="chips">
            <div class="chip ${status ? (status.ping ? "ok" : "bad") : ""}">Ping: <b>${status ? (status.ping ? "OK" : "FAIL") : "—"}</b></div>
            <div class="chip ${status ? (status.permission ? "ok" : "bad") : ""}">Permission: <b>${status ? (status.permission ? "OK" : "FAIL") : "—"}</b></div>
            <div class="chip ${status ? (status.rdp === "OPEN" ? "ok" : "bad") : ""}">RDP: <b>${status ? status.rdp : "—"}</b></div>
            <div class="chip ${status ? (status.psremoting === "OPEN" ? "ok" : "warn") : ""}">PSRemoting: <b>${status ? status.psremoting : "—"}</b></div>
            <div class="chip">OS: <b>${status ? escapeHtml(status.os) : "—"}</b></div>
            <div class="chip">Uptime: <b>${status ? escapeHtml(status.uptime) : "—"}</b></div>
          </div>
        </div>
        ${state.settings.showBanner ? `<div class="banner">This hosted preview uses a labeled sample fleet so every button can be tried. On a Windows admin workstation, the same console is the operator surface for live remoting.</div>` : ""}
        <div class="workspace">
          <section class="panel">
            ${
              section.id === "settings"
                ? renderSettings()
                : `<div class="panel-head"><div><h2>${section.label}</h2><div class="muted">${section.hint}</div></div>
                    <input class="search" id="filter" placeholder="Filter actions" /></div>
                   <div class="groups">
                     ${fieldsForSection(section.id)}
                     ${section.groups
                       .map(
                         (group) => `<div class="group"><h3>${group.name}</h3><div class="actions">
                           ${group.actions
                             .map(
                               (action) => `<button class="action ${action.danger ? "danger" : ""}" data-action="${action.id}" data-danger="${action.danger ? "1" : "0"}" title="${escapeHtml(action.hint || action.label)}">
                                 ${action.label}${action.hint ? `<small>${action.hint}</small>` : ""}
                               </button>`
                             )
                             .join("")}
                         </div></div>`
                       )
                       .join("")}
                   </div>`
            }
          </section>
          <div class="side">
            <section class="panel">
              <div class="panel-head"><h2>${escapeHtml(state.output.title)}</h2>
                <div class="output-tools">
                  <button class="btn" data-open="copy">Clipboard</button>
                  <button class="btn" data-open="export">Export</button>
                  <button class="btn" data-open="clear">Clear</button>
                </div>
              </div>
              <div class="output" id="output">${renderOutput(state.output)}</div>
            </section>
            <section class="panel">
              <div class="panel-head"><h2>Fleet</h2></div>
              <div class="fleet">
                ${state.fleet
                  .map((name) => `<button class="${name === state.computer ? "active" : ""}" data-fleet="${escapeHtml(name)}"><span>${escapeHtml(name)}</span><span class="muted">select</span></button>`)
                  .join("")}
              </div>
            </section>
            <section class="panel">
              <div class="panel-head"><h2>Activity</h2></div>
              <div class="log">${state.log.map((line) => `<div>${escapeHtml(line)}</div>`).join("") || "No activity yet."}</div>
            </section>
          </div>
        </div>
      </div>
    </div>
    ${state.palette ? renderPalette() : ""}
    ${state.confirm ? renderConfirm() : ""}
    ${state.context ? renderContext() : ""}
    ${state.toast ? `<div class="toast">${escapeHtml(state.toast)}</div>` : ""}
  `;
  if (state.palette) document.getElementById("palette-input")?.focus();
}

function renderPalette() {
  return `<div class="modal-backdrop" data-close="palette"><div class="modal palette" data-stop>
    <h3>Command palette</h3>
    <input class="palette-input" id="palette-input" value="${escapeHtml(state.paletteQuery)}" placeholder="Jump to an action" />
    <div class="palette-list" id="palette-list">${renderPaletteList()}</div>
  </div></div>`;
}

function renderConfirm() {
  return `<div class="modal-backdrop"><div class="modal" data-stop>
    <h3>Confirm ${escapeHtml(state.confirm.label)}</h3>
    <p class="muted">This action changes ${escapeHtml(state.computer)}. Continue?</p>
    <div class="modal-actions">
      <button class="btn" data-open="cancel-confirm">Cancel</button>
      <button class="btn danger" data-open="run-confirm">Confirm</button>
    </div>
  </div></div>`;
}

function renderContext() {
  return `<div class="modal-backdrop" data-close="context"><div class="modal" data-stop>
    <h3>Target menu · ${escapeHtml(state.computer)}</h3>
    <div class="actions">${CONTEXT_ACTIONS.map((item) => `<button class="action" data-action="${item.id}">${item.label}</button>`).join("")}</div>
    <div class="modal-actions"><button class="btn" data-open="close-context">Close</button></div>
  </div></div>`;
}

function toast(message) {
  state.toast = message;
  render();
  setTimeout(() => {
    state.toast = "";
    render();
  }, 1600);
}

function syncInputs() {
  const computerInput = document.getElementById("computer");
  if (computerInput) state.computer = computerInput.value.trim().toUpperCase();
  document.querySelectorAll("[data-field]").forEach((el) => {
    state.fields[el.dataset.field] = el.value;
  });
}

async function execute(id, danger) {
  syncInputs();
  if (!validComputer(state.computer)) {
    toast("Enter a valid computer name.");
    return;
  }
  const label = actionLabel(id);
  if (danger && state.settings.confirmDestructive) {
    state.confirm = { id, label };
    render();
    return;
  }
  const result = await runLiveOrDemo(id);
  state.output = result;
  if (id === "check") {
    const sample = checkHost(state.computer);
    const cell = (name) => result.rows?.find((row) => row[0] === name)?.[1];
    state.status = {
      ping: cell("Ping") ? cell("Ping") === "OK" : sample.ping,
      permission: cell("Permission") ? cell("Permission") === "OK" : sample.permission,
      rdp: cell("RDP") || sample.rdp,
      psremoting: cell("PSRemoting") || sample.psremoting,
      os: cell("OS") || sample.os,
      uptime: cell("Uptime") || sample.uptime,
    };
  }
  addLog(id === "generate-password" ? `${state.computer} · Generated a password` : `${state.computer} · ${result.title}`);
  state.menuOpen = null;
  state.palette = false;
  state.context = null;
  state.confirm = null;
  render();
}

async function runLiveOrDemo(id) {
  if (state.liveApi !== false) {
    try {
      if (state.liveApi !== true) {
        const health = await fetch("/api/health");
        const type = health.headers.get("content-type") || "";
        if (health.ok && type.includes("application/json")) {
          const body = await health.json();
          state.liveApi = body.ok === true;
        } else {
          state.liveApi = false;
        }
      }
      if (state.liveApi) {
        const response = await fetch("/api/run", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id, computer: state.computer, ...state.fields }),
        });
        if (response.ok) return await response.json();
      }
    } catch {
      state.liveApi = false;
    }
  }
  return runAction(id, { computer: state.computer, ...state.fields });
}

function onAppClick(event) {
  const close = event.target.closest("[data-close]");
  if (close && !event.target.closest("[data-stop]")) {
    state.palette = false;
    state.context = null;
    render();
    return;
  }

  const section = event.target.closest("[data-section]");
  if (section) {
    state.section = section.dataset.section;
    state.menuOpen = null;
    render();
    return;
  }

  const menu = event.target.closest("[data-menu]");
  if (menu) {
    state.menuOpen = state.menuOpen === menu.dataset.menu ? null : menu.dataset.menu;
    render();
    return;
  }

  const theme = event.target.closest("[data-pick-theme]");
  if (theme) {
    state.theme = theme.dataset.pickTheme;
    addLog(`Theme set to ${state.theme}`);
    render();
    return;
  }

  const fleet = event.target.closest("[data-fleet]");
  if (fleet) {
    state.computer = fleet.dataset.fleet;
    state.status = null;
    render();
    return;
  }

  const action = event.target.closest("[data-action]");
  if (action) {
    execute(action.dataset.action, action.dataset.danger === "1" || DANGEROUS.has(action.dataset.action));
    return;
  }

  const open = event.target.closest("[data-open]");
  if (!open) return;
  const op = open.dataset.open;
  if (op === "palette") {
    state.palette = true;
    state.paletteQuery = "";
    render();
  }
  if (op === "context") {
    state.context = true;
    render();
  }
  if (op === "close-context" || op === "cancel-confirm") {
    state.context = null;
    state.confirm = null;
    render();
  }
  if (op === "run-confirm" && state.confirm) {
    const pending = state.confirm;
    state.confirm = null;
    execute(pending.id, false);
  }
  if (op === "clear") {
    state.output = { title: "Output", kind: "text", text: "" };
    render();
  }
  if (op === "copy") {
    const text = document.getElementById("output")?.innerText || "";
    navigator.clipboard.writeText(text).then(() => toast("Copied to clipboard"));
  }
  if (op === "export") {
    const blob = new Blob([document.getElementById("output")?.innerText || ""], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aetherops-${state.computer}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addLog(`${state.computer} · Exported output`);
    render();
  }
}

function onAppInput(event) {
  const field = event.target.closest("[data-field]");
  if (field) state.fields[field.dataset.field] = field.value;

  if (event.target.id === "filter") {
    const q = event.target.value.toLowerCase();
    document.querySelectorAll(".groups .action[data-action]").forEach((btn) => {
      btn.style.display = btn.textContent.toLowerCase().includes(q) ? "" : "none";
    });
  }

  if (event.target.id === "palette-input") {
    state.paletteQuery = event.target.value;
    const list = document.getElementById("palette-list");
    if (list) list.innerHTML = renderPaletteList();
  }
}

function onAppChange(event) {
  const setting = event.target.closest("[data-setting]");
  if (!setting) return;
  if (setting.dataset.setting === "confirmDestructive") state.settings.confirmDestructive = setting.value === "true";
  if (setting.dataset.setting === "fontSize") state.settings.fontSize = Number(setting.value) || 14;
  if (setting.dataset.setting === "fleet") {
    state.fleet = setting.value
      .split(/\s+/)
      .map((v) => v.trim().toUpperCase())
      .filter(Boolean);
  }
  render();
}

function onAppKeydown(event) {
  if (event.target.id === "computer" && event.key === "Enter") {
    state.computer = event.target.value.trim().toUpperCase();
    execute("ping", false);
  }
  if (event.target.id === "palette-input" && event.key === "Enter") {
    const first = paletteItems()[0];
    if (first) execute(first.id, DANGEROUS.has(first.id));
  }
}

function onAppContextMenu(event) {
  if (event.target.id !== "computer") return;
  event.preventDefault();
  state.computer = event.target.value.trim().toUpperCase();
  state.context = true;
  render();
}

const app = document.getElementById("app");
app.addEventListener("click", onAppClick);
app.addEventListener("input", onAppInput);
app.addEventListener("change", onAppChange);
app.addEventListener("keydown", onAppKeydown);
app.addEventListener("contextmenu", onAppContextMenu);

window.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    state.palette = true;
    state.paletteQuery = "";
    render();
  }
  if (event.key === "Escape") {
    state.palette = false;
    state.confirm = null;
    state.context = null;
    state.menuOpen = null;
    render();
  }
});

addLog("AetherOps console ready");
render();
