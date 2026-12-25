import { config, logError, escapeHtml } from "../core.js";
import { saveData } from "../storage.js";
import { applySkillBoost, refreshCanvases, getAllItems } from "../cheats.js";

const TOGGLES = [
    ["skillBoost", "Permanent skills boost"],
    ["noArousalOverlay", "Disable arousal overlay"],
    ["xray", "X-ray vision"],
    ["showPasswords", "Show passwords of padlocks on me"]
];
const MINIGAMES = ["Dexterity", "Flexibility", "LockPick", "Loosen", "Strength"];
let list = "reputation";

export function mountCheats(el) {
    let status = "";

    function render() {
        const box = (key, label) => `<label><input type="checkbox" data-cheat="${key}" ${config.cheats[key] ? "checked" : ""}> ${label}</label>`;
        const rows = list === "reputation"
            ? Player.Reputation.map((r) => [r.Type, r.Value])
            : Player.Skill.map((s) => [s.Type, s.Level]);
        el.innerHTML = `
            <div class="ca-card">
                <label>Money <input class="ca-panel-input" id="ra-money" type="number" min="0" value="${Player.Money}"></label>
                <div class="ca-row"><button class="ca-btn primary" id="ra-items" type="button">Get all items</button></div>
                <div class="ca-muted">${escapeHtml(status)}</div>
            </div>
            <div class="ca-card">${TOGGLES.map(([k, l]) => `<div class="ca-row">${box(k, l)}</div>`).join("")}</div>
            <div class="ca-card">
                <div class="ca-muted">Skip minigames (items on me)</div>
                ${MINIGAMES.map((m) => `<div class="ca-row">${box(`skip${m}`, m)}</div>`).join("")}
            </div>
            <div class="ca-card">
                <select class="ca-panel-input" id="ra-list">
                    <option value="reputation" ${list === "reputation" ? "selected" : ""}>Reputation</option>
                    <option value="skills" ${list === "skills" ? "selected" : ""}>Skills</option>
                </select>
                <div class="ca-grid">${rows.map(([type, value]) => `<label>${escapeHtml(type)}
                    <input class="ca-panel-input" type="number" data-stat="${escapeHtml(type)}" value="${value}"></label>`).join("")}</div>
            </div>`;

        const guard = (fn) => () => {
            try { fn(); } catch (err) { logError("cheats", err); status = err.message; render(); }
        };
        el.querySelector("#ra-money").onchange = guard(() => {
            const value = parseInt(el.querySelector("#ra-money").value, 10);
            if (!(value >= 0)) return;
            Player.Money = value;
            ServerPlayerSync();
        });
        el.querySelector("#ra-items").onclick = guard(() => { status = `Items added: ${getAllItems()}`; render(); });
        el.querySelector("#ra-list").onchange = (e) => { list = e.target.value; render(); };
        el.querySelectorAll("[data-cheat]").forEach((c) => {
            c.onchange = guard(() => {
                config.cheats[c.dataset.cheat] = c.checked;
                saveData();
                if (c.dataset.cheat === "skillBoost") applySkillBoost();
                if (c.dataset.cheat === "xray") refreshCanvases();
            });
        });
        el.querySelectorAll("[data-stat]").forEach((input) => {
            input.onchange = guard(() => {
                const value = parseInt(input.value, 10);
                if (Number.isNaN(value)) return;
                if (list === "reputation") {
                    DialogSetReputation(input.dataset.stat, value);
                    ServerPlayerReputationSync();
                } else {
                    Player.Skill.find((s) => s.Type === input.dataset.stat).Level = value;
                    ServerPlayerSkillSync();
                }
            });
        });
    }

    render();
}
