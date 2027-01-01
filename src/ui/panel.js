import { config, errorLogs, hooks, logError, sendLocal, escapeHtml, formatDate, checks, VERSION } from "../core.js";
import { snapshotCurrent } from "../aura.js";
import { saveData } from "../storage.js";
import { mountEditor } from "./editor.js";
import { mountWardrobe } from "./wardrobe.js";
import { mountCheats } from "./cheats.js";
import { mountHistory } from "./history.js";
import { mountRoom } from "./room.js";
import { makeDraggable } from "./drag.js";

export function mountPanel() {
    const style = document.createElement("style");
        style.textContent = `
            #chaos-aura-toggle {
                position: fixed; right: 16px; bottom: 16px; z-index: 100000;
                padding: 8px 12px; border-radius: 8px; border: 1px solid #6b7280;
                background: #111827; color: #f9fafb; font: 600 12px/1.2 sans-serif; cursor: pointer;
            }
            #chaos-aura-panel {
                position: fixed; right: 16px; bottom: 56px; z-index: 99999;
                width: 440px; max-height: 76vh; overflow: auto; display: none;
                border-radius: 10px; border: 1px solid #4b5563; background: #0f172a;
                color: #e5e7eb; font: 12px/1.4 sans-serif; padding: 12px; box-shadow: 0 12px 32px rgba(0,0,0,.5);
            }
            #chaos-aura-panel.open { display: block; }
            #chaos-aura-panel h3 { margin: 0 0 8px; font-size: 14px; display: flex; justify-content: space-between; cursor: move; }
            .ca-tabs { display: flex; gap: 6px; margin-bottom: 10px; }
            .ca-tab { flex: 1; padding: 6px; border: 1px solid #374151; background: #1f2937; color: #e5e7eb; border-radius: 6px; cursor: pointer; }
            .ca-tab.active { background: #2563eb; border-color: #3b82f6; }
            .ca-row { display: flex; gap: 6px; align-items: center; margin: 6px 0; flex-wrap: wrap; }
            .ca-card { border: 1px solid #334155; border-radius: 8px; padding: 8px; margin-bottom: 8px; background: #1e293b; }
            .ca-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
            .ca-panel-input, .ca-panel-textarea { width: 100%; box-sizing: border-box; background: #0f172a; color: #f8fafc; border: 1px solid #475569; border-radius: 5px; padding: 4px 6px; font-family: monospace; font-size: 11px; }
            .ca-btn { padding: 5px 8px; border-radius: 5px; border: 1px solid #475569; background: #334155; color: #f8fafc; cursor: pointer; font-size: 11px; }
            .ca-btn.primary { background: #16a34a; border-color: #22c55e; }
            .ca-btn.danger { background: #991b1b; border-color: #dc2626; }
            .ca-muted { color: #94a3b8; font-size: 11px; }
            .ca-log-item { border-bottom: 1px solid #334155; padding: 6px 0; font-family: monospace; font-size: 11px; word-break: break-word; }
            .ca-log-item:last-child { border-bottom: none; }
        `;
    document.head.appendChild(style);

    const root = document.createElement("div");
    root.id = "chaos-aura-overlay-root";
    const tabs = [["restraints", "Restraints"], ["wardrobe", "Wardrobe"], ["aura", "Aura"], ["cheats", "Cheats"], ["history", "History"], ["room", "Room"], ["errors", "Errors"]];
    root.innerHTML = `
        <button id="chaos-aura-toggle" type="button">RiftAura</button>
        <div id="chaos-aura-panel">
            <h3 id="ca-drag-handle"><span>RiftAura</span><button id="ca-close" class="ca-btn" type="button">X</button></h3>
            <div class="ca-tabs">${tabs.map(([id, label]) => `<button class="ca-tab" data-tab="${id}" id="ca-tab-${id}-btn" type="button">${label}</button>`).join("")}</div>
            ${tabs.map(([id]) => `<div id="ca-tab-${id}"></div>`).join("")}
        </div>`;
    document.body.appendChild(root);

    const $ = (id) => document.getElementById(id);
    const panel = $("chaos-aura-panel");
    const closeBtn = $("ca-close");
    const dragHandle = $("ca-drag-handle");
    const auraTab = $("ca-tab-aura");
    const errorsTab = $("ca-tab-errors");
    const errorsTabBtn = $("ca-tab-errors-btn");

        function updateErrorBadge() {
            if (errorsTabBtn) {
                errorsTabBtn.textContent = `Errors (${errorLogs.length})`;
                errorsTabBtn.style.borderColor = errorLogs.length ? "#ef4444" : "#374151";
            }
        }

        function renderErrorLogTab() {
            updateErrorBadge();
            if (!errorsTab) return;
            const listHtml = errorLogs.length
                ? errorLogs.map((e) => `
                    <div class="ca-log-item">
                        <div><strong>${escapeHtml(e.source)}</strong> <span class="ca-muted">${formatDate(e.time)}</span></div>
                        <div>${escapeHtml(e.message)}</div>
                        ${e.meta ? `<div class="ca-muted">meta: ${escapeHtml(JSON.stringify(e.meta))}</div>` : ""}
                    </div>
                `).join("")
                : `<div class="ca-muted">No errors recorded yet.</div>`;

            errorsTab.innerHTML = `
                <div class="ca-card">
                    <div class="ca-row">
                        <button class="ca-btn" id="ca-err-refresh" type="button">Refresh</button>
                        <button class="ca-btn" id="ca-err-copy" type="button">Copy JSON</button>
                        <button class="ca-btn danger" id="ca-err-clear" type="button">Clear</button>
                    </div>
                    <div style="max-height:320px;overflow:auto;">${listHtml}</div>
                </div>
            `;

            document.getElementById("ca-err-refresh").onclick = renderErrorLogTab;
            document.getElementById("ca-err-clear").onclick = () => {
                errorLogs.length = 0;
                renderErrorLogTab();
            };
            document.getElementById("ca-err-copy").onclick = async () => {
                const payload = JSON.stringify(errorLogs, null, 2);
                try {
                    await navigator.clipboard.writeText(payload);
                    sendLocal("[RiftAura] Error log copied to clipboard.");
                } catch (err) {
                    logError("clipboard.writeText", err);
                }
            };
        }
        hooks.onError = renderErrorLogTab;

        function renderAuraTab() {
            auraTab.innerHTML = `
                <div class="ca-card">
                    <div class="ca-row">
                        <label><input type="checkbox" id="ca-enabled" ${config.enabled ? "checked" : ""}> Enabled</label>
                        <label><input type="checkbox" id="ca-retrib" ${config.retribution ? "checked" : ""}> Retribution</label>
                    </div>
                    <div class="ca-row"><label><input type="checkbox" id="ca-ask" ${config.askBeforeKeeping ? "checked" : ""}> Ask before keeping (30s, then undo)</label></div>
                    <div class="ca-row"><button class="ca-btn" id="ca-checks" type="button">Copy check log</button></div>
                    <div class="ca-muted" style="max-height:120px;overflow:auto">${checks.map(escapeHtml).join("<br>") || "No incoming changes seen yet."}</div>
                    <strong>Triggers:</strong>
                    ${[["clothes", "Clothes Change"], ["items", "Items Change"], ["pose", "Pose Change"], ["magic", "Magic Cast (LSCG)"], ["scripts", "Scripts from others"]].map(([k, l]) =>
                        `<div class="ca-row"><label><input type="checkbox" data-trigger="${k}" ${config.triggers[k] ? "checked" : ""}> ${l}</label></div>`).join("")}
                    <div class="ca-row">
                        <label><input type="checkbox" id="ca-restraints" ${config.restraintsOnly ? "checked" : ""}> Ignore item changes that are not restraints</label>
                    </div>
                    <div class="ca-row">
                        <button class="ca-btn" id="ca-snap" type="button">Snapshot Now</button>
                        <span class="ca-muted">Whitelist: ${config.whiteList.join(", ") || "(none)"}</span>
                    </div>
                    <div class="ca-muted">Always deny (no asking): ${config.denyList.join(", ") || "(none)"}</div>
                    <div class="ca-row">
                        <input id="ca-dl-id" class="ca-panel-input" style="width:140px;" placeholder="MemberNumber">
                        <button class="ca-btn danger" id="ca-dl-add" type="button">Deny</button>
                        <button class="ca-btn" id="ca-dl-rem" type="button">Remove</button>
                    </div>
                    <div class="ca-row">
                        <input id="ca-wl-id" class="ca-panel-input" style="width:140px;" placeholder="MemberNumber">
                        <button class="ca-btn" id="ca-wl-add" type="button">Add</button>
                        <button class="ca-btn" id="ca-wl-rem" type="button">Remove</button>
                    </div>
                </div>
            `;
            document.getElementById("ca-enabled").onchange = (e) => { config.enabled = e.target.checked; if (config.enabled) snapshotCurrent(); saveData(); };
            document.getElementById("ca-retrib").onchange = (e) => { config.retribution = e.target.checked; saveData(); };
            document.getElementById("ca-checks").onclick = () => {
                const report = [`RiftAura ${VERSION}`, JSON.stringify(config), ...checks].join("\n");
                navigator.clipboard.writeText(report).catch((err) => logError("checks", err));
            };
            document.getElementById("ca-ask").onchange = (e) => { config.askBeforeKeeping = e.target.checked; snapshotCurrent(); saveData(); };
            document.getElementById("ca-restraints").onchange = (e) => { config.restraintsOnly = e.target.checked; saveData(); };
            auraTab.querySelectorAll("[data-trigger]").forEach((c) => {
                c.onchange = () => { config.triggers[c.dataset.trigger] = c.checked; snapshotCurrent(); saveData(); };
            });
            document.getElementById("ca-snap").onclick = () => { snapshotCurrent(); sendLocal("[RiftAura] Snapshotted."); };
            const editDeny = (add) => {
                const n = Number(document.getElementById("ca-dl-id").value);
                if (!Number.isInteger(n) || n <= 0) return;
                config.denyList = config.denyList.filter((x) => x !== n);
                if (add) {
                    config.denyList.push(n);
                    config.whiteList = config.whiteList.filter((x) => x !== n);
                }
                saveData();
                renderAuraTab();
            };
            document.getElementById("ca-dl-add").onclick = () => editDeny(true);
            document.getElementById("ca-dl-rem").onclick = () => editDeny(false);
            document.getElementById("ca-wl-add").onclick = () => {
                const n = Number(document.getElementById("ca-wl-id").value);
                if (Number.isInteger(n) && n > 0 && !config.whiteList.includes(n)) {
                    config.whiteList.push(n);
                    config.denyList = config.denyList.filter((x) => x !== n);
                }
                saveData();
                renderAuraTab();
            };
            document.getElementById("ca-wl-rem").onclick = () => {
                const n = Number(document.getElementById("ca-wl-id").value);
                config.whiteList = config.whiteList.filter((x) => x !== n);
                saveData();
                renderAuraTab();
            };
        }

    const render = {
        restraints: () => mountEditor($("ca-tab-restraints")),
        wardrobe: () => mountWardrobe($("ca-tab-wardrobe")),
        aura: renderAuraTab,
        cheats: () => mountCheats($("ca-tab-cheats")),
        history: () => mountHistory($("ca-tab-history")),
        room: () => mountRoom($("ca-tab-room")),
        errors: renderErrorLogTab
    };
    function show(active) {
        for (const [id] of tabs) {
            $(`ca-tab-${id}`).style.display = id === active ? "block" : "none";
            $(`ca-tab-${id}-btn`).classList.toggle("active", id === active);
        }
        render[active]();
    }
    let current = "restraints";
    for (const [id] of tabs) $(`ca-tab-${id}-btn`).onclick = () => { current = id; show(id); };
    makeDraggable($("chaos-aura-toggle"), () => {
        panel.classList.toggle("open");
        if (panel.classList.contains("open")) show(current);
    });
    closeBtn.onclick = () => panel.classList.remove("open");

        let dragOffset = null;
        dragHandle.onmousedown = (e) => {
            if (e.target === closeBtn) return;
            const rect = panel.getBoundingClientRect();
            dragOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
            panel.style.right = "auto";
            panel.style.bottom = "auto";
            panel.style.left = `${rect.left}px`;
            panel.style.top = `${rect.top}px`;
        };
        window.addEventListener("mousemove", (e) => {
            if (!dragOffset) return;
            panel.style.left = `${Math.max(0, e.clientX - dragOffset.x)}px`;
            panel.style.top = `${Math.max(0, e.clientY - dragOffset.y)}px`;
        });
        window.addEventListener("mouseup", () => { dragOffset = null; });
    updateErrorBadge();
}
