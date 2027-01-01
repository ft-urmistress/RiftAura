import { resolveRawGroup, pauseAuraGuard, snapshotCurrent } from "./aura.js";
import { record } from "./history.js";

const LOCK_KEYS = ["LockedBy", "LockMemberNumber", "LockMemberName", "CombinationNumber", "Password", "Hint",
    "LockSet", "RemoveItem", "RemoveTimer", "ShowTimer", "EnableRandomInput", "MemberNumberList", "MemberNumberListKeys"];

export const isItemGroup = (item) => resolveRawGroup(item).startsWith("Item");
export const isClothing = (item) => item.Asset.Group.Category === "Appearance" && item.Asset.Group.Clothing;
const inScope = (item, scope) => (scope.clothes && isClothing(item)) || (scope.restraints && isItemGroup(item));
export const isLocked = (item) => Boolean(item?.Property?.LockedBy);

function commit() {
    CharacterRefresh(Player, false);
    ServerPlayerAppearanceSync();
    if (CurrentScreen === "ChatRoom") ChatRoomCharacterUpdate(Player);
    snapshotCurrent();
    record(Player, Player.MemberNumber);
}

export function removeItems(groups, includeLocked = false) {
    const targets = Player.Appearance.filter((i) => isItemGroup(i) && groups.includes(resolveRawGroup(i))
        && (includeLocked || !isLocked(i))).map(resolveRawGroup);
    if (!targets.length) return 0;
    pauseAuraGuard(1500);
    for (const group of targets) InventoryRemove(Player, group, false);
    commit();
    return targets.length;
}

export function removeAllRestraints(includeLocked = false) {
    return removeItems(Player.Appearance.filter((i) => i.Asset.IsRestraint).map(resolveRawGroup), includeLocked);
}

// Same format as the BC wardrobe and BCX: LZString base64 of an item bundle array
export function exportCode(scope) {
    const bundle = ServerAppearanceBundle(Player.Appearance.filter((i) => inScope(i, scope)));
    return LZString.compressToBase64(JSON.stringify(bundle));
}

const FORMATS = {
    base64: (s) => LZString.compressToBase64(s),
    utf16: (s) => LZString.compressToUTF16(s),
    btoa: (s) => btoa(encodeURI(s))
};

// Other players' lock passwords are never copied
export function exportCharacter(target, format = "base64") {
    if (target.MemberNumber !== Player.MemberNumber
        && (target.HasOnBlacklist?.(Player) || target.HasOnGhostlist?.(Player))) {
        throw new Error("You are blacklisted or ghosted by this player.");
    }
    let bundle = ServerAppearanceBundle(target.Appearance);
    if (target.MemberNumber !== Player.MemberNumber) bundle = bundle.map(stripLock);
    return FORMATS[format](JSON.stringify(bundle));
}

function decode(code) {
    const raw = String(code ?? "");
    if (!raw.trim()) throw new Error("Paste a code first.");
    const attempts = [
        () => raw.trim(),
        () => LZString.decompressFromBase64(raw.trim()),
        () => LZString.decompressFromUTF16(raw),
        () => decodeURI(atob(raw.trim()))
    ];
    for (const attempt of attempts) {
        try {
            const value = JSON.parse(attempt());
            if (Array.isArray(value)) return value;
        } catch { /* try the next format */ }
    }
    throw new Error("Not a valid appearance code.");
}

export function parseCode(code) {
    const bundle = decode(code);
    if (!bundle.every((i) => typeof i?.Group === "string" && typeof i?.Name === "string")) {
        throw new Error("Not a valid appearance code.");
    }
    return bundle;
}

function stripLock(bundleItem) {
    const copy = structuredClone(bundleItem);
    if (copy.Property) {
        for (const key of LOCK_KEYS) delete copy.Property[key];
        if (Array.isArray(copy.Property.Effect)) copy.Property.Effect = copy.Property.Effect.filter((e) => e !== "Lock");
    }
    return copy;
}

// Replaces the chosen categories with the code's contents. Body and currently locked items are left alone.
export function applyCode(code, scope, keepLocks = false) {
    const incoming = parseCode(code)
        .map((b) => ServerBundledItemToAppearanceItem(Player.AssetFamily, keepLocks ? b : stripLock(b)))
        .filter((i) => i && inScope(i, scope));
    if (!incoming.length) throw new Error("The code has nothing for the selected categories.");

    const kept = Player.Appearance.filter((i) => !inScope(i, scope) || isLocked(i));
    const used = new Set(kept.map(resolveRawGroup));
    const added = incoming.filter((i) => !used.has(resolveRawGroup(i)));

    pauseAuraGuard(1500);
    Player.Appearance = kept.concat(added);
    commit();
    return { added: added.length, skipped: incoming.length - added.length };
}

export function canDress(target) {
    return CurrentScreen === "ChatRoom" && ChatRoomCharacter.includes(target) && Player.CanInteract()
        && ServerChatRoomGetAllowItem(Player, target)
        && !target.HasOnBlacklist?.(Player) && !target.HasOnGhostlist?.(Player);
}

// Like applyCode, for someone else: their permissions, locks and blocked items are respected, and no locks are added
export function applyCodeTo(target, code, scope) {
    if (target.MemberNumber === Player.MemberNumber) return applyCode(code, scope, scope.keepLocks);
    if (!canDress(target)) throw new Error("You don't have permission to change this player.");
    const clothesAllowed = Player.CanChangeClothesOn?.(target) ?? true;
    const allowed = { clothes: scope.clothes && clothesAllowed, restraints: scope.restraints };

    const incoming = parseCode(code)
        .map((b) => ServerBundledItemToAppearanceItem(target.AssetFamily, stripLock(b)))
        .filter((i) => i && inScope(i, allowed));
    if (!incoming.length) throw new Error("Nothing in the code can be put on this player.");

    const kept = target.Appearance.filter((i) => !inScope(i, allowed) || isLocked(i)
        || (isItemGroup(i) && InventoryBlockedOrLimited(target, i)));
    const used = new Set(kept.map(resolveRawGroup));
    const added = incoming.filter((i) => !used.has(resolveRawGroup(i))
        && !(isItemGroup(i) && InventoryBlockedOrLimited(target, i)));

    target.Appearance = kept.concat(added);
    CharacterRefresh(target, false);
    ChatRoomCharacterUpdate(target);
    record(target, Player.MemberNumber);
    return { added: added.length, skipped: incoming.length - added.length };
}
