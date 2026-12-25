import bcModSdk from "bondage-club-mod-sdk";
import { config, logError } from "./core.js";

// Blocks harmful LSCG spells aimed at you. Runs before LSCG sees the message.
export function handleSpell(data) {
    try {
        if (!config.enabled || !config.triggers.magic || data?.Content !== "LSCGMsg") return false;
        const sender = data.Sender;
        if (typeof sender !== "number" || sender === Player.MemberNumber || config.whiteList.includes(sender)) return false;
        const message = data.Dictionary?.[0]?.message;
        const spell = message?.command?.args?.find((a) => a?.name === "spell")?.value;
        if (message?.command?.name !== "spell" || !spell || message.target !== Player.MemberNumber) return false;
        const magic = window.LSCG?.getModule("MagicModule");
        if (magic?.SpellIsBeneficial?.(spell)) return false;

        const caster = ChatRoomCharacter.find((c) => c.MemberNumber === sender);
        if (!caster) return false;
        const say = (text) => ServerSend("ChatRoomChat", { Type: "Action", Content: text, Dictionary: [{ Tag: text, Text: text }] });
        say(`${CharacterNickname(caster)}'s spell ${spell.Name} fizzles against ${CharacterNickname(Player)}'s aura.`);

        const version = bcModSdk.getModsInfo().find((m) => m.name === "LSCG")?.version;
        if (config.retribution && version && ServerChatRoomGetAllowItem(Player, caster)) {
            say(`The spell ${spell.Name} bounces back at ${CharacterNickname(caster)}.`);
            ServerSend("ChatRoomChat", {
                Type: "Hidden",
                Content: "LSCGMsg",
                Dictionary: [{ message: { IsLSCG: true, type: "command", reply: false, target: sender, version,
                    command: { name: "spell", args: [{ name: "spell", value: spell }] } } }]
            });
        }
        return true;
    } catch (err) {
        logError("magic", err);
        return false;
    }
}
