(() => {
    if (window.__chaosAuraStandaloneInstalled) {
        console.warn("[ChaosAura] Already installed.");
        return;
    }
    window.__chaosAuraStandaloneInstalled = true;

    const config = {
        enabled: true,
        retribution: true,
        itemsOnly: true,
        delayMs: 150,
        whiteList: []
    };

    const MAX_ERROR_LOGS = 100;
    const errorLogs = [];
    const backups = new Map();
    let lastAppearance = typeof ServerAppearanceBundle === "function"
        ? ServerAppearanceBundle(Player.Appearance)
        : null;
    let lastPose = Array.isArray(Player.ActivePose) ? [...Player.ActivePose] : [];
    let pendingTimer = null;
    let suppressAuraUntil = 0;
    let renderErrorLogTabFn = null;

    function logError(source, err, meta = null) {
        const message = err instanceof Error
            ? `${err.name}: ${err.message}`
            : String(err ?? "Unknown error");
        const stack = err instanceof Error ? err.stack || "" : "";
        const entry = {
            time: new Date().toISOString(),
            source,
            message,
            stack,
            meta
        };
        errorLogs.unshift(entry);
        if (errorLogs.length > MAX_ERROR_LOGS) {
            errorLogs.length = MAX_ERROR_LOGS;
        }
        console.error(`[ChaosAura:${source}]`, message, meta ?? "");
        if (typeof renderErrorLogTabFn === "function") {
            renderErrorLogTabFn();
        }
    }

    function snapshotCurrent() {
        try {
            if (typeof ServerAppearanceBundle === "function") {
                lastAppearance = ServerAppearanceBundle(Player.Appearance);
            }
            lastPose = Array.isArray(Player.ActivePose) ? [...Player.ActivePose] : [];
        } catch (err) {
            logError("snapshotCurrent", err);
        }
    }

    function pauseAuraGuard(ms = 800) {
        suppressAuraUntil = Date.now() + ms;
        if (pendingTimer !== null) {
            clearTimeout(pendingTimer);
            pendingTimer = null;
        }
    }

    function sendLocal(text) {
        if (typeof ChatRoomSendLocal === "function") {
            ChatRoomSendLocal(text);
        } else {
            console.log("[ChaosAura]", text);
        }
    }

    function sendRoomAction(text) {
        if (typeof ServerSend === "function") {
            ServerSend("ChatRoomChat", {
                Content: text,
                Type: "Action",
                Dictionary: [{ Text: text }]
            });
        }
    }

    function getCommandSummary() {
        return [
            "[ChaosAura Commands]",
            "/aura on | off — Enable or disable Chaos Aura",
            "/aura whitelist add <id> | remove <id> | list — Manage whitelisted MemberNumbers",
            "/aura retribution [on|off] — Toggle or set restraint retribution",
            "/aura snapshot — Re-snapshot current appearance & pose",
            "/aura errors [clear] — View or clear recent error logs",
            "/aura help — Show this command list"
        ].join("\n");
    }

    function findTargetCharacter(memberNumber) {
        if (typeof memberNumber !== "number") return null;
        if (Array.isArray(ChatRoomCharacter)) {
            const found = ChatRoomCharacter.find((c) => c.MemberNumber === memberNumber);
            if (found) return found;
        }
        if (Array.isArray(Character)) {
            return Character.find((c) => c.MemberNumber === memberNumber) || null;
        }
        return null;
    }

    function getNicknameSafe(c) {
        if (!c) return "Unknown";
        if (typeof CharacterNickname === "function") return CharacterNickname(c);
        return c.Nickname || c.Name || `Player ${c.MemberNumber ?? "Unknown"}`;
    }

    function resolveRawGroup(item) {
        if (!item) return "";
        if (typeof item.Group === "string" && item.Group) return item.Group;
        if (typeof item.Asset?.Group === "string" && item.Asset.Group) return item.Asset.Group;
        if (typeof item.Asset?.Group?.Name === "string" && item.Asset.Group.Name) return item.Asset.Group.Name;
        return "";
    }

    function getItemGroupKey(item, index = 0) {
        const raw = resolveRawGroup(item);
        return raw || `${item?.Asset?.Name || "Item"}#${index}`;
    }

    function syncItemRemovalToServerAndRoom(itemGroup) {
        try {
            if (typeof InventoryRemove === "function") {
                InventoryRemove(Player, itemGroup, false);
            }
            if (typeof CharacterRefresh === "function") {
                CharacterRefresh(Player, false);
            }
            if (itemGroup && typeof ChatRoomCharacterItemUpdate === "function") {
                ChatRoomCharacterItemUpdate(Player, itemGroup);
            } else if (typeof ServerSend === "function") {
                ServerSend("ChatRoomCharacterUpdate", {
                    ID: Player.OnlineID,
                    ActivePose: lastPose,
                    Appearance: typeof ServerAppearanceBundle === "function"
                        ? ServerAppearanceBundle(Player.Appearance)
                        : undefined
                });
            }
        } catch (err) {
            logError("syncItemRemovalToServerAndRoom", err, { itemGroup });
        }
    }

    function applySelfRevertAndRetribution(attackerMemberNumber) {
        try {
            if (Date.now() < suppressAuraUntil) {
                snapshotCurrent();
                return;
            }
            if (!config.enabled || !lastAppearance || typeof ServerAppearanceBundle !== "function") {
                snapshotCurrent();
                return;
            }
            if (typeof attackerMemberNumber === "number" && config.whiteList.includes(attackerMemberNumber)) {
                snapshotCurrent();
                return;
            }

            const currentAppearance = ServerAppearanceBundle(Player.Appearance);
            const currentPose = Array.isArray(Player.ActivePose) ? [...Player.ActivePose] : [];

            const groupFilter = (item) => {
                const g = resolveRawGroup(item);
                return config.itemsOnly ? typeof g === "string" && g.startsWith("Item") : true;
            };

            const beforeFiltered = JSON.stringify(lastAppearance.filter(groupFilter));
            const afterFiltered = JSON.stringify(currentAppearance.filter(groupFilter));

            if (beforeFiltered === afterFiltered && JSON.stringify(lastPose) === JSON.stringify(currentPose)) {
                snapshotCurrent();
                return;
            }

            const beforeSet = new Set(lastAppearance.filter(groupFilter).map((i) => JSON.stringify(i)));
            const addedItems = currentAppearance
                .filter(groupFilter)
                .filter((i) => !beforeSet.has(JSON.stringify(i)));

            const affectedGroups = new Set(addedItems.map((item) => resolveRawGroup(item)).filter(Boolean));
            for (const group of affectedGroups) {
                syncItemRemovalToServerAndRoom(group);
            }

            if (JSON.stringify(lastPose) !== JSON.stringify(currentPose) && typeof ServerSend === "function") {
                Player.ActivePose = [...lastPose];
                if (typeof CharacterRefresh === "function") {
                    CharacterRefresh(Player, false);
                }
                ServerSend("ChatRoomCharacterPoseUpdate", { Pose: lastPose });
            }

            const attacker = findTargetCharacter(attackerMemberNumber);
            const attackerName = attacker ? getNicknameSafe(attacker) : `Player ${attackerMemberNumber ?? "Unknown"}`;
            const playerName = getNicknameSafe(Player);

            sendRoomAction(`${attackerName} tried to touch ${playerName}, but ${playerName} was protected by the power of void`);

            const retriableItems = addedItems.filter((item) => resolveRawGroup(item) !== "ItemHandheld");
            const canRetribute =
                config.retribution &&
                attacker &&
                attacker.MemberNumber !== Player.MemberNumber &&
                retriableItems.length > 0 &&
                (typeof ServerChatRoomGetAllowItem !== "function" || ServerChatRoomGetAllowItem(Player, attacker));

            if (canRetribute && typeof ServerAppearanceBundle === "function") {
                sendRoomAction(`Retribution: Used restraints are returned to ${attackerName}`);
                ServerSend("ChatRoomCharacterUpdate", {
                    ID: attacker.OnlineID ?? attacker.AccountName?.replace("Online-", ""),
                    ActivePose: attacker.ActivePose,
                    Appearance: ServerAppearanceBundle(attacker.Appearance).concat(retriableItems)
                });
            }

            snapshotCurrent();
        } catch (err) {
            logError("applySelfRevertAndRetribution", err, { attackerMemberNumber });
        }
    }

    function scheduleSelfRevert(attackerMemberNumber) {
        if (Date.now() < suppressAuraUntil) {
            snapshotCurrent();
            return;
        }
        if (!config.enabled) {
            snapshotCurrent();
            return;
        }
        if (pendingTimer !== null) {
            clearTimeout(pendingTimer);
        }
        pendingTimer = setTimeout(() => {
            pendingTimer = null;
            applySelfRevertAndRetribution(attackerMemberNumber);
        }, Math.max(0, Number(config.delayMs) || 0));
    }

    function getEquippedItems() {
        if (!Array.isArray(Player?.Appearance)) return [];
        return Player.Appearance
            .map((item, index) => ({
                item,
                index,
                rawGroup: resolveRawGroup(item),
                groupKey: getItemGroupKey(item, index)
            }))
            .filter(({ item, rawGroup }) => {
                if (!item || !item.Asset?.Name) return false;
                if (rawGroup.startsWith("Item")) return true;
                return Boolean(item.Property && typeof item.Property === "object");
            });
    }

    function syncEquippedItem(entry, useFullUpdate) {
        try {
            pauseAuraGuard(1200);
            if (typeof CharacterRefresh === "function") {
                CharacterRefresh(Player, false);
            }
            const canUseItemUpdate = Boolean(entry.rawGroup) && typeof ChatRoomCharacterItemUpdate === "function";
            if (!useFullUpdate && canUseItemUpdate) {
                ChatRoomCharacterItemUpdate(Player, entry.rawGroup);
            } else if (typeof ChatRoomCharacterUpdate === "function") {
                ChatRoomCharacterUpdate(Player);
            } else if (typeof ServerSend === "function" && typeof ServerAppearanceBundle === "function") {
                ServerSend("ChatRoomCharacterUpdate", {
                    ID: Player.OnlineID,
                    ActivePose: Player.ActivePose,
                    Appearance: ServerAppearanceBundle(Player.Appearance)
                });
            }
            snapshotCurrent();
        } catch (err) {
            logError("syncEquippedItem", err, { groupKey: entry?.groupKey, rawGroup: entry?.rawGroup, useFullUpdate });
        }
    }

    function handleAuraCommand(rawArgs = "") {
        const parts = rawArgs.trim().split(/\s+/).filter(Boolean);
        const sub = (parts[0] || "help").toLowerCase();

        if (sub === "help") {
            sendLocal(getCommandSummary());
            return;
        }
        if (sub === "errors") {
            if ((parts[1] || "").toLowerCase() === "clear") {
                errorLogs.length = 0;
                if (typeof renderErrorLogTabFn === "function") renderErrorLogTabFn();
                sendLocal("[ChaosAura] Error log cleared.");
                return;
            }
            if (!errorLogs.length) {
                sendLocal("[ChaosAura] No errors recorded.");
                return;
            }
            const summary = errorLogs.slice(0, 5).map((e) => `[${e.time}] ${e.source}: ${e.message}`).join("\n");
            sendLocal(`[ChaosAura] Recent errors (${errorLogs.length}):\n${summary}`);
            return;
        }
        if (sub === "on") {
            config.enabled = true;
            snapshotCurrent();
            sendLocal("[ChaosAura] Enabled and re-snapshotted current appearance.");
            return;
        }
        if (sub === "off") {
            config.enabled = false;
            sendLocal("[ChaosAura] Disabled.");
            return;
        }
        if (sub === "snapshot") {
            snapshotCurrent();
            sendLocal("[ChaosAura] Snapshot updated to current appearance and pose.");
            return;
        }
        if (sub === "retribution") {
            const mode = (parts[1] || "").toLowerCase();
            config.retribution = mode === "on" ? true : mode === "off" ? false : !config.retribution;
            sendLocal(`[ChaosAura] Retribution is now ${config.retribution ? "ON" : "OFF"}.`);
            return;
        }
        if (sub === "whitelist") {
            const action = (parts[1] || "list").toLowerCase();
            const id = Number(parts[2]);
            if (action === "list") {
                sendLocal(`[ChaosAura] Whitelist: ${config.whiteList.length ? config.whiteList.join(", ") : "(empty)"}`);
                return;
            }
            if (!Number.isInteger(id) || id <= 0) {
                sendLocal("[ChaosAura] Please provide a valid numeric MemberNumber, e.g. /aura whitelist add 12345");
                return;
            }
            if (action === "add") {
                if (!config.whiteList.includes(id)) config.whiteList.push(id);
                sendLocal(`[ChaosAura] Added ${id} to whitelist.`);
                return;
            }
            if (action === "remove") {
                config.whiteList = config.whiteList.filter((x) => x !== id);
                sendLocal(`[ChaosAura] Removed ${id} from whitelist.`);
                return;
            }
        }
        sendLocal(getCommandSummary());
    }

    function registerCommands() {
        if (Array.isArray(window.CommandList)) {
            const exists = window.CommandList.some((cmd) => cmd && cmd.Tag === "aura");
            if (!exists) {
                window.CommandList.push({
                    Tag: "aura",
                    Description: "Control Chaos Aura settings (/aura help)",
                    Action: (args) => handleAuraCommand(args)
                });
            }
        }
    }

    registerCommands();

    window.addEventListener("error", (event) => {
        if (event?.filename && !event.filename.includes("aura.js") && !event.filename.includes("chaos-aura")) {
            return;
        }
        logError("window.error", event.error || event.message, {
            filename: event.filename || null,
            line: event.lineno || null,
            col: event.colno || null
        });
    });

    window.addEventListener("unhandledrejection", (event) => {
        logError("unhandledrejection", event.reason);
    });

    if (typeof bcModSDK !== "undefined" && typeof bcModSDK.registerMod === "function") {
        const mod = bcModSDK.registerMod({
            name: "ChaosAuraStandalone",
            fullName: "Chaos Aura Standalone",
            version: "1.1.2"
        });

        mod.hookFunction("ChatRoomSyncItem", 0, (args, next) => {
            const ret = next(args);
            const data = args[0];
            if (data?.Item?.Target === Player.MemberNumber) {
                scheduleSelfRevert(data?.Source);
            } else {
                snapshotCurrent();
            }
            return ret;
        });

        mod.hookFunction("ChatRoomSyncSingle", 0, (args, next) => {
            const ret = next(args);
            const data = args[0];
            if (data?.Character?.MemberNumber === Player.MemberNumber) {
                scheduleSelfRevert(data?.SourceMemberNumber);
            } else {
                snapshotCurrent();
            }
            return ret;
        });

        mod.hookFunction("ChatRoomCharacterItemUpdate", 0, (args, next) => {
            const ret = next(args);
            const [target] = args;
            if (target?.MemberNumber === Player.MemberNumber && pendingTimer === null) {
                snapshotCurrent();
            }
            return ret;
        });

        mod.hookFunction("CommandParse", 0, (args, next) => {
            const input = typeof args?.[0] === "string" ? args[0].trim() : "";
            if (/^\/aura(?:\s|$)/i.test(input)) {
                handleAuraCommand(input.replace(/^\/aura/i, ""));
                return;
            }
            return next(args);
        });
    } else {
        const origSyncItem = window.ChatRoomSyncItem;
        if (typeof origSyncItem === "function") {
            window.ChatRoomSyncItem = function (...args) {
                const ret = origSyncItem.apply(this, args);
                const data = args[0];
                if (data?.Item?.Target === Player.MemberNumber) {
                    scheduleSelfRevert(data?.Source);
                } else {
                    snapshotCurrent();
                }
                return ret;
            };
        }
        const origSyncSingle = window.ChatRoomSyncSingle;
        if (typeof origSyncSingle === "function") {
            window.ChatRoomSyncSingle = function (...args) {
                const ret = origSyncSingle.apply(this, args);
                const data = args[0];
                if (data?.Character?.MemberNumber === Player.MemberNumber) {
                    scheduleSelfRevert(data?.SourceMemberNumber);
                } else {
                    snapshotCurrent();
                }
                return ret;
            };
        }
        const origCommandParse = window.CommandParse;
        if (typeof origCommandParse === "function") {
            window.CommandParse = function (...args) {
                const input = typeof args?.[0] === "string" ? args[0].trim() : "";
                if (/^\/aura(?:\s|$)/i.test(input)) {
                    handleAuraCommand(input.replace(/^\/aura/i, ""));
                    return;
                }
                return origCommandParse.apply(this, args);
            };
        }
    }

    function mountOverlayUI() {
        if (document.getElementById("chaos-aura-overlay-root")) return;

        const style = document.createElement("style");
        style.textContent = `
            #chaos-aura-toggle {
                position: fixed; right: 16px; bottom: 16px; z-index: 99999;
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
        root.innerHTML = `
            <button id="chaos-aura-toggle" type="button">Aura & Restraints</button>
            <div id="chaos-aura-panel">
                <h3 id="ca-drag-handle"><span>Chaos Aura & Restraints</span><button id="ca-close" class="ca-btn" type="button">X</button></h3>
                <div class="ca-tabs">
                    <button class="ca-tab active" data-tab="restraints" type="button">Restraints</button>
                    <button class="ca-tab" data-tab="aura" type="button">Aura Controls</button>
                    <button class="ca-tab" data-tab="errors" type="button" id="ca-tab-errors-btn">Errors (0)</button>
                </div>
                <div id="ca-tab-restraints"></div>
                <div id="ca-tab-aura" style="display:none;"></div>
                <div id="ca-tab-errors" style="display:none;"></div>
            </div>
        `;
        document.body.appendChild(root);

        const toggleBtn = document.getElementById("chaos-aura-toggle");
        const panel = document.getElementById("chaos-aura-panel");
        const closeBtn = document.getElementById("ca-close");
        const dragHandle = document.getElementById("ca-drag-handle");
        const restraintsTab = document.getElementById("ca-tab-restraints");
        const auraTab = document.getElementById("ca-tab-aura");
        const errorsTab = document.getElementById("ca-tab-errors");
        const errorsTabBtn = document.getElementById("ca-tab-errors-btn");

        let selectedGroupKey = null;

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
                        <div><strong>${e.source}</strong> <span class="ca-muted">${e.time}</span></div>
                        <div>${e.message}</div>
                        ${e.meta ? `<div class="ca-muted">meta: ${JSON.stringify(e.meta)}</div>` : ""}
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
                    sendLocal("[ChaosAura] Error log copied to clipboard.");
                } catch (err) {
                    logError("clipboard.writeText", err);
                }
            };
        }
        renderErrorLogTabFn = renderErrorLogTab;

        function renderAuraTab() {
            auraTab.innerHTML = `
                <div class="ca-card">
                    <div class="ca-row">
                        <label><input type="checkbox" id="ca-enabled" ${config.enabled ? "checked" : ""}> Aura Enabled</label>
                        <label><input type="checkbox" id="ca-retrib" ${config.retribution ? "checked" : ""}> Retribution</label>
                        <label><input type="checkbox" id="ca-itemsonly" ${config.itemsOnly ? "checked" : ""}> Items Only</label>
                    </div>
                    <div class="ca-row">
                        <button class="ca-btn" id="ca-snap" type="button">Snapshot Now</button>
                        <span class="ca-muted">Whitelist: ${config.whiteList.join(", ") || "(none)"}</span>
                    </div>
                    <div class="ca-row">
                        <input id="ca-wl-id" class="ca-panel-input" style="width:140px;" placeholder="MemberNumber">
                        <button class="ca-btn" id="ca-wl-add" type="button">Add</button>
                        <button class="ca-btn" id="ca-wl-rem" type="button">Remove</button>
                    </div>
                </div>
            `;
            document.getElementById("ca-enabled").onchange = (e) => { config.enabled = e.target.checked; if (config.enabled) snapshotCurrent(); };
            document.getElementById("ca-retrib").onchange = (e) => { config.retribution = e.target.checked; };
            document.getElementById("ca-itemsonly").onchange = (e) => { config.itemsOnly = e.target.checked; };
            document.getElementById("ca-snap").onclick = () => { snapshotCurrent(); sendLocal("[ChaosAura] Snapshotted."); };
            document.getElementById("ca-wl-add").onclick = () => {
                const n = Number(document.getElementById("ca-wl-id").value);
                if (Number.isInteger(n) && n > 0 && !config.whiteList.includes(n)) config.whiteList.push(n);
                renderAuraTab();
            };
            document.getElementById("ca-wl-rem").onclick = () => {
                const n = Number(document.getElementById("ca-wl-id").value);
                config.whiteList = config.whiteList.filter((x) => x !== n);
                renderAuraTab();
            };
        }

        function renderRestraintsTab() {
            const entries = getEquippedItems();
            if (!selectedGroupKey && entries[0]) selectedGroupKey = entries[0].groupKey;
            const entry = entries.find((e) => e.groupKey === selectedGroupKey) || entries[0] || null;
            const item = entry?.item || null;
            const p = item?.Property || {};

            const optionsHtml = entries.map((e) =>
                `<option value="${e.groupKey}" ${entry && e.groupKey === entry.groupKey ? "selected" : ""}>${e.groupKey} — ${e.item.Asset?.Name || "Unknown"}</option>`
            ).join("");

            if (!entry || !item) {
                restraintsTab.innerHTML = `<div class="ca-card ca-muted">No restraints/items with Property found on Player.</div>`;
                return;
            }

            const trJson = JSON.stringify(p.TypeRecord || {}, null, 2);
            restraintsTab.innerHTML = `
                <div class="ca-card">
                    <div class="ca-row">
                        <select id="ca-item-select" class="ca-panel-input">${optionsHtml}</select>
                        <button class="ca-btn" id="ca-refresh-list" type="button">Refresh</button>
                    </div>
                    <div class="ca-muted">Asset: ${item.Asset?.Name || "?"} | Raw Group: ${entry.rawGroup || "(none)"}</div>
                </div>
                <div class="ca-card">
                    <div class="ca-grid">
                        <label>OrgasmCount<input id="ca-org" class="ca-panel-input" type="number" value="${p.OrgasmCount ?? 0}"></label>
                        <label>RuinedOrgasmCount<input id="ca-ruined" class="ca-panel-input" type="number" value="${p.RuinedOrgasmCount ?? 0}"></label>
                        <label>TriggerCount<input id="ca-trig" class="ca-panel-input" type="number" value="${p.TriggerCount ?? 0}"></label>
                        <label>Intensity<input id="ca-int" class="ca-panel-input" type="number" value="${p.Intensity ?? -1}"></label>
                        <label>Hours Worn<input id="ca-worn-h" class="ca-panel-input" type="number" step="0.5" value="${p.TimeWorn ? ((Date.now() - p.TimeWorn) / 3600000).toFixed(1) : 0}"></label>
                        <label>Mins Since Orgasm<input id="ca-since-m" class="ca-panel-input" type="number" step="1" value="${p.TimeSinceLastOrgasm ? ((Date.now() - p.TimeSinceLastOrgasm) / 60000).toFixed(0) : 0}"></label>
                    </div>
                    <div class="ca-row">
                        <label><input type="checkbox" id="ca-po" ${p.PunishOrgasm ? "checked" : ""}> PunishOrgasm</label>
                        <label><input type="checkbox" id="ca-ps" ${p.PunishStandup ? "checked" : ""}> PunishStandup</label>
                        <label><input type="checkbox" id="ca-pst" ${p.PunishStruggle ? "checked" : ""}> PunishStruggle</label>
                        <label><input type="checkbox" id="ca-st" ${p.ShowText !== false ? "checked" : ""}> ShowText</label>
                    </div>
                    <label class="ca-muted">TypeRecord (merged with existing keys)</label>
                    <textarea id="ca-tr" class="ca-panel-textarea" rows="5">${trJson}</textarea>
                    <div class="ca-row">
                        <label><input type="checkbox" id="ca-full-sync" ${!entry.rawGroup ? "checked" : ""}> Full ChatRoomCharacterUpdate</label>
                    </div>
                    <div class="ca-row">
                        <button class="ca-btn primary" id="ca-apply" type="button">Apply & Sync</button>
                        <button class="ca-btn" id="ca-backup" type="button">Save Backup</button>
                        <button class="ca-btn" id="ca-revert" type="button">Revert Backup</button>
                    </div>
                </div>
            `;

            document.getElementById("ca-item-select").onchange = (e) => { selectedGroupKey = e.target.value; renderRestraintsTab(); };
            document.getElementById("ca-refresh-list").onclick = renderRestraintsTab;

            document.getElementById("ca-backup").onclick = () => {
                try {
                    backups.set(entry.groupKey, structuredClone(item.Property || {}));
                    sendLocal(`[ChaosAura] Backed up ${entry.groupKey}.`);
                } catch (err) {
                    logError("backup", err, { groupKey: entry.groupKey });
                }
            };

            document.getElementById("ca-revert").onclick = () => {
                try {
                    const snap = backups.get(entry.groupKey);
                    if (!snap) return sendLocal(`[ChaosAura] No backup for ${entry.groupKey}.`);
                    item.Property = structuredClone(snap);
                    syncEquippedItem(entry, document.getElementById("ca-full-sync").checked);
                    renderRestraintsTab();
                } catch (err) {
                    logError("revert", err, { groupKey: entry.groupKey });
                }
            };

            document.getElementById("ca-apply").onclick = () => {
                try {
                    item.Property = item.Property || {};
                    if (!backups.has(entry.groupKey)) backups.set(entry.groupKey, structuredClone(item.Property));

                    const now = Date.now();
                    const wornH = Number(document.getElementById("ca-worn-h").value) || 0;
                    const sinceM = Number(document.getElementById("ca-since-m").value) || 0;

                    item.Property.OrgasmCount = Number(document.getElementById("ca-org").value) || 0;
                    item.Property.RuinedOrgasmCount = Number(document.getElementById("ca-ruined").value) || 0;
                    item.Property.TriggerCount = Number(document.getElementById("ca-trig").value) || 0;
                    item.Property.Intensity = Number(document.getElementById("ca-int").value);
                    item.Property.TimeWorn = now - wornH * 3600000;
                    item.Property.TimeSinceLastOrgasm = now - sinceM * 60000;
                    item.Property.PunishOrgasm = document.getElementById("ca-po").checked;
                    item.Property.PunishStandup = document.getElementById("ca-ps").checked;
                    item.Property.PunishStruggle = document.getElementById("ca-pst").checked;
                    item.Property.ShowText = document.getElementById("ca-st").checked;

                    try {
                        const parsedTR = JSON.parse(document.getElementById("ca-tr").value);
                        if (parsedTR && typeof parsedTR === "object" && !Array.isArray(parsedTR)) {
                            item.Property.TypeRecord = { ...(item.Property.TypeRecord || {}), ...parsedTR };
                        } else {
                            logError("TypeRecord.parse", "TypeRecord must be a plain JSON object.");
                        }
                    } catch (err) {
                        logError("TypeRecord.parse", err);
                    }

                    syncEquippedItem(entry, document.getElementById("ca-full-sync").checked);
                    renderRestraintsTab();
                    sendLocal(`[ChaosAura] Updated ${entry.groupKey}.`);
                } catch (err) {
                    logError("apply", err, { groupKey: entry.groupKey });
                }
            };
        }

        toggleBtn.onclick = () => {
            panel.classList.toggle("open");
            if (panel.classList.contains("open")) {
                renderRestraintsTab();
                renderAuraTab();
                renderErrorLogTab();
            }
        };
        closeBtn.onclick = () => panel.classList.remove("open");

        document.querySelectorAll(".ca-tab").forEach((btn) => {
            btn.onclick = () => {
                document.querySelectorAll(".ca-tab").forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                const tab = btn.dataset.tab;
                restraintsTab.style.display = tab === "restraints" ? "block" : "none";
                auraTab.style.display = tab === "aura" ? "block" : "none";
                errorsTab.style.display = tab === "errors" ? "block" : "none";
                if (tab === "aura") renderAuraTab();
                else if (tab === "errors") renderErrorLogTab();
                else renderRestraintsTab();
            };
        });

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

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mountOverlayUI);
    } else {
        mountOverlayUI();
    }

    window.__chaosAuraConfig = config;
    window.__chaosAuraSnapshot = snapshotCurrent;
    window.__chaosAuraErrors = errorLogs;
    console.log("[ChaosAura] Standalone v1.1.2 with Overlay UI & Error Log loaded.");
    sendLocal(getCommandSummary());
})();
