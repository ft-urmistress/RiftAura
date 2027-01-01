import { config, logError, sendRoomAction, note } from "./core.js";
import { saveData } from "./storage.js";
import { openAsk, closeAsk } from "./ui/ask.js";

let lastAppearance = null;
let lastPose = [];
let pendingTimer = null;
let suppressAuraUntil = 0;
let asking = null; // { attacker, retaliate } while a prompt is open

export const isPending = () => pendingTimer !== null || asking !== null;

// Taking a new baseline accepts whatever is being asked about
export function snapshotCurrent() {
    asking = null;
    closeAsk();
    try {
        if (typeof ServerAppearanceBundle === "function") {
            lastAppearance = ServerAppearanceBundle(Player.Appearance);
        }
        lastPose = Array.isArray(Player.ActivePose) ? [...Player.ActivePose] : [];
    } catch (err) {
        logError("snapshotCurrent", err);
    }
}

export function pauseAuraGuard(ms = 800) {
    suppressAuraUntil = Date.now() + ms;
    if (pendingTimer !== null) {
        clearTimeout(pendingTimer);
        pendingTimer = null;
    }
}


function findTargetCharacter(memberNumber) {
    if (typeof memberNumber !== "number") return null;
    if (Array.isArray(ChatRoomCharacter)) {
        const found = ChatRoomCharacter.find((c) => c.MemberNumber === memberNumber);
        if (found) return found;
    }
    if (Array.isArray(Character)) {
        return Character.find((c) => c.MemberNumber === memberNumber) || null;
    }
    return null;
}

function getNicknameSafe(c) {
    if (!c) return "Unknown";
    if (typeof CharacterNickname === "function") return CharacterNickname(c);
    return c.Nickname || c.Name || `Player ${c.MemberNumber ?? "Unknown"}`;
}

export function resolveRawGroup(item) {
    if (!item) return "";
    if (typeof item.Group === "string" && item.Group) return item.Group;
    if (typeof item.Asset?.Group === "string" && item.Asset.Group) return item.Asset.Group;
    if (typeof item.Asset?.Group?.Name === "string" && item.Asset.Group.Name) return item.Asset.Group.Name;
    return "";
}

function isRestraintBundle(item) {
    return Boolean(AssetGet(Player.AssetFamily, item.Group, item.Name)?.IsRestraint);
}

// Groups whose change the aura should undo (added, removed, replaced or edited)
function getChangedGroups(before, after) {
    const find = (list, group) => list.find((i) => i.Group === group);
    const groups = new Set([...before, ...after].map((i) => i.Group));
    return [...groups].filter((group) => {
        const a = find(before, group);
        const b = find(after, group);
        if (JSON.stringify(a) === JSON.stringify(b)) return false;
        // The game's script item (hides or blocks body parts) has its own trigger
        if (group === "ItemScript") return config.triggers.scripts;
        if (group.startsWith("Item")) {
            return config.triggers.items && (!config.restraintsOnly || [a, b].some((i) => i && isRestraintBundle(i)));
        }
        return config.triggers.clothes && [a, b].some((i) => {
            const asset = i && AssetGet(Player.AssetFamily, i.Group, i.Name);
            return asset?.Group?.Category === "Appearance" && asset.Group.Clothing;
        });
    });
}

function restoreGroups(groups) {
    const restored = lastAppearance
        .filter((i) => groups.includes(i.Group))
        .map((i) => ServerBundledItemToAppearanceItem(Player.AssetFamily, i))
        .filter(Boolean);
    Player.Appearance = Player.Appearance
        .filter((i) => !groups.includes(resolveRawGroup(i)))
        .concat(restored);
    CharacterRefresh(Player, false);
    if (CurrentScreen === "ChatRoom") ChatRoomCharacterUpdate(Player);
    else ServerPlayerAppearanceSync();
}

function describeChanges(groups, after, poseChanged) {
    const label = (i) => AssetGet(Player.AssetFamily, i.Group, i.Name)?.Description || i.Name;
    const lines = groups.map((group) => {
        const a = lastAppearance.find((i) => i.Group === group);
        const b = after.find((i) => i.Group === group);
        if (!a) return `+ ${label(b)}`;
        if (!b) return `- ${label(a)}`;
        return a.Name === b.Name ? `~ ${label(b)}` : `${label(a)} → ${label(b)}`;
    });
    if (poseChanged) lines.push("Pose changed");
    return lines;
}

function ask(attackerMemberNumber, retaliate, lines) {
    // Two different people: nobody gets the other's items back
    const mixed = asking && asking.attacker !== attackerMemberNumber;
    asking = { attacker: attackerMemberNumber, retaliate: retaliate && !mixed && (asking?.retaliate ?? true) };
    const attacker = findTargetCharacter(attackerMemberNumber);
    const answer = (choice) => {
        const current = asking;
        if (!current) return;
        if (choice === "always" && typeof current.attacker === "number" && !config.whiteList.includes(current.attacker)) {
            config.whiteList.push(current.attacker);
            config.denyList = config.denyList.filter((x) => x !== current.attacker);
            saveData();
        }
        if (choice === "deny" && typeof current.attacker === "number" && !config.denyList.includes(current.attacker)) {
            config.denyList.push(current.attacker);
            config.whiteList = config.whiteList.filter((x) => x !== current.attacker);
            config.denyList = config.denyList.filter((x) => x !== current.attacker);
            saveData();
        }
        if (choice === "never" && typeof current.attacker === "number" && !config.denyList.includes(current.attacker)) {
            config.denyList.push(current.attacker);
            saveData();
        }
        if (choice === "accept" || choice === "always") return snapshotCurrent();
        asking = null;
        closeAsk();
        // No retribution when the timer runs out: you may just be away
        applySelfRevertAndRetribution(current.attacker, (choice === "undo" || choice === "deny") && current.retaliate, true);
    };
    openAsk({
        who: attacker ? getNicknameSafe(attacker) : "Someone",
        lines,
        canAlways: typeof attackerMemberNumber === "number",
        answer
    });
}

