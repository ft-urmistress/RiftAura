import { escapeHtml, logError } from "../core.js";
import { planCode, categoryOf, isLocked, CATEGORIES } from "../appearance.js";

let doll = null;
let timer = null;

export function closePreview() {
    clearInterval(timer);
    timer = null;
    if (doll) CharacterDelete(doll);
    doll = null;
}

// Draws the result on an off-screen character; nothing is worn or sent to the server
export function showPreview(canvas, list, target, code, scope) {
    clearInterval(timer);
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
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

        // Images load over time, so keep redrawing while the preview is on screen
        const draw = () => {
            if (!canvas.isConnected || canvas.offsetParent === null) return closePreview();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            DrawCharacter(doll, 0, 0, 0.5, false, ctx);
        };
        timer = setInterval(draw, 300);
        draw();
    } catch (err) {
        list.textContent = err.message;
        logError("preview", err);
    }
}
