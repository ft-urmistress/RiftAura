import { escapeHtml, logError } from "../core.js";

const SECONDS = 30;
let box = null;
let timer = null;

export function closeAsk() {
    clearInterval(timer);
    box?.remove();
    box = null;
}

export function openAsk({ who, lines, canAlways, answer }) {
    closeAsk();
    box = document.createElement("div");
    box.style.cssText = "position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:100001;width:300px;"
        + "max-width:94vw;max-height:94vh;overflow:auto;background:#0f172a;color:#e5e7eb;border:1px solid #f59e0b;"
        + "border-radius:10px;padding:10px;font:13px/1.4 sans-serif;box-sizing:border-box;";
    const button = (choice, label, color) => `<button type="button" data-choice="${choice}" style="padding:6px 10px;`
        + `margin:4px 4px 0 0;border:0;border-radius:5px;color:#fff;background:${color};cursor:pointer">${label}</button>`;
    box.innerHTML = `<div><b>${escapeHtml(who)}</b> changed your look:</div>
        ${lines.map((l) => `<div>${escapeHtml(l)}</div>`).join("")}
        <canvas width="175" height="350"></canvas>
        <div>Undo in <span data-left>${SECONDS}</span>s</div>
        ${button("accept", "Accept", "#16a34a")}${button("undo", "Undo", "#991b1b")}
        ${canAlways ? button("always", "Always allow", "#334155") + button("deny", "Always deny", "#7f1d1d") : ""}`;
    document.body.appendChild(box);
    box.querySelectorAll("[data-choice]").forEach((b) => { b.onclick = () => answer(b.dataset.choice); });

    // Forced styles, because the game positions every canvas as its own
    const canvas = box.querySelector("canvas");
    canvas.style.cssText = "display:block!important;position:static!important;transform:none!important;"
        + "margin:6px auto!important;width:175px!important;height:350px!important;pointer-events:none!important;";
    const ctx = canvas.getContext("2d");
    const ends = Date.now() + SECONDS * 1000;
    const tick = () => {
        const left = Math.ceil((ends - Date.now()) / 1000);
        if (left <= 0) return answer("timeout");
        box.querySelector("[data-left]").textContent = left;
        try {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            DrawCharacter(Player, 0, 0, 0.35, false, ctx);
        } catch (err) {
            logError("askPreview", err);
        }
    };
    timer = setInterval(tick, 500);
    tick();
}
