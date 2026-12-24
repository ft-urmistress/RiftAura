import { resolveRawGroup, pauseAuraGuard, snapshotCurrent } from "./aura.js";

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

export function parseCode(code) {
    let text = String(code ?? "").trim();
    if (!text) throw new Error("Paste a code first.");
    if (text[0] !== "[") text = LZString.decompressFromBase64(text);
    const bundle = text ? JSON.parse(text) : null;
    if (!Array.isArray(bundle) || !bundle.every((i) => typeof i?.Group === "string" && typeof i?.Name === "string")) {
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
