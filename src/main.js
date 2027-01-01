import bcModSdk from "bondage-club-mod-sdk";
import { VERSION, logError, sendLocal } from "./core.js";
import { snapshotCurrent, scheduleSelfRevert, isPending } from "./aura.js";
import { loadData } from "./storage.js";
import { handleAuraCommand } from "./commands.js";
import { handleSpell } from "./magic.js";
import { loadCheats } from "./cheats.js";
import { loadHistory } from "./history.js";
import { listenToServer } from "./backup.js";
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

    // While another player's update is being processed, nothing may become the new baseline
    let remote = 0;
    const keepBaseline = () => { if (!remote && !isPending()) snapshotCurrent(); };
    const whileRemote = (run, done) => {
        remote++;
        const finish = () => { remote--; done(); };
        let ret;
        try { ret = run(); } catch (err) { remote--; throw err; }
        if (typeof ret?.then === "function") return ret.finally(finish);
        finish();
        return ret;
    };
    const watch = (name, isMine, source) => mod.hookFunction(name, 0, (args, next) => {
        const from = source(args[0]);
        if (!isMine(args[0]) || from === Player.MemberNumber) {
            const ret = next(args);
            keepBaseline();
            return ret;
        }
        return whileRemote(() => next(args), () => scheduleSelfRevert(from));
    });
    watch("ChatRoomSyncItem", (d) => d?.Item?.Target === Player.MemberNumber, (d) => d?.Item && d?.Source);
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
    // Other addons can change your items in response to a message, so compare before and after.
    const worn = () => JSON.stringify(ServerAppearanceBundle(Player.Appearance));
    mod.hookFunction("ChatRoomMessage", 100, (args, next) => {
        if (handleSpell(args[0])) return undefined;
        const sender = args[0]?.Sender;
        if (typeof sender !== "number" || sender === Player.MemberNumber) return next(args);
        const before = worn();
        // No retribution here: the sender may not be the one who caused the change
        return whileRemote(() => next(args), () => { if (worn() !== before) scheduleSelfRevert(sender, false); });
    });
    loadCheats(mod);
    loadHistory(mod);
    listenToServer();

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
