import { logError, escapeHtml } from "../core.js";
import { exportCode, applyCode, parseCode, exportCharacter } from "../appearance.js";
import { data, saveData } from "../storage.js";

export function mountWardrobe(el) {
    let status = "";
    let code = "";
    let name = "";
    let saveCode = "";
    let format = "base64";
    let targetId = Player.MemberNumber;

    const people = () => (CurrentScreen === "ChatRoom" ? ChatRoomCharacter : [Player]);
    const opts = { clothes: true, restraints: true, keepLocks: false };

    function render() {
        const names = Object.keys(data.outfits).sort();
        const box = (k, label) => `<label><input type="checkbox" data-opt="${k}" ${opts[k] ? "checked" : ""}> ${label}</label>`;
        const option = (value, label, current) => `<option value="${value}" ${value === current ? "selected" : ""}>${escapeHtml(label)}</option>`;
        el.innerHTML = `
            <div class="ca-card">
                <strong>Export Appearance</strong>
                <div class="ca-muted">Copy target's appearance to clipboard</div>
                <select class="ca-panel-input" id="ra-format">
                    ${option("base64", "Base64 (Most mods)", format)}${option("utf16", "UTF-16 (Not safe)", format)}${option("btoa", "BTOA (UBC)", format)}
                </select>
                <select class="ca-panel-input" id="ra-target">
                    ${people().map((c) => option(c.MemberNumber, `${CharacterNickname(c)} (${c.MemberNumber})`, targetId)).join("")}
                </select>
                <div class="ca-row"><button class="ca-btn primary" data-act="clip" type="button">Copy to clipboard</button></div>
            </div>
            <div class="ca-card">
                <div class="ca-row">${box("clothes", "Clothes")}${box("restraints", "Restraints & items")}${box("keepLocks", "Apply locks")}</div>
                <textarea class="ca-panel-textarea" id="ra-code" rows="4" placeholder="Appearance code (works with BCX / wardrobe codes)">${escapeHtml(code)}</textarea>
                <div class="ca-row">
                    <button class="ca-btn" data-act="export" type="button">Export current</button>
                    <button class="ca-btn" data-act="copy" type="button">Copy</button>
                    <button class="ca-btn primary" data-act="import" type="button">Import & wear</button>
                </div>
                <div class="ca-muted">${escapeHtml(status)}</div>
            </div>
            <div class="ca-card">
                <div class="ca-row">
                    <input class="ca-panel-input" id="ra-name" maxlength="40" style="width:200px" placeholder="Outfit name" value="${escapeHtml(name)}">
                    </div>
                <textarea class="ca-panel-textarea" id="ra-save-code" rows="3" placeholder="Paste an outfit code to save">${escapeHtml(saveCode)}</textarea>
                <div class="ca-row">
                    <button class="ca-btn primary" data-act="save" type="button">Save code</button>
                    <button class="ca-btn" data-act="save-worn" type="button">Save what I'm wearing</button>
                </div>
                <div class="ca-muted">Saved outfits (${names.length}). "Wear" uses the checkboxes.</div>
                ${names.map((n) => `<div class="ca-row">
                    <span style="flex:1">${escapeHtml(n)}</span>
                    <button class="ca-btn primary" data-act="wear" data-name="${escapeHtml(n)}" type="button">Wear</button>
                    <button class="ca-btn" data-act="load" data-name="${escapeHtml(n)}" type="button">Code</button>
                    <button class="ca-btn danger" data-act="delete" data-name="${escapeHtml(n)}" type="button">Delete</button>
                </div>`).join("")}
            </div>`;

        el.querySelector("#ra-format").onchange = (e) => { format = e.target.value; };
        el.querySelector("#ra-target").onchange = (e) => { targetId = Number(e.target.value); };
        el.querySelector("#ra-save-code").oninput = (e) => { saveCode = e.target.value; };
        el.querySelector("#ra-code").oninput = (e) => { code = e.target.value; };
        el.querySelector("#ra-name").oninput = (e) => { name = e.target.value; };
        el.querySelectorAll("[data-opt]").forEach((c) => { c.onchange = () => { opts[c.dataset.opt] = c.checked; }; });
        el.querySelectorAll("[data-act]").forEach((b) => { b.onclick = () => act(b); });
    }

    // Keeps the old value if the account write is refused
    function store(key, value) {
        const had = Object.hasOwn(data.outfits, key);
        const old = data.outfits[key];
        if (value === undefined) delete data.outfits[key];
        else data.outfits[key] = value;
        if (saveData()) return true;
        if (had) data.outfits[key] = old;
        else delete data.outfits[key];
        return false;
    }

    let armed = null;
    async function act(btn) {
        const { act: action, name: target } = btn.dataset;
        try {
            const confirmKey = action === "delete" ? `delete:${target}`
                : action.startsWith("save") && Object.hasOwn(data.outfits, name.trim()) ? `${action}:${name.trim()}` : null;
            if (confirmKey && armed !== confirmKey) {
                armed = confirmKey;
                btn.textContent = action.startsWith("save") ? "Click again to overwrite" : "Click again";
                return;
            }
            armed = null;

            if (action === "clip") {
                const target_ = people().find((c) => c.MemberNumber === targetId) || Player;
                code = exportCharacter(target_, format);
                status = "Code is in the box below.";
                await navigator.clipboard.writeText(code);
                status = "Code was copied to your clipboard.";
            }
            if (action === "export") { code = exportCode(opts); status = "Exported."; }
            if (action === "copy") { await navigator.clipboard.writeText(code); status = "Copied."; }
            if (action === "import" || action === "wear") {
                const r = applyCode(action === "wear" ? data.outfits[target] : code, opts, opts.keepLocks);
                status = `Applied ${r.added} item(s)` + (r.skipped ? `, skipped ${r.skipped} behind locks or duplicates.` : ".");
            }
            if (action === "load") { code = data.outfits[target]; name = target; status = "Code loaded."; }
            if (action === "save" || action === "save-worn") {
                const key = name.trim();
                if (!key || key === "__proto__") throw new Error("Enter another outfit name.");
                // Pasted codes of any format are stored as Base64
                const packed = action === "save-worn" ? exportCode(opts)
                    : LZString.compressToBase64(JSON.stringify(parseCode(saveCode)));
                status = store(key, packed) ? `Saved "${key}".` : "Not saved: account storage limit or unreadable old data.";
            }
            if (action === "delete") status = store(target, undefined) ? `Deleted "${target}".` : "Could not delete.";
        } catch (err) {
            status = err.message;
            logError("wardrobe", err, { action });
        }
        render();
    }

    render();
}
