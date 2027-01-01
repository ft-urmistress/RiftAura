import { escapeHtml, logError } from "../core.js";
import { planCode, categoryOf, isLocked, CATEGORIES } from "../appearance.js";

let doll = null;
let timer = null;
let box = null;

// The game styles every <canvas> as its own full-screen one, so each rule here is forced
const CANVAS_STYLE = "display:block!important;position:static!important;transform:none!important;margin:0!important;"
    + "width:100%!important;height:auto!important;pointer-events:none!important;";

function createBox() {
    box = document.createElement("div");
    box.style.cssText = "position:fixed;z-index:99998;border:1px solid #4b5563;border-radius:10px;"
        + "background:#0f172a;padding:4px;box-sizing:border-box;";
    box.innerHTML = `<div style="display:flex;justify-content:space-between;color:#e5e7eb;font:12px sans-serif">
        <span>Preview</span><button type="button">X</button></div><canvas width="250" height="500"></canvas>`;
    box.querySelector("canvas").style.cssText = CANVAS_STYLE;
    box.querySelector("button").onclick = closePreview;
    document.body.appendChild(box);
}

// Beside the panel: left if it fits, otherwise right, otherwise in the screen corner
function placeBox() {
    const panel = document.getElementById("chaos-aura-panel").getBoundingClientRect();
    const width = Math.round(Math.min(250, window.innerWidth * 0.35, (window.innerHeight - 40) / 2));
    let left = panel.left - width - 8;
    if (left < 0) left = panel.right + 8 + width <= window.innerWidth ? panel.right + 8 : 0;
    const height = box.getBoundingClientRect().height || width * 2 + 30;
    box.style.width = `${width}px`;
    box.style.left = `${left}px`;
    box.style.top = `${Math.max(0, Math.min(panel.top, window.innerHeight - height))}px`;
}

export function closePreview() {
    clearInterval(timer);
    timer = null;
    if (doll) CharacterDelete(doll);
    doll = null;
    box?.remove();
    box = null;
}

// Draws the result on an off-screen character; nothing is worn or sent to the server
export function showPreview(list, target, code, scope) {
    clearInterval(timer);
    list.innerHTML = "";
    if (!String(code).trim()) return closePreview();

    try {
        const plan = planCode(target, code, scope);
        doll = doll ?? CharacterLoadSimple("RiftAuraPreview");
        doll.Appearance = plan.result.map((i) => ({ ...i, Property: i.Property ? structuredClone(i.Property) : undefined }));
        CharacterRefresh(doll, false);

        list.innerHTML = [...CATEGORIES, ["locks", "Locks"]].map(([key, label]) => {
            const items = plan.incoming.filter((i) => (key === "locks" ? isLocked(i) : categoryOf(i) === key));
            const names = items.map((i) => escapeHtml(i.Asset.Description || i.Asset.Name)
                + (key === "locks" ? ` (${escapeHtml(i.Property.LockedBy)})` : ""));
            return names.length ? `<div><b>${label}:</b> ${names.join(", ")}</div>` : "";
        }).join("") || "Nothing in the selected categories.";

        if (!box) createBox();
        const canvas = box.querySelector("canvas");
        const ctx = canvas.getContext("2d");

        // Images load over time, so keep redrawing and following the panel while the wardrobe is open
        const draw = () => {
            if (!list.isConnected || list.offsetParent === null) return closePreview();
            placeBox();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            DrawCharacter(doll, 0, 0, 0.5, false, ctx);
        };
        timer = setInterval(draw, 300);
        draw();
    } catch (err) {
        closePreview();
        list.textContent = err.message;
        logError("preview", err);
    }
}
