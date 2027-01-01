import { logError, sendLocal, escapeHtml, formatDate, parseDate } from "../core.js";
import { resolveRawGroup, pauseAuraGuard, snapshotCurrent } from "../aura.js";
import { getArchetypeData, collectControls } from "../options.js";
import { removeItems, removeAllRestraints, isLocked } from "../appearance.js";

const backups = new Map();
let selectedGroupKey = null;
let showAllItems = false;
let restraintsTab = null;

export function mountEditor(container) {
    restraintsTab = container;
    renderRestraintsTab();
}

function getEquippedItems(includeOther = false) {
    if (!Array.isArray(Player?.Appearance)) return [];
    return Player.Appearance
        .map((item) => {
            const rawGroup = resolveRawGroup(item);
            return { item, rawGroup, groupKey: rawGroup };
        })
        .filter(({ item, rawGroup }) =>
            Boolean(item?.Asset?.Name) &&
            rawGroup.startsWith("Item") &&
            (includeOther || item.Asset.IsRestraint));
}

function syncEquippedItem(entry) {
    try {
        pauseAuraGuard(1200);
        CharacterRefresh(Player, false);
        ServerPlayerAppearanceSync();
        if (CurrentScreen === "ChatRoom") ChatRoomCharacterItemUpdate(Player, entry.rawGroup);
        snapshotCurrent();
    } catch (err) {
        logError("syncEquippedItem", err, { rawGroup: entry?.rawGroup });
    }
}