function applySelfRevertAndRetribution(attackerMemberNumber, retaliate, decided = false) {
    try {
        if (Date.now() < suppressAuraUntil) {
            note(attackerMemberNumber, "ignored: paused after your own edit");
            snapshotCurrent();
            return;
        }
        if (!config.enabled || !lastAppearance || typeof ServerAppearanceBundle !== "function") {
            note(attackerMemberNumber, "allowed: aura is off or has no snapshot");
            snapshotCurrent();
            return;
        }
        if (typeof attackerMemberNumber === "number" && config.whiteList.includes(attackerMemberNumber)) {
            note(attackerMemberNumber, "allowed: on your whitelist");
            if (!asking) snapshotCurrent(); // an open prompt still needs its answer
            return;
        }

        const currentAppearance = ServerAppearanceBundle(Player.Appearance);
        const currentPose = Array.isArray(Player.ActivePose) ? [...Player.ActivePose] : [];

        const changedGroups = getChangedGroups(lastAppearance, currentAppearance);
        const poseChanged = config.triggers.pose && JSON.stringify(lastPose) !== JSON.stringify(currentPose);
        if (!changedGroups.length && !poseChanged) {
            const seen = [...new Set([...lastAppearance, ...currentAppearance].map((i) => i.Group))].filter((g) =>
                JSON.stringify(lastAppearance.find((i) => i.Group === g)) !== JSON.stringify(currentAppearance.find((i) => i.Group === g)));
            note(attackerMemberNumber, seen.length ? `allowed: no ticked trigger covers ${seen.join(", ")}` : "nothing differs from the snapshot");
            snapshotCurrent();
            return;
        }

        note(attackerMemberNumber, `${config.askBeforeKeeping && !decided && !config.denyList.includes(attackerMemberNumber) ? "asking about" : "undoing"} ${changedGroups.join(", ") || "pose"}`);

        const denied = config.denyList.includes(attackerMemberNumber);
        // A denied change on top of someone else's pending one: nobody gets the other's items back
        if (denied && asking && asking.attacker !== attackerMemberNumber) retaliate = false;

        if (config.askBeforeKeeping && !decided && !denied) {
            ask(attackerMemberNumber, retaliate, describeChanges(changedGroups, currentAppearance, poseChanged));
            return;
        }

        const beforeSet = new Set(lastAppearance.map((i) => JSON.stringify(i)));
        const addedItems = currentAppearance.filter((i) =>
            changedGroups.includes(i.Group) && i.Group.startsWith("Item") && i.Group !== "ItemScript" && !beforeSet.has(JSON.stringify(i)));

        if (changedGroups.length) restoreGroups(changedGroups);

        if (poseChanged && typeof ServerSend === "function") {
            Player.ActivePose = [...lastPose];
            if (typeof CharacterRefresh === "function") {
                CharacterRefresh(Player, false);
            }
            ServerSend("ChatRoomCharacterPoseUpdate", { Pose: lastPose });
        }

        const attacker = findTargetCharacter(attackerMemberNumber);
        const attackerName = attacker ? getNicknameSafe(attacker) : `Player ${attackerMemberNumber ?? "Unknown"}`;
        const playerName = getNicknameSafe(Player);

        sendRoomAction(`${attackerName} tried to touch ${playerName}, but ${playerName} was protected by the power of void`);

        const retriableItems = addedItems.filter((item) => resolveRawGroup(item) !== "ItemHandheld");
        const canRetribute =
            retaliate && config.retribution &&
            attacker &&
            attacker.MemberNumber !== Player.MemberNumber &&
            retriableItems.length > 0 &&
            (typeof ServerChatRoomGetAllowItem !== "function" || ServerChatRoomGetAllowItem(Player, attacker));

        if (canRetribute && typeof ServerAppearanceBundle === "function") {
            sendRoomAction(`Retribution: Used restraints are returned to ${attackerName}`);
            ServerSend("ChatRoomCharacterUpdate", {
                ID: attacker.OnlineID ?? attacker.AccountName?.replace("Online-", ""),
                ActivePose: attacker.ActivePose,
                Appearance: ServerAppearanceBundle(attacker.Appearance).concat(retriableItems)
            });
        }

        snapshotCurrent();
    } catch (err) {
        logError("applySelfRevertAndRetribution", err, { attackerMemberNumber });
    }
}

export function scheduleSelfRevert(attackerMemberNumber, retaliate = true) {
    if (Date.now() < suppressAuraUntil) {
        note(attackerMemberNumber, "ignored: paused after your own edit");
        snapshotCurrent();
        return;
    }
    if (!config.enabled) {
        note(attackerMemberNumber, "allowed: aura is off");
        snapshotCurrent();
        return;
    }
    if (pendingTimer !== null) {
        clearTimeout(pendingTimer);
    }
    pendingTimer = setTimeout(() => {
        pendingTimer = null;
        applySelfRevertAndRetribution(attackerMemberNumber, retaliate);
    }, Math.max(0, Number(config.delayMs) || 0));
}
