import { logError, escapeHtml, formatDate } from "../core.js";
import { exportCharacter, isClothing, isItemGroup, isLocked } from "../appearance.js";
import { record } from "../history.js";

export function mountRoom(el) {
    let status = "";

    function render() {
        const inRoom = CurrentScreen === "ChatRoom";
        const people = inRoom ? ChatRoomCharacter : [Player];
        const names = (items) => items.map((i) =>
            escapeHtml(i.Asset.Description || i.Asset.Name) + (isLocked(i) ? " (locked)" : "")).join(", ") || "none";

        el.innerHTML = `
            <div class="ca-card">
                <div class="ca-row">
                    <button class="ca-btn primary" id="ra-room-refresh" type="button">Refresh</button>
                    <span class="ca-muted">${inRoom ? `${people.length} in room` : "Not in a chat room"} · ${formatDate(Date.now())}</span>
                </div>
                <div class="ca-muted">${escapeHtml(status)}</div>
            </div>
            ${people.map((c) => `<div class="ca-card">
                <strong>${escapeHtml(CharacterNickname(c))} (${c.MemberNumber})</strong>
                <div><b>Clothes:</b> ${names(c.Appearance.filter(isClothing))}</div>
                <div><b>Restraints:</b> ${names(c.Appearance.filter((i) => i.Asset.IsRestraint))}</div>
                <div><b>Other items:</b> ${names(c.Appearance.filter((i) => isItemGroup(i) && !i.Asset.IsRestraint))}</div>
                <div class="ca-row"><button class="ca-btn" data-copy="${c.MemberNumber}" type="button">Copy code</button></div>
            </div>`).join("")}`;

        el.querySelector("#ra-room-refresh").onclick = () => {
            status = "";
            // Also bring the history up to date
            people.forEach((c) => record(c));
            render();
        };
        el.querySelectorAll("[data-copy]").forEach((b) => {
            b.onclick = async () => {
                try {
                    const target = people.find((c) => c.MemberNumber === Number(b.dataset.copy));
                    await navigator.clipboard.writeText(exportCharacter(target));
                    status = "Copied.";
                } catch (err) {
                    status = err.message;
                    logError("room", err);
                }
                render();
            };
        });
    }

    render();
}
