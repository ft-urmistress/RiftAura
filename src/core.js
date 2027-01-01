export const VERSION = "2.5.1";
export const config = { enabled: true, retribution: true, restraintsOnly: true, delayMs: 150, whiteList: [],
    triggers: { clothes: true, items: true, pose: true, magic: false, scripts: false }, cheats: {} };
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

// e.g. January 1, 2027, 03:16:30.860 PM (your local time)
export function formatDate(value) {
    const d = new Date(value);
    const date = d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", fractionalSecondDigits: 3, hour12: true });
    return `${date}, ${time}`;
}
