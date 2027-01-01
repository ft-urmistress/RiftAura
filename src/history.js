import { logError } from "./core.js";
import { pauseAuraGuard, snapshotCurrent } from "./aura.js";

const LIMIT = 50; // per player, kept until the game is reloaded
export const history = new Map(); // member number -> newest first
export const listeners = { onChange: null };

const label = (i) => AssetGet(Player.AssetFamily, i.Group, i.Name)?.Description || i.Name;

function diff(before, after) {
    const old = new Map(before.map((i) => [i.Group, i]));
    const now = new Map(after.map((i) => [i.Group, i]));
    const lines = [];
    for (const [group, item] of now) {
        const prev = old.get(group);
        if (!prev) lines.push(`+ ${label(item)}`);
        else if (prev.Name !== item.Name) lines.push(`${label(prev)} → ${label(item)}`);
        else if (JSON.stringify(prev) !== JSON.stringify(item)) lines.push(`~ ${label(item)}`);
    }
    for (const [group, item] of old) if (!now.has(group)) lines.push(`- ${label(item)}`);
    return lines;
}

export function record(target, sourceNumber = null) {
    try {
        if (!target?.MemberNumber || !target.Appearance) return;
        const list = history.get(target.MemberNumber) ?? [];
        const bundle = structuredClone(ServerAppearanceBundle(target.Appearance));
        const changes = list.length ? diff(list[0].bundle, bundle) : [];
        if (list.length && !changes.length) return;
        const source = ChatRoomCharacter.find((c) => c.MemberNumber === sourceNumber)
            ?? (sourceNumber === Player.MemberNumber ? Player : null);
        list.unshift({
            time: Date.now(),
            by: source ? `${CharacterNickname(source)} (${source.MemberNumber})` : "Unknown",
            initial: !list.length,
            changes,
            bundle
        });
        if (list.length > LIMIT) list.length = LIMIT;
        history.set(target.MemberNumber, list);
        listeners.onChange?.();
    } catch (err) {
        logError("history", err);
    }
}

export function revertTo(target, entry) {
    const self = target.MemberNumber === Player.MemberNumber;
    if (!self && (CurrentScreen !== "ChatRoom" || !ChatRoomCharacter.includes(target)
        || !ServerChatRoomGetAllowItem(Player, target))) {
        throw new Error("You don't have permission to change this player, or they left.");
    }
    if (self) pauseAuraGuard(1500);
    ServerAppearanceLoadFromBundle(target, target.AssetFamily, structuredClone(entry.bundle), Player.MemberNumber);
    CharacterRefresh(target, false);
    if (self) ServerPlayerAppearanceSync();
    if (CurrentScreen === "ChatRoom") ChatRoomCharacterUpdate(target);
    if (self) snapshotCurrent();
    record(target, Player.MemberNumber);
}

export function loadHistory(mod) {
    const find = (number) => (number === Player.MemberNumber ? Player
        : ChatRoomCharacter.find((c) => c.MemberNumber === number));
    const after = (name, fn) => {
        try {
            mod.hookFunction(name, 0, (args, next) => {
                const ret = next(args);
                // Some of these are async, so wait for the game to finish
                Promise.resolve(ret).then(() => fn(args[0])).catch((err) => logError(`history:${name}`, err));
                return ret;
            });
        } catch (err) { logError(`hook:${name}`, err); }
    };

    after("ChatRoomCharacterItemUpdate", (target) => record(target, Player.MemberNumber));
    after("ChatRoomSyncItem", (d) => record(find(d?.Item?.Target), d?.Source));
    after("ChatRoomSyncSingle", (d) => record(find(d?.Character?.MemberNumber), d?.SourceMemberNumber));
    after("ChatRoomSync", () => ChatRoomCharacter.forEach((c) => record(c)));
    after("ChatRoomSyncMemberJoin", (d) => record(find(d?.SourceMemberNumber)));

    const scan = () => (CurrentScreen === "ChatRoom" ? ChatRoomCharacter : [Player]).forEach((c) => record(c));
    scan();
    // Catches changes that no hook reported (shown as "Unknown")
    setInterval(scan, 1000);
}
