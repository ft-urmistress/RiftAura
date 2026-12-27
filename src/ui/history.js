import { logError, escapeHtml } from "../core.js";
import { history, listeners, revertTo } from "../history.js";

let targetId = null;

export function mountHistory(el) {
    let status = "";

    function render() {
        const people = CurrentScreen === "ChatRoom" ? ChatRoomCharacter : [Player];
        const target = people.find((c) => c.MemberNumber === targetId) ?? Player;
        targetId = target.MemberNumber;
        const list = history.get(targetId) ?? [];

        el.innerHTML = `
            <div class="ca-card">
                <select class="ca-panel-input" id="ra-who">${people.map((c) =>
                    `<option value="${c.MemberNumber}" ${c.MemberNumber === targetId ? "selected" : ""}>${escapeHtml(CharacterNickname(c))} (${c.MemberNumber})</option>`).join("")}</select>
                <div class="ca-muted">${escapeHtml(status)}</div>
            </div>
            ${list.map((e, i) => `<div class="ca-card">
                <div class="ca-muted">${new Date(e.time).toLocaleTimeString()} · ${e.initial ? "First seen" : escapeHtml(e.by)}</div>
                ${e.changes.map((c) => `<div>${escapeHtml(c)}</div>`).join("")}
                <div class="ca-row">
                    <button class="ca-btn" data-copy="${i}" type="button">Copy code</button>
                    ${i ? `<button class="ca-btn primary" data-revert="${i}" type="button">Revert to this</button>` : ""}
                </div>
            </div>`).join("")}`;

        el.querySelector("#ra-who").onchange = (ev) => { targetId = Number(ev.target.value); status = ""; render(); };
        const run = async (fn) => {
            try { await fn(); } catch (err) { status = err.message; logError("historyTab", err); }
            render();
        };
        el.querySelectorAll("[data-copy]").forEach((b) => {
            b.onclick = () => run(async () => {
                let bundle = list[Number(b.dataset.copy)].bundle;
                // Don't copy other players' lock passwords
                if (targetId !== Player.MemberNumber) {
                    bundle = structuredClone(bundle);
                    bundle.forEach((item) => { delete item.Property?.Password; delete item.Property?.CombinationNumber; });
                }
                await navigator.clipboard.writeText(LZString.compressToBase64(JSON.stringify(bundle)));
                status = "Copied.";
            });
        });
        el.querySelectorAll("[data-revert]").forEach((b) => {
            b.onclick = () => run(() => { revertTo(target, list[Number(b.dataset.revert)]); status = "Reverted."; });
        });
    }

    listeners.onChange = () => { if (el.offsetParent !== null) render(); };
    render();
}
