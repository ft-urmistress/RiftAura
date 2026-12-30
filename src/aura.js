import { config, logError } from "./core.js";

let lastAppearance = null;
let lastPose = [];
let pendingTimer = null;
let suppressAuraUntil = 0;

export const isPending = () => pendingTimer !== null;

export function snapshotCurrent() {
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

function sendRoomAction(text) {
    if (typeof ServerSend === "function") {
        ServerSend("ChatRoomChat", {
            Content: text,
            Type: "Action",
            Dictionary: [{ Text: text }]
        });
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
    ChatRoomCharacterUpdate(Player);
}

function applySelfRevertAndRetribution(attackerMemberNumber, retaliate) {
    try {
        if (Date.now() < suppressAuraUntil) {
            snapshotCurrent();
            return;
        }
        if (!config.enabled || !lastAppearance || typeof ServerAppearanceBundle !== "function") {
            snapshotCurrent();
            return;
        }
        if (typeof attackerMemberNumber === "number" && config.whiteList.includes(attackerMemberNumber)) {
            snapshotCurrent();
            return;
        }

        const currentAppearance = ServerAppearanceBundle(Player.Appearance);
        const currentPose = Array.isArray(Player.ActivePose) ? [...Player.ActivePose] : [];

        const changedGroups = getChangedGroups(lastAppearance, currentAppearance);
        const poseChanged = config.triggers.pose && JSON.stringify(lastPose) !== JSON.stringify(currentPose);
        if (!changedGroups.length && !poseChanged) {
            snapshotCurrent();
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
        snapshotCurrent();
        return;
    }
    if (!config.enabled) {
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
