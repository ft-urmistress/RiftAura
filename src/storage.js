import { config, logError } from "./core.js";

const KEY = "RiftAura";
const MAX_CHARS = 60000; // account storage is shared with other addons
export const data = { outfits: {} };
let loadFailed = false;

export function loadData() {
    const raw = Player.ExtensionSettings?.[KEY];
    if (!raw) return;
    try {
        const saved = JSON.parse(LZString.decompressFromBase64(raw));
        Object.assign(config, saved.config);
        data.outfits = saved.outfits || {};
    } catch (err) {
        loadFailed = true; // never overwrite data we could not read
        logError("loadData", err);
    }
}

export function saveData() {
    if (loadFailed) return false;
    const packed = LZString.compressToBase64(JSON.stringify({ config, outfits: data.outfits }));
    if (packed.length > MAX_CHARS) return false;
    Player.ExtensionSettings[KEY] = packed;
    ServerPlayerExtensionSettingsSync(KEY);
    return true;
}