function renderRestraintsTab() {
    const entries = getEquippedItems(showAllItems);
    const entry = entries.find((e) => e.groupKey === selectedGroupKey) || entries[0] || null;
    selectedGroupKey = entry?.groupKey ?? null;

    const toggleHtml = `<label><input type="checkbox" id="ca-show-all" ${showAllItems ? "checked" : ""}> Include non-restraint items</label>`;
    const bindToggle = () => {
        document.getElementById("ca-show-all").onchange = (e) => { showAllItems = e.target.checked; renderRestraintsTab(); };
        document.getElementById("ca-refresh-list").onclick = renderRestraintsTab;
    };

    if (!entry) {
        restraintsTab.innerHTML = `<div class="ca-card"><div class="ca-muted">No restraints equipped.</div>
            <div class="ca-row">${toggleHtml}<button class="ca-btn" id="ca-refresh-list" type="button">Refresh</button></div></div>`;
        bindToggle();
        return;
    }

    const item = entry.item;
    const prop = item.Property || {};
    const backupKey = `${entry.groupKey}/${item.Asset.Name}`;
    const controls = collectControls(getArchetypeData(item.Asset), prop.TypeRecord || {});
    const textNames = controls.texts.map((t) => t.name);
    const hidden = ["Difficulty", "OverridePriority", "LockedBy", "LockMemberNumber", "Type"];
    // Extra fields: only simple values this item already has
    const extras = Object.entries(prop).filter(([k, v]) =>
        ["number", "boolean"].includes(typeof v) && !hidden.includes(k) && !textNames.includes(k));
    const colors = Array.isArray(item.Color) ? item.Color : [item.Color ?? "Default"];

    const itemsHtml = entries.map((e) =>
        `<option value="${e.groupKey}" ${e.groupKey === entry.groupKey ? "selected" : ""}>${escapeHtml(e.item.Asset.Description || e.item.Asset.Name)} (${e.groupKey})</option>`
    ).join("");

    const selectsHtml = controls.selects.map((c) => `
        <label>${escapeHtml(c.title)}
            <select class="ca-panel-input ca-type" data-key="${escapeHtml(c.key)}">
                ${c.options.map((o) => `<option value="${o.value}" ${o.value === c.current ? "selected" : ""}>${escapeHtml(o.label)}</option>`).join("")}
            </select>
        </label>`).join("");

    const textsHtml = controls.texts.map((t) => `
        <label>${escapeHtml(t.name)}
            <input class="ca-panel-input ca-text" data-key="${escapeHtml(t.name)}" maxlength="${t.max ?? 100}" value="${escapeHtml(prop[t.name])}">
        </label>`).join("");

    // Large numbers are timestamps: shown and edited as dates
    const extrasHtml = extras.map(([k, v]) => typeof v === "number" && v > 1e12 ? `
        <label>${escapeHtml(k)}
            <input class="ca-panel-input ca-date" data-key="${escapeHtml(k)}" value="${formatDate(v)}" placeholder="January 1, 2027, 03:16:30.860 PM">
        </label>` : `
        <label>${escapeHtml(k)}
            <input class="ca-panel-input ca-extra" data-key="${escapeHtml(k)}" ${typeof v === "boolean" ? `type="checkbox" ${v ? "checked" : ""}` : `type="number" value="${v}"`}>
        </label>`).join("");

    restraintsTab.innerHTML = `
        <div class="ca-card">
            <div class="ca-row">
                <select id="ca-item-select" class="ca-panel-input">${itemsHtml}</select>
                <button class="ca-btn" id="ca-refresh-list" type="button">Refresh</button>
            </div>
            <div class="ca-row">${toggleHtml}</div>
            ${prop.LockedBy ? `<div class="ca-muted">Locked: ${escapeHtml(prop.LockedBy)}</div>` : ""}
        </div>
        <div class="ca-card">
            <div class="ca-grid">${selectsHtml}${textsHtml}${extrasHtml}
                <label>Difficulty<input id="ca-diff" class="ca-panel-input" type="number" value="${item.Difficulty ?? 0}"></label>
                <label>Colors (comma separated)<input id="ca-color" class="ca-panel-input" value="${escapeHtml(colors.join(", "))}"></label>
            </div>
            ${selectsHtml || textsHtml ? "" : `<div class="ca-muted">This item has no type options.</div>`}
            <div class="ca-row">
                <button class="ca-btn primary" id="ca-apply" type="button">Apply & Sync</button>
                <button class="ca-btn" id="ca-revert" type="button" ${backups.has(backupKey) ? "" : "disabled"}>Undo all edits</button>
                <button class="ca-btn danger" id="ca-remove" type="button">Remove item</button>
                <button class="ca-btn danger" id="ca-remove-all" type="button">Remove all restraints</button>
            </div>
        </div>
    `;

    bindToggle();
    document.getElementById("ca-item-select").onchange = (e) => { selectedGroupKey = e.target.value; renderRestraintsTab(); };

    // Locked items need a second click
    const bindRemove = (id, hasLock, remove) => {
        const btn = document.getElementById(id);
        let armed = false;
        btn.onclick = () => {
            try {
                if (hasLock && !armed) {
                    armed = true;
                    btn.textContent = "Locked: click again";
                    return;
                }
                const count = remove(hasLock);
                sendLocal(`[RiftAura] Removed ${count} item(s).`);
                renderRestraintsTab();
            } catch (err) {
                logError("remove", err, { groupKey: entry.groupKey });
            }
        };
    };
    bindRemove("ca-remove", isLocked(item), (force) => removeItems([entry.rawGroup], force));
    bindRemove("ca-remove-all", Player.Appearance.some((i) => i.Asset.IsRestraint && isLocked(i)), removeAllRestraints);

    const backup = () => {
        if (!backups.has(backupKey)) {
            backups.set(backupKey, structuredClone({ Property: item.Property || {}, Color: item.Color, Difficulty: item.Difficulty }));
        }
    };

    // Type changes go through the game so layers, poses and effects update
    restraintsTab.querySelectorAll(".ca-type").forEach((el) => {
        el.onchange = () => {
            try {
                backup();
                pauseAuraGuard(1200);
                const record = { ...(item.Property?.TypeRecord || {}), [el.dataset.key]: Number(el.value) };
                ExtendedItemSetOptionByRecord(Player, item, record, { push: false, refresh: true, C_Source: Player });
                syncEquippedItem(entry);
                renderRestraintsTab();
            } catch (err) {
                logError("setType", err, { groupKey: entry.groupKey });
            }
        };
    });

    document.getElementById("ca-apply").onclick = () => {
        try {
            // Check every date before changing anything
            const dates = [...restraintsTab.querySelectorAll(".ca-date")].map((el) => [el.dataset.key, parseDate(el.value)]);
            if (dates.some(([, value]) => value === null)) {
                document.getElementById("ca-apply").textContent = "Invalid date, check format";
                return;
            }
            backup();
            item.Property = item.Property || {};
            for (const [key, value] of dates) item.Property[key] = value;
            restraintsTab.querySelectorAll(".ca-text").forEach((el) => { item.Property[el.dataset.key] = el.value; });
            restraintsTab.querySelectorAll(".ca-extra").forEach((el) => {
                item.Property[el.dataset.key] = el.type === "checkbox" ? el.checked : Number(el.value) || 0;
            });
            item.Difficulty = Number(document.getElementById("ca-diff").value) || 0;
            const newColors = document.getElementById("ca-color").value.split(",").map((c) => c.trim()).filter(Boolean);
            if (newColors.length) item.Color = Array.isArray(item.Color) ? newColors : newColors[0];
            syncEquippedItem(entry);
            renderRestraintsTab();
            sendLocal(`[RiftAura] Updated ${entry.groupKey}.`);
        } catch (err) {
            logError("apply", err, { groupKey: entry.groupKey });
        }
    };

    document.getElementById("ca-revert").onclick = () => {
        try {
            const snap = backups.get(backupKey);
            if (!snap) return;
            Object.assign(item, structuredClone(snap));
            backups.delete(backupKey);
            syncEquippedItem(entry);
            renderRestraintsTab();
        } catch (err) {
            logError("revert", err, { groupKey: entry.groupKey });
        }
    };
}
