import { resolveRawGroup, pauseAuraGuard, snapshotCurrent } from "./aura.js";
import { record } from "./history.js";

const LOCK_KEYS = ["LockedBy", "LockMemberNumber", "LockMemberName", "CombinationNumber", "Password", "Hint",
    "LockSet", "RemoveItem", "RemoveTimer", "ShowTimer", "EnableRandomInput", "MemberNumberList", "MemberNumberListKeys"];

export const isItemGroup = (item) => resolveRawGroup(item).startsWith("Item");
export const isClothing = (item) => item.Asset.Group.Category === "Appearance" && item.Asset.Group.Clothing;
export const CATEGORIES = [["clothes", "Clothes"], ["cosplay", "Cosplay"], ["body", "Body"], ["restraints", "Restraints & items"],
    ["collar", "Collar"], ["piercing", "Piercings"]];

export function categoryOf(item) {
    const group = resolveRawGroup(item);
    if (group === "ItemScript") return null;
    if (group.startsWith("ItemNeck")) return "collar";
    if (group === "ItemNose" || group.endsWith("Piercings")) return "piercing";
    if (group.startsWith("Item")) return "restraints";
    if (item.Asset.Group.Category !== "Appearance") return null;
    if (!item.Asset.Group.Clothing) return "body";
    return item.Asset.Group.BodyCosplay || item.Asset.BodyCosplay ? "cosplay" : "clothes";
}

const inScope = (item, scope) => Boolean(scope[categoryOf(item)]);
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
    let bundle = ServerAppearanceBundle(Player.Appearance.filter((i) => inScope(i, scope)));
    if (!scope.locks) bundle = bundle.map(stripLock);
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

// What the target would look like after the code. Used by both the preview and wearing it.
export function planCode(target, code, scope) {
    const self = target.MemberNumber === Player.MemberNumber;
    const allowed = { ...scope };
    if (!self) {
        allowed.locks = false; // never add locks to other people
        if (!(Player.CanChangeClothesOn?.(target) ?? true)) allowed.clothes = allowed.cosplay = false;
        if (target.OnlineSharedSettings?.BlockBodyCosplay) allowed.cosplay = false;
        if (!target.OnlineSharedSettings?.AllowFullWardrobeAccess) allowed.body = false;
    }
    const blocked = (i) => !self && isItemGroup(i) && InventoryBlockedOrLimited(target, i);

    const incoming = parseCode(code)
        .map((b) => ServerBundledItemToAppearanceItem(target.AssetFamily, allowed.locks ? b : stripLock(b)))
        .filter((i) => i && inScope(i, allowed));
    const provided = new Set(incoming.map(resolveRawGroup));

    const kept = target.Appearance.filter((i) => {
        if (!inScope(i, allowed) || isLocked(i) || blocked(i)) return true;
        // Body parts are only swapped, never removed
        return categoryOf(i) === "body" && !provided.has(resolveRawGroup(i));
    });
    const used = new Set(kept.map(resolveRawGroup));
    const added = incoming.filter((i) => !used.has(resolveRawGroup(i)) && !blocked(i));
    return { result: kept.concat(added), incoming, added: added.length, skipped: incoming.length - added.length };
}

export function canDress(target) {
    return CurrentScreen === "ChatRoom" && ChatRoomCharacter.includes(target) && Player.CanInteract()
        && ServerChatRoomGetAllowItem(Player, target)
        && !target.HasOnBlacklist?.(Player) && !target.HasOnGhostlist?.(Player);
}

// Your own locked items stay; other players' permissions, locks and blocked items are respected
export function applyCodeTo(target, code, scope) {
    const self = target.MemberNumber === Player.MemberNumber;
    if (!self && !canDress(target)) throw new Error("You don't have permission to change this player.");
    const plan = planCode(target, code, scope);
    if (!plan.incoming.length) throw new Error("The code has nothing for the selected categories.");

    if (self) {
        pauseAuraGuard(1500);
        Player.Appearance = plan.result;
        commit();
    } else {
        target.Appearance = plan.result;
        CharacterRefresh(target, false);
        ChatRoomCharacterUpdate(target);
        record(target, Player.MemberNumber);
    }
    return { added: plan.added, skipped: plan.skipped };
}
