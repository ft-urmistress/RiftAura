import { logError, note } from "./core.js";
import { scheduleSelfRevert } from "./aura.js";

// Second route: listen on the server connection itself, in case the game function hooks are bypassed.
// Our listener runs after the game's own, so the new look is already applied.
export function listenToServer() {
    if (typeof ServerSocket === "undefined" || !ServerSocket?.on) {
        note(Player.MemberNumber, "server connection not found; only function hooks are active");
        return;
    }
    const watch = (event, isMine, source) => ServerSocket.on(event, (data) => {
        try {
            const from = source(data);
            if (!isMine(data) || from === Player.MemberNumber) return;
            note(from, `received ${event}`);
            scheduleSelfRevert(from);
        } catch (err) {
            logError(`socket:${event}`, err);
        }
    });
    watch("ChatRoomSyncItem", (d) => d?.Item?.Target === Player.MemberNumber, (d) => d?.Source);
    watch("ChatRoomSyncSingle", (d) => d?.Character?.MemberNumber === Player.MemberNumber, (d) => d?.SourceMemberNumber);
}
