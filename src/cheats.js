import { config, logError } from "./core.js";

const on = (key) => Boolean(config.cheats[key]);

export function applySkillBoost() {
    for (const skill of Player.Skill) {
        if (on("skillBoost")) {
            skill.ModifierLevel = 5;
            skill.ModifierTimeout = Date.now() + 3600000;
        } else {
            delete skill.ModifierLevel;
            delete skill.ModifierTimeout;
        }
    }
    ServerSend("AccountUpdate", { Skill: Player.Skill });
}

export function refreshCanvases() {
    if (typeof ChatRoomCharacter !== "undefined") ChatRoomCharacter.forEach((c) => CharacterLoadCanvas(c));
    CharacterLoadCanvas(Player);
}

export function getAllItems() {
    const owned = new Set(Player.Inventory.map((i) => `${i.Group}/${i.Name}`));
    let added = 0;
    for (const asset of Asset) {
        if (asset.InventoryID == null || owned.has(`${asset.Group.Name}/${asset.Name}`)) continue;
        InventoryAdd(Player, asset.Name, asset.Group.Name, false);
        added++;
    }
    if (added) ServerPlayerInventorySync();
    return added;
}

export function loadCheats(mod) {
    // A missing game function must not stop the rest of the addon
    const hook = (name, fn) => {
        try { mod.hookFunction(name, 0, fn); } catch (err) { logError(`hook:${name}`, err); }
    };

    hook("ChatRoomDrawArousalOverlay", (args, next) => (on("noArousalOverlay") ? false : next(args)));

    // Minigame skips work on anyone the game already lets you use items on
    hook("StruggleMinigameStart", (args, next) => {
        const ret = next(args);
        const [C, game] = args;
        if (C && on(`skip${game}`) && (C.MemberNumber === Player.MemberNumber || ServerChatRoomGetAllowItem(Player, C))) {
            if (game === "LockPick") StruggleLockPickSuccessTime = Date.now();
            else StruggleProgress = 100;
        }
        return ret;
    });

    // Password hint only for padlocks on yourself
    hook("ExtendedItemLoad", (args, next) => {
        const ret = next(args);
        const password = DialogFocusSourceItem?.Property?.Password;
        if (on("showPasswords") && password && CharacterGetCurrent()?.MemberNumber === Player.MemberNumber
            && ["PasswordPadlock", "TimerPasswordPadlock"].includes(DialogFocusItem?.Asset?.Name)) {
            setTimeout(() => document.getElementById("Password")?.setAttribute("placeholder", password), 200);
        }
        return ret;
    });

    hook("CommonDrawAppearanceBuild", (args, next) => {
        if (on("xray")) {
            args[0].AppearanceLayers?.forEach(({ Asset: a }) => { if (a.Group?.Clothing) a.DynamicBeforeDraw = true; });
        }
        return next(args);
    });

    hook("CommonCallFunctionByNameWarn", (args, next) => {
        const [name, params] = args;
        if (!on("xray") || !params?.CA || !/Assets(.+)BeforeDraw/i.test(name)) return next(args);
        const ret = next(args) ?? {};
        const layerName = (params.L ?? "").trim().slice(1);
        const layer = params.CA.Asset.Layer.find((l) => l.Name === layerName);
        ret.Opacity = (ret.Opacity ?? layer?.Opacity ?? params.CA.Asset.Opacity ?? 1) * 0.4;
        ret.AlphaMasks = [];
        return ret;
    });

    if (on("skillBoost")) applySkillBoost();
    setInterval(() => { if (on("skillBoost")) applySkillBoost(); }, 100000);
}
