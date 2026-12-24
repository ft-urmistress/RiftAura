export const VERSION = "2.0.0";
export const config = { enabled: true, retribution: true, itemsOnly: true, restraintsOnly: true, delayMs: 150, whiteList: [] };
export const errorLogs = [];
export const hooks = { onError: null };

export function logError(source, err, meta = null) {
    const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err ?? "Unknown error");
    errorLogs.unshift({ time: new Date().toISOString(), source, message, stack: err?.stack || "", meta });
    if (errorLogs.length > 100) errorLogs.length = 100;
    console.error(`[RiftAura:${source}]`, message, meta ?? "");
    hooks.onError?.();
}

export function sendLocal(text) {
    if (typeof ChatRoomSendLocal === "function" && CurrentScreen === "ChatRoom") ChatRoomSendLocal(text);
    else console.log("[RiftAura]", text);
}

export function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
