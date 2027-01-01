export const VERSION = "2.8.0";
export const config = { enabled: true, retribution: true, restraintsOnly: true, askBeforeKeeping: false, delayMs: 150, whiteList: [], denyList: [], denyList: [],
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

// Reads the format above back into milliseconds (seconds optional). Returns null if it isn't a real date.
export function parseDate(text) {
    const m = /^\s*([a-z]+)\s+(\d{1,2}),?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?\s*([ap])\.?m\.?\s*$/i.exec(text);
    if (!m) return null;
    const [, monthName, day, year, hour, minute, second = "0", ms = "0", half] = m;
    const month = ["january", "february", "march", "april", "may", "june", "july", "august",
        "september", "october", "november", "december"].indexOf(monthName.toLowerCase());
    if (month < 0 || hour < 1 || hour > 12 || minute > 59 || second > 59) return null;
    const h = (Number(hour) % 12) + (half.toLowerCase() === "p" ? 12 : 0);
    const d = new Date(Number(year), month, Number(day), h, Number(minute), Number(second), Number(ms.padEnd(3, "0")));
    return d.getMonth() === month && d.getDate() === Number(day) ? d.getTime() : null;
}

// The game looks Content up in Interface.csv; the dictionary swaps that "missing text" line for ours.
// It travels with the message, so players without the addon see the same text.
export function sendRoomAction(text) {
    const key = "RiftAura_Action";
    ServerSend("ChatRoomChat", {
        Type: "Action",
        Content: key,
        Dictionary: [{ Tag: `MISSING TEXT IN "Interface.csv": ${key}`, Text: text }]
    });
}

// What the aura saw and decided, newest first
export const checks = [];
export function note(from, result) {
    checks.unshift(`${formatDate(Date.now())} | from ${from ?? "unknown"} | ${result}`);
    if (checks.length > 30) checks.length = 30;
}
