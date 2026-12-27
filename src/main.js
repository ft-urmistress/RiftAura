import bcModSdk from "bondage-club-mod-sdk";
import { VERSION, logError, sendLocal } from "./core.js";
import { snapshotCurrent, scheduleSelfRevert, isPending } from "./aura.js";
import { loadData } from "./storage.js";
import { handleAuraCommand } from "./commands.js";
import { handleSpell } from "./magic.js";
import { loadCheats } from "./cheats.js";
import { loadHistory } from "./history.js";
import { mountPanel } from "./ui/panel.js";

function start() {
    const mod = bcModSdk.registerMod({
        name: "RiftAura",
        fullName: "RiftAura",
        version: VERSION,
        repository: "https://github.com/ft-urmistress/RiftAura"
    });

    loadData();
    snapshotCurrent();

    const keepBaseline = () => { if (!isPending()) snapshotCurrent(); };
    const watch = (name, isMine, source) => mod.hookFunction(name, 0, (args, next) => {
        const ret = next(args);
        if (isMine(args[0])) scheduleSelfRevert(source(args[0]));
        else keepBaseline();
        return ret;
    });
    watch("ChatRoomSyncItem", (d) => d?.Item?.Target === Player.MemberNumber, (d) => d?.Source);
    watch("ChatRoomSyncSingle", (d) => d?.Character?.MemberNumber === Player.MemberNumber, (d) => d?.SourceMemberNumber);

    mod.hookFunction("ChatRoomCharacterItemUpdate", 0, (args, next) => {
        const ret = next(args);
        if (args[0]?.MemberNumber === Player.MemberNumber) keepBaseline();
        return ret;
    });

    mod.hookFunction("CommandParse", 0, (args, next) => {
        const input = typeof args[0] === "string" ? args[0].trim() : "";
        if (!/^\/aura(?:\s|$)/i.test(input)) return next(args);
        handleAuraCommand(input.slice(5));
        ElementValue("InputChat", "");
    });

    // Priority above LSCG so a blocked spell never reaches it
    mod.hookFunction("ChatRoomMessage", 100, (args, next) => (handleSpell(args[0]) ? undefined : next(args)));
    loadCheats(mod);
    loadHistory(mod);

    mountPanel();
    sendLocal(`[RiftAura] ${VERSION} loaded. Use /aura help.`);
}

// Wait until the game is loaded and an account is logged in
if (!window.__riftAuraLoaded) {
    window.__riftAuraLoaded = true;
    const timer = setInterval(() => {
        if (typeof Player === "undefined" || !Player?.MemberNumber || !Player.ExtensionSettings) return;
        clearInterval(timer);
        try { start(); } catch (err) { logError("start", err); }
    }, 1000);
}
