import { config, errorLogs, hooks, sendLocal, formatDate } from "./core.js";
import { snapshotCurrent } from "./aura.js";
import { saveData } from "./storage.js";

function getCommandSummary() {
    return [
        "[RiftAura Commands]",
        "/aura on | off — Enable or disable Chaos Aura",
        "/aura whitelist add <id> | remove <id> | list — Manage whitelisted MemberNumbers",
        "/aura retribution [on|off] — Toggle or set restraint retribution",
        "/aura snapshot — Re-snapshot current appearance & pose",
        "/aura errors [clear] — View or clear recent error logs",
        "/aura help — Show this command list"
    ].join("\n");
}

export function handleAuraCommand(rawArgs = "") {
    const parts = rawArgs.trim().split(/\s+/).filter(Boolean);
    const sub = (parts[0] || "help").toLowerCase();

    if (sub === "help") {
        sendLocal(getCommandSummary());
        return;
    }
    if (sub === "errors") {
        if ((parts[1] || "").toLowerCase() === "clear") {
            errorLogs.length = 0;
            hooks.onError?.();
            sendLocal("[RiftAura] Error log cleared.");
            return;
        }
        if (!errorLogs.length) {
            sendLocal("[RiftAura] No errors recorded.");
            return;
        }
        const summary = errorLogs.slice(0, 5).map((e) => `[${formatDate(e.time)}] ${e.source}: ${e.message}`).join("\n");
        sendLocal(`[RiftAura] Recent errors (${errorLogs.length}):\n${summary}`);
        return;
    }
    if (sub === "on") {
        config.enabled = true; saveData();
        snapshotCurrent();
        sendLocal("[RiftAura] Enabled and re-snapshotted current appearance.");
        return;
    }
    if (sub === "off") {
        config.enabled = false; saveData();
        sendLocal("[RiftAura] Disabled.");
        return;
    }
    if (sub === "snapshot") {
        snapshotCurrent();
        sendLocal("[RiftAura] Snapshot updated to current appearance and pose.");
        return;
    }
    if (sub === "retribution") {
        const mode = (parts[1] || "").toLowerCase();
        config.retribution = mode === "on" ? true : mode === "off" ? false : !config.retribution;
        saveData();
        sendLocal(`[RiftAura] Retribution is now ${config.retribution ? "ON" : "OFF"}.`);
        return;
    }
    if (sub === "whitelist") {
        const action = (parts[1] || "list").toLowerCase();
        const id = Number(parts[2]);
        if (action === "list") {
            sendLocal(`[RiftAura] Whitelist: ${config.whiteList.length ? config.whiteList.join(", ") : "(empty)"}`);
            return;
        }
        if (!Number.isInteger(id) || id <= 0) {
            sendLocal("[RiftAura] Please provide a valid numeric MemberNumber, e.g. /aura whitelist add 12345");
            return;
        }
        if (action === "add") {
            if (!config.whiteList.includes(id)) config.whiteList.push(id); saveData();
            sendLocal(`[RiftAura] Added ${id} to whitelist.`);
            return;
        }
        if (action === "remove") {
            config.whiteList = config.whiteList.filter((x) => x !== id); saveData();
            sendLocal(`[RiftAura] Removed ${id} from whitelist.`);
            return;
        }
    }
    sendLocal(getCommandSummary());
}
