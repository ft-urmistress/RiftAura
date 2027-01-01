(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/bondage-club-mod-sdk/dist/bcmodsdk.js
  var require_bcmodsdk = __commonJS({
    "node_modules/bondage-club-mod-sdk/dist/bcmodsdk.js"(exports) {
      var bcModSdk3 = function() {
        "use strict";
        const o = "1.2.0";
        function e(o2) {
          alert("Mod ERROR:\n" + o2);
          const e2 = new Error(o2);
          throw console.error(e2), e2;
        }
        const t = new TextEncoder();
        function n(o2) {
          return !!o2 && "object" == typeof o2 && !Array.isArray(o2);
        }
        function r(o2) {
          const e2 = /* @__PURE__ */ new Set();
          return o2.filter((o3) => !e2.has(o3) && e2.add(o3));
        }
        const i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
        function c(o2) {
          a.has(o2) || (a.add(o2), console.warn(o2));
        }
        function s(o2) {
          const e2 = [], t2 = /* @__PURE__ */ new Map(), n2 = /* @__PURE__ */ new Set();
          for (const r3 of f.values()) {
            const i3 = r3.patching.get(o2.name);
            if (i3) {
              e2.push(...i3.hooks);
              for (const [e3, a2] of i3.patches.entries()) t2.has(e3) && t2.get(e3) !== a2 && c(`ModSDK: Mod '${r3.name}' is patching function ${o2.name} with same pattern that is already applied by different mod, but with different pattern:
Pattern:
${e3}
Patch1:
${t2.get(e3) || ""}
Patch2:
${a2}`), t2.set(e3, a2), n2.add(r3.name);
            }
          }
          e2.sort((o3, e3) => e3.priority - o3.priority);
          const r2 = function(o3, e3) {
            if (0 === e3.size) return o3;
            let t3 = o3.toString().replaceAll("\r\n", "\n");
            for (const [n3, r3] of e3.entries()) t3.includes(n3) || c(`ModSDK: Patching ${o3.name}: Patch ${n3} not applied`), t3 = t3.replaceAll(n3, r3);
            return (0, eval)(`(${t3})`);
          }(o2.original, t2);
          let i2 = function(e3) {
            var t3, i3;
            const a2 = null === (i3 = (t3 = m.errorReporterHooks).hookChainExit) || void 0 === i3 ? void 0 : i3.call(t3, o2.name, n2), c2 = r2.apply(this, e3);
            return null == a2 || a2(), c2;
          };
          for (let t3 = e2.length - 1; t3 >= 0; t3--) {
            const n3 = e2[t3], r3 = i2;
            i2 = function(e3) {
              var t4, i3;
              const a2 = null === (i3 = (t4 = m.errorReporterHooks).hookEnter) || void 0 === i3 ? void 0 : i3.call(t4, o2.name, n3.mod), c2 = n3.hook.apply(this, [e3, (o3) => {
                if (1 !== arguments.length || !Array.isArray(e3)) throw new Error(`Mod ${n3.mod} failed to call next hook: Expected args to be array, got ${typeof o3}`);
                return r3.call(this, o3);
              }]);
              return null == a2 || a2(), c2;
            };
          }
          return { hooks: e2, patches: t2, patchesSources: n2, enter: i2, final: r2 };
        }
        function l(o2, e2 = false) {
          let r2 = i.get(o2);
          if (r2) e2 && (r2.precomputed = s(r2));
          else {
            let e3 = window;
            const a2 = o2.split(".");
            for (let t2 = 0; t2 < a2.length - 1; t2++) if (e3 = e3[a2[t2]], !n(e3)) throw new Error(`ModSDK: Function ${o2} to be patched not found; ${a2.slice(0, t2 + 1).join(".")} is not object`);
            const c2 = e3[a2[a2.length - 1]];
            if ("function" != typeof c2) throw new Error(`ModSDK: Function ${o2} to be patched not found`);
            const l2 = function(o3) {
              let e4 = -1;
              for (const n2 of t.encode(o3)) {
                let o4 = 255 & (e4 ^ n2);
                for (let e5 = 0; e5 < 8; e5++) o4 = 1 & o4 ? -306674912 ^ o4 >>> 1 : o4 >>> 1;
                e4 = e4 >>> 8 ^ o4;
              }
              return ((-1 ^ e4) >>> 0).toString(16).padStart(8, "0").toUpperCase();
            }(c2.toString().replaceAll("\r\n", "\n")), d2 = { name: o2, original: c2, originalHash: l2 };
            r2 = Object.assign(Object.assign({}, d2), { precomputed: s(d2), router: () => {
            }, context: e3, contextProperty: a2[a2.length - 1] }), r2.router = /* @__PURE__ */ function(o3) {
              return function(...e4) {
                return o3.precomputed.enter.apply(this, [e4]);
              };
            }(r2), i.set(o2, r2), e3[r2.contextProperty] = r2.router;
          }
          return r2;
        }
        function d() {
          for (const o2 of i.values()) o2.precomputed = s(o2);
        }
        function p() {
          const o2 = /* @__PURE__ */ new Map();
          for (const [e2, t2] of i) o2.set(e2, { name: e2, original: t2.original, originalHash: t2.originalHash, sdkEntrypoint: t2.router, currentEntrypoint: t2.context[t2.contextProperty], hookedByMods: r(t2.precomputed.hooks.map((o3) => o3.mod)), patchedByMods: Array.from(t2.precomputed.patchesSources) });
          return o2;
        }
        const f = /* @__PURE__ */ new Map();
        function u(o2) {
          f.get(o2.name) !== o2 && e(`Failed to unload mod '${o2.name}': Not registered`), f.delete(o2.name), o2.loaded = false, d();
        }
        function g(o2, t2) {
          o2 && "object" == typeof o2 || e("Failed to register mod: Expected info object, got " + typeof o2), "string" == typeof o2.name && o2.name || e("Failed to register mod: Expected name to be non-empty string, got " + typeof o2.name);
          let r2 = `'${o2.name}'`;
          "string" == typeof o2.fullName && o2.fullName || e(`Failed to register mod ${r2}: Expected fullName to be non-empty string, got ${typeof o2.fullName}`), r2 = `'${o2.fullName} (${o2.name})'`, "string" != typeof o2.version && e(`Failed to register mod ${r2}: Expected version to be string, got ${typeof o2.version}`), o2.repository || (o2.repository = void 0), void 0 !== o2.repository && "string" != typeof o2.repository && e(`Failed to register mod ${r2}: Expected repository to be undefined or string, got ${typeof o2.version}`), null == t2 && (t2 = {}), t2 && "object" == typeof t2 || e(`Failed to register mod ${r2}: Expected options to be undefined or object, got ${typeof t2}`);
          const i2 = true === t2.allowReplace, a2 = f.get(o2.name);
          a2 && (a2.allowReplace && i2 || e(`Refusing to load mod ${r2}: it is already loaded and doesn't allow being replaced.
Was the mod loaded multiple times?`), u(a2));
          const c2 = (o3) => {
            let e2 = g2.patching.get(o3.name);
            return e2 || (e2 = { hooks: [], patches: /* @__PURE__ */ new Map() }, g2.patching.set(o3.name, e2)), e2;
          }, s2 = (o3, t3) => (...n2) => {
            var i3, a3;
            const c3 = null === (a3 = (i3 = m.errorReporterHooks).apiEndpointEnter) || void 0 === a3 ? void 0 : a3.call(i3, o3, g2.name);
            g2.loaded || e(`Mod ${r2} attempted to call SDK function after being unloaded`);
            const s3 = t3(...n2);
            return null == c3 || c3(), s3;
          }, p2 = { unload: s2("unload", () => u(g2)), hookFunction: s2("hookFunction", (o3, t3, n2) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to patch a function: Expected function name string, got ${typeof o3}`);
            const i3 = l(o3), a3 = c2(i3);
            "number" != typeof t3 && e(`Mod ${r2} failed to hook function '${o3}': Expected priority number, got ${typeof t3}`), "function" != typeof n2 && e(`Mod ${r2} failed to hook function '${o3}': Expected hook function, got ${typeof n2}`);
            const s3 = { mod: g2.name, priority: t3, hook: n2 };
            return a3.hooks.push(s3), d(), () => {
              const o4 = a3.hooks.indexOf(s3);
              o4 >= 0 && (a3.hooks.splice(o4, 1), d());
            };
          }), patchFunction: s2("patchFunction", (o3, t3) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to patch a function: Expected function name string, got ${typeof o3}`);
            const i3 = l(o3), a3 = c2(i3);
            n(t3) || e(`Mod ${r2} failed to patch function '${o3}': Expected patches object, got ${typeof t3}`);
            for (const [n2, i4] of Object.entries(t3)) "string" == typeof i4 ? a3.patches.set(n2, i4) : null === i4 ? a3.patches.delete(n2) : e(`Mod ${r2} failed to patch function '${o3}': Invalid format of patch '${n2}'`);
            d();
          }), removePatches: s2("removePatches", (o3) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to patch a function: Expected function name string, got ${typeof o3}`);
            const t3 = l(o3);
            c2(t3).patches.clear(), d();
          }), callOriginal: s2("callOriginal", (o3, t3, n2) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to call a function: Expected function name string, got ${typeof o3}`);
            const i3 = l(o3);
            return Array.isArray(t3) || e(`Mod ${r2} failed to call a function: Expected args array, got ${typeof t3}`), i3.original.apply(null != n2 ? n2 : globalThis, t3);
          }), getOriginalHash: s2("getOriginalHash", (o3) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to get hash: Expected function name string, got ${typeof o3}`);
            return l(o3).originalHash;
          }) }, g2 = { name: o2.name, fullName: o2.fullName, version: o2.version, repository: o2.repository, allowReplace: i2, api: p2, loaded: true, patching: /* @__PURE__ */ new Map() };
          return f.set(o2.name, g2), Object.freeze(p2);
        }
        function h() {
          const o2 = [];
          for (const e2 of f.values()) o2.push({ name: e2.name, fullName: e2.fullName, version: e2.version, repository: e2.repository });
          return o2;
        }
        let m;
        const y = void 0 === window.bcModSdk ? window.bcModSdk = function() {
          const e2 = { version: o, apiVersion: 1, registerMod: g, getModsInfo: h, getPatchingInfo: p, errorReporterHooks: Object.seal({ apiEndpointEnter: null, hookEnter: null, hookChainExit: null }) };
          return m = e2, Object.freeze(e2);
        }() : (n(window.bcModSdk) || e("Failed to init Mod SDK: Name already in use"), 1 !== window.bcModSdk.apiVersion && e(`Failed to init Mod SDK: Different version already loaded ('1.2.0' vs '${window.bcModSdk.version}')`), window.bcModSdk.version !== o && alert(`Mod SDK warning: Loading different but compatible versions ('1.2.0' vs '${window.bcModSdk.version}')
One of mods you are using is using an old version of SDK. It will work for now but please inform author to update`), window.bcModSdk);
        return "undefined" != typeof exports && (Object.defineProperty(exports, "__esModule", { value: true }), exports.default = y), y;
      }();
    }
  });

  // src/main.js
  var import_bondage_club_mod_sdk2 = __toESM(require_bcmodsdk());

  // src/core.js
  var VERSION = "2.7.2";
  var config = {
    enabled: true,
    retribution: true,
    restraintsOnly: true,
    askBeforeKeeping: false,
    delayMs: 150,
    whiteList: [],
    triggers: { clothes: true, items: true, pose: true, magic: false, scripts: false },
    cheats: {}
  };
  var errorLogs = [];
  var hooks = { onError: null };
  function logError(source, err, meta = null) {
    const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err ?? "Unknown error");
    errorLogs.unshift({ time: (/* @__PURE__ */ new Date()).toISOString(), source, message, stack: err?.stack || "", meta });
    if (errorLogs.length > 100) errorLogs.length = 100;
    console.error(`[RiftAura:${source}]`, message, meta ?? "");
    hooks.onError?.();
  }
  function sendLocal(text) {
    if (typeof ChatRoomSendLocal === "function" && CurrentScreen === "ChatRoom") ChatRoomSendLocal(text);
    else console.log("[RiftAura]", text);
  }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  }
  function formatDate(value) {
    const d = new Date(value);
    const date = d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", fractionalSecondDigits: 3, hour12: true });
    return `${date}, ${time}`;
  }
  function parseDate(text) {
    const m = /^\s*([a-z]+)\s+(\d{1,2}),?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?\s*([ap])\.?m\.?\s*$/i.exec(text);
    if (!m) return null;
    const [, monthName, day, year, hour, minute, second = "0", ms = "0", half] = m;
    const month = [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december"
    ].indexOf(monthName.toLowerCase());
    if (month < 0 || hour < 1 || hour > 12 || minute > 59 || second > 59) return null;
    const h = Number(hour) % 12 + (half.toLowerCase() === "p" ? 12 : 0);
    const d = new Date(Number(year), month, Number(day), h, Number(minute), Number(second), Number(ms.padEnd(3, "0")));
    return d.getMonth() === month && d.getDate() === Number(day) ? d.getTime() : null;
  }
  function sendRoomAction(text) {
    const key = "RiftAura_Action";
    ServerSend("ChatRoomChat", {
      Type: "Action",
      Content: key,
      Dictionary: [{ Tag: `MISSING TEXT IN "Interface.csv": ${key}`, Text: text }]
    });
  }
  var checks = [];
  function note(from, result) {
    checks.unshift(`${formatDate(Date.now())} | from ${from ?? "unknown"} | ${result}`);
    if (checks.length > 30) checks.length = 30;
  }

  // src/storage.js
  var KEY = "RiftAura";
  var MAX_CHARS = 6e4;
  var data = { outfits: {} };
  var loadFailed = false;
  function loadData() {
    const raw = Player.ExtensionSettings?.[KEY];
    if (!raw) return;
    try {
      const saved = JSON.parse(LZString.decompressFromBase64(raw));
      Object.assign(config, saved.config);
      data.outfits = saved.outfits || {};
    } catch (err) {
      loadFailed = true;
      logError("loadData", err);
    }
  }
  function saveData() {
    if (loadFailed) return false;
    const packed = LZString.compressToBase64(JSON.stringify({ config, outfits: data.outfits }));
    if (packed.length > MAX_CHARS) return false;
    Player.ExtensionSettings[KEY] = packed;
    ServerPlayerExtensionSettingsSync(KEY);
    return true;
  }

  // src/ui/ask.js
  var SECONDS = 30;
  var box = null;
  var timer = null;
  function closeAsk() {
    clearInterval(timer);
    box?.remove();
    box = null;
  }
  function openAsk({ who, lines, canAlways, answer }) {
    closeAsk();
    box = document.createElement("div");
    box.style.cssText = "position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:100001;width:300px;max-width:94vw;max-height:94vh;overflow:auto;background:#0f172a;color:#e5e7eb;border:1px solid #f59e0b;border-radius:10px;padding:10px;font:13px/1.4 sans-serif;box-sizing:border-box;";
    const button = (choice, label2, color) => `<button type="button" data-choice="${choice}" style="padding:6px 10px;margin:4px 4px 0 0;border:0;border-radius:5px;color:#fff;background:${color};cursor:pointer">${label2}</button>`;
    box.innerHTML = `<div><b>${escapeHtml(who)}</b> changed your look:</div>
        ${lines.map((l) => `<div>${escapeHtml(l)}</div>`).join("")}
        <canvas width="175" height="350"></canvas>
        <div>Undo in <span data-left>${SECONDS}</span>s</div>
        ${button("accept", "Accept", "#16a34a")}${button("undo", "Undo", "#991b1b")}
        ${canAlways ? button("always", "Always allow", "#334155") : ""}`;
    document.body.appendChild(box);
    box.querySelectorAll("[data-choice]").forEach((b) => {
      b.onclick = () => answer(b.dataset.choice);
    });
    const canvas = box.querySelector("canvas");
    canvas.style.cssText = "display:block!important;position:static!important;transform:none!important;margin:6px auto!important;width:175px!important;height:350px!important;pointer-events:none!important;";
    const ctx = canvas.getContext("2d");
    const ends = Date.now() + SECONDS * 1e3;
    const tick = () => {
      const left = Math.ceil((ends - Date.now()) / 1e3);
      if (left <= 0) return answer("timeout");
      box.querySelector("[data-left]").textContent = left;
      try {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        DrawCharacter(Player, 0, 0, 0.35, false, ctx);
      } catch (err) {
        logError("askPreview", err);
      }
    };
    timer = setInterval(tick, 500);
    tick();
  }

  // src/aura.js
  var lastAppearance = null;
  var lastPose = [];
  var pendingTimer = null;
  var suppressAuraUntil = 0;
  var asking = null;
  var isPending = () => pendingTimer !== null || asking !== null;
  function snapshotCurrent() {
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
  function pauseAuraGuard(ms = 800) {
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
  function resolveRawGroup(item) {
    if (!item) return "";
    if (typeof item.Group === "string" && item.Group) return item.Group;
    if (typeof item.Asset?.Group === "string" && item.Asset.Group) return item.Asset.Group;
    if (typeof item.Asset?.Group?.Name === "string" && item.Asset.Group.Name) return item.Asset.Group.Name;
    return "";
  }
  function isRestraintBundle(item) {
    return Boolean(AssetGet(Player.AssetFamily, item.Group, item.Name)?.IsRestraint);
  }
  function getChangedGroups(before, after) {
    const find = (list2, group) => list2.find((i) => i.Group === group);
    const groups = new Set([...before, ...after].map((i) => i.Group));
    return [...groups].filter((group) => {
      const a = find(before, group);
      const b = find(after, group);
      if (JSON.stringify(a) === JSON.stringify(b)) return false;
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
    const restored = lastAppearance.filter((i) => groups.includes(i.Group)).map((i) => ServerBundledItemToAppearanceItem(Player.AssetFamily, i)).filter(Boolean);
    Player.Appearance = Player.Appearance.filter((i) => !groups.includes(resolveRawGroup(i))).concat(restored);
    CharacterRefresh(Player, false);
    if (CurrentScreen === "ChatRoom") ChatRoomCharacterUpdate(Player);
    else ServerPlayerAppearanceSync();
  }
  function describeChanges(groups, after, poseChanged) {
    const label2 = (i) => AssetGet(Player.AssetFamily, i.Group, i.Name)?.Description || i.Name;
    const lines = groups.map((group) => {
      const a = lastAppearance.find((i) => i.Group === group);
      const b = after.find((i) => i.Group === group);
      if (!a) return `+ ${label2(b)}`;
      if (!b) return `- ${label2(a)}`;
      return a.Name === b.Name ? `~ ${label2(b)}` : `${label2(a)} → ${label2(b)}`;
    });
    if (poseChanged) lines.push("Pose changed");
    return lines;
  }
  function ask(attackerMemberNumber, retaliate, lines) {
    const mixed = asking && asking.attacker !== attackerMemberNumber;
    asking = { attacker: attackerMemberNumber, retaliate: retaliate && !mixed && (asking?.retaliate ?? true) };
    const attacker = findTargetCharacter(attackerMemberNumber);
    const answer = (choice) => {
      const current = asking;
      if (!current) return;
      if (choice === "always" && typeof current.attacker === "number" && !config.whiteList.includes(current.attacker)) {
        config.whiteList.push(current.attacker);
        saveData();
      }
      if (choice === "accept" || choice === "always") return snapshotCurrent();
      asking = null;
      closeAsk();
      applySelfRevertAndRetribution(current.attacker, choice === "undo" && current.retaliate, true);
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
        if (!asking) snapshotCurrent();
        return;
      }
      const currentAppearance = ServerAppearanceBundle(Player.Appearance);
      const currentPose = Array.isArray(Player.ActivePose) ? [...Player.ActivePose] : [];
      const changedGroups = getChangedGroups(lastAppearance, currentAppearance);
      const poseChanged = config.triggers.pose && JSON.stringify(lastPose) !== JSON.stringify(currentPose);
      if (!changedGroups.length && !poseChanged) {
        const seen = [...new Set([...lastAppearance, ...currentAppearance].map((i) => i.Group))].filter((g) => JSON.stringify(lastAppearance.find((i) => i.Group === g)) !== JSON.stringify(currentAppearance.find((i) => i.Group === g)));
        note(attackerMemberNumber, seen.length ? `allowed: no ticked trigger covers ${seen.join(", ")}` : "nothing differs from the snapshot");
        snapshotCurrent();
        return;
      }
      note(attackerMemberNumber, `${config.askBeforeKeeping && !decided ? "asking about" : "undoing"} ${changedGroups.join(", ") || "pose"}`);
      if (config.askBeforeKeeping && !decided) {
        ask(attackerMemberNumber, retaliate, describeChanges(changedGroups, currentAppearance, poseChanged));
        return;
      }
      const beforeSet = new Set(lastAppearance.map((i) => JSON.stringify(i)));
      const addedItems = currentAppearance.filter((i) => changedGroups.includes(i.Group) && i.Group.startsWith("Item") && i.Group !== "ItemScript" && !beforeSet.has(JSON.stringify(i)));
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
      const canRetribute = retaliate && config.retribution && attacker && attacker.MemberNumber !== Player.MemberNumber && retriableItems.length > 0 && (typeof ServerChatRoomGetAllowItem !== "function" || ServerChatRoomGetAllowItem(Player, attacker));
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
  function scheduleSelfRevert(attackerMemberNumber, retaliate = true) {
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

  // src/commands.js
  function getCommandSummary() {
    return [
      "[RiftAura Commands]",
      "/aura on | off — Enable or disable Chaos Aura",
      "/aura whitelist add <id> | remove <id> | list — Manage whitelisted MemberNumbers",
      "/aura retribution [on|off] — Toggle or set restraint retribution",
      "/aura snapshot — Re-snapshot current appearance & pose",
      "/aura errors [clear] — View or clear recent error logs",
      "/aura help — Show this command list"
    ].join("\n");
  }
  function handleAuraCommand(rawArgs = "") {
    const parts = rawArgs.trim().split(/\s+/).filter(Boolean);
    const sub = (parts[0] || "help").toLowerCase();
    if (sub === "help") {
      sendLocal(getCommandSummary());
      return;
    }
    if (sub === "errors") {
      if ((parts[1] || "").toLowerCase() === "clear") {
        errorLogs.length = 0;
        hooks.onError?.();
        sendLocal("[RiftAura] Error log cleared.");
        return;
      }
      if (!errorLogs.length) {
        sendLocal("[RiftAura] No errors recorded.");
        return;
      }
      const summary = errorLogs.slice(0, 5).map((e) => `[${formatDate(e.time)}] ${e.source}: ${e.message}`).join("\n");
      sendLocal(`[RiftAura] Recent errors (${errorLogs.length}):
${summary}`);
      return;
    }
    if (sub === "on") {
      config.enabled = true;
      saveData();
      snapshotCurrent();
      sendLocal("[RiftAura] Enabled and re-snapshotted current appearance.");
      return;
    }
    if (sub === "off") {
      config.enabled = false;
      saveData();
      sendLocal("[RiftAura] Disabled.");
      return;
    }
    if (sub === "snapshot") {
      snapshotCurrent();
      sendLocal("[RiftAura] Snapshot updated to current appearance and pose.");
      return;
    }
    if (sub === "retribution") {
      const mode = (parts[1] || "").toLowerCase();
      config.retribution = mode === "on" ? true : mode === "off" ? false : !config.retribution;
      saveData();
      sendLocal(`[RiftAura] Retribution is now ${config.retribution ? "ON" : "OFF"}.`);
      return;
    }
    if (sub === "whitelist") {
      const action = (parts[1] || "list").toLowerCase();
      const id = Number(parts[2]);
      if (action === "list") {
        sendLocal(`[RiftAura] Whitelist: ${config.whiteList.length ? config.whiteList.join(", ") : "(empty)"}`);
        return;
      }
      if (!Number.isInteger(id) || id <= 0) {
        sendLocal("[RiftAura] Please provide a valid numeric MemberNumber, e.g. /aura whitelist add 12345");
        return;
      }
      if (action === "add") {
        if (!config.whiteList.includes(id)) config.whiteList.push(id);
        saveData();
        sendLocal(`[RiftAura] Added ${id} to whitelist.`);
        return;
      }
      if (action === "remove") {
        config.whiteList = config.whiteList.filter((x) => x !== id);
        saveData();
        sendLocal(`[RiftAura] Removed ${id} from whitelist.`);
        return;
      }
    }
    sendLocal(getCommandSummary());
  }

  // src/magic.js
  var import_bondage_club_mod_sdk = __toESM(require_bcmodsdk());
  function handleSpell(data2) {
    try {
      if (!config.enabled || !config.triggers.magic || data2?.Content !== "LSCGMsg") return false;
      const sender = data2.Sender;
      if (typeof sender !== "number" || sender === Player.MemberNumber || config.whiteList.includes(sender)) return false;
      const message = data2.Dictionary?.[0]?.message;
      const spell = message?.command?.args?.find((a) => a?.name === "spell")?.value;
      if (message?.command?.name !== "spell" || !spell || message.target !== Player.MemberNumber) return false;
      const magic = window.LSCG?.getModule("MagicModule");
      if (magic?.SpellIsBeneficial?.(spell)) return false;
      const caster = ChatRoomCharacter.find((c) => c.MemberNumber === sender);
      if (!caster) return false;
      sendRoomAction(`${CharacterNickname(caster)}'s spell ${spell.Name} fizzles against ${CharacterNickname(Player)}'s aura.`);
      const version = import_bondage_club_mod_sdk.default.getModsInfo().find((m) => m.name === "LSCG")?.version;
      if (config.retribution && version && ServerChatRoomGetAllowItem(Player, caster)) {
        sendRoomAction(`The spell ${spell.Name} bounces back at ${CharacterNickname(caster)}.`);
        ServerSend("ChatRoomChat", {
          Type: "Hidden",
          Content: "LSCGMsg",
          Dictionary: [{ message: {
            IsLSCG: true,
            type: "command",
            reply: false,
            target: sender,
            version,
            command: { name: "spell", args: [{ name: "spell", value: spell }] }
          } }]
        });
      }
      return true;
    } catch (err) {
      logError("magic", err);
      return false;
    }
  }

  // src/cheats.js
  var on = (key) => Boolean(config.cheats[key]);
  function applySkillBoost() {
    for (const skill of Player.Skill) {
      if (on("skillBoost")) {
        skill.ModifierLevel = 5;
        skill.ModifierTimeout = Date.now() + 36e5;
      } else {
        delete skill.ModifierLevel;
        delete skill.ModifierTimeout;
      }
    }
    ServerSend("AccountUpdate", { Skill: Player.Skill });
  }
  function refreshCanvases() {
    if (typeof ChatRoomCharacter !== "undefined") ChatRoomCharacter.forEach((c) => CharacterLoadCanvas(c));
    CharacterLoadCanvas(Player);
  }
  function getAllItems() {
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
  function loadCheats(mod) {
    const hook = (name, fn) => {
      try {
        mod.hookFunction(name, 0, fn);
      } catch (err) {
        logError(`hook:${name}`, err);
      }
    };
    hook("ChatRoomDrawArousalOverlay", (args, next) => on("noArousalOverlay") ? false : next(args));
    hook("StruggleMinigameStart", (args, next) => {
      const ret = next(args);
      const [C, game] = args;
      if (C && on(`skip${game}`) && (C.MemberNumber === Player.MemberNumber || ServerChatRoomGetAllowItem(Player, C))) {
        if (game === "LockPick") StruggleLockPickSuccessTime = Date.now();
        else StruggleProgress = 100;
      }
      return ret;
    });
    hook("ExtendedItemLoad", (args, next) => {
      const ret = next(args);
      const password = DialogFocusSourceItem?.Property?.Password;
      if (on("showPasswords") && password && CharacterGetCurrent()?.MemberNumber === Player.MemberNumber && ["PasswordPadlock", "TimerPasswordPadlock"].includes(DialogFocusItem?.Asset?.Name)) {
        setTimeout(() => document.getElementById("Password")?.setAttribute("placeholder", password), 200);
      }
      return ret;
    });
    hook("CommonDrawAppearanceBuild", (args, next) => {
      if (on("xray")) {
        args[0].AppearanceLayers?.forEach(({ Asset: a }) => {
          if (a.Group?.Clothing) a.DynamicBeforeDraw = true;
        });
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
    setInterval(() => {
      if (on("skillBoost")) applySkillBoost();
    }, 1e5);
  }

  // src/history.js
  var LIMIT = 50;
  var history = /* @__PURE__ */ new Map();
  var listeners = { onChange: null };
  var label = (i) => AssetGet(Player.AssetFamily, i.Group, i.Name)?.Description || i.Name;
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
  function record(target, sourceNumber = null) {
    try {
      if (!target?.MemberNumber || !target.Appearance) return;
      const list2 = history.get(target.MemberNumber) ?? [];
      const bundle = structuredClone(ServerAppearanceBundle(target.Appearance));
      const changes = list2.length ? diff(list2[0].bundle, bundle) : [];
      if (list2.length && !changes.length) return;
      const source = ChatRoomCharacter.find((c) => c.MemberNumber === sourceNumber) ?? (sourceNumber === Player.MemberNumber ? Player : null);
      list2.unshift({
        time: Date.now(),
        by: source ? `${CharacterNickname(source)} (${source.MemberNumber})` : "Unknown",
        initial: !list2.length,
        changes,
        bundle
      });
      if (list2.length > LIMIT) list2.length = LIMIT;
      history.set(target.MemberNumber, list2);
      listeners.onChange?.();
    } catch (err) {
      logError("history", err);
    }
  }
  function revertTo(target, entry) {
    const self = target.MemberNumber === Player.MemberNumber;
    if (!self && (CurrentScreen !== "ChatRoom" || !ChatRoomCharacter.includes(target) || !ServerChatRoomGetAllowItem(Player, target))) {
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
  function loadHistory(mod) {
    const find = (number) => number === Player.MemberNumber ? Player : ChatRoomCharacter.find((c) => c.MemberNumber === number);
    const after = (name, fn) => {
      try {
        mod.hookFunction(name, 0, (args, next) => {
          const ret = next(args);
          Promise.resolve(ret).then(() => fn(args[0])).catch((err) => logError(`history:${name}`, err));
          return ret;
        });
      } catch (err) {
        logError(`hook:${name}`, err);
      }
    };
    after("ChatRoomCharacterItemUpdate", (target) => record(target, Player.MemberNumber));
    after("ChatRoomSyncItem", (d) => record(find(d?.Item?.Target), d?.Source));
    after("ChatRoomSyncSingle", (d) => record(find(d?.Character?.MemberNumber), d?.SourceMemberNumber));
    after("ChatRoomSync", () => ChatRoomCharacter.forEach((c) => record(c)));
    after("ChatRoomSyncMemberJoin", (d) => record(find(d?.SourceMemberNumber)));
    const scan = () => (CurrentScreen === "ChatRoom" ? ChatRoomCharacter : [Player]).forEach((c) => record(c));
    scan();
    setInterval(scan, 1e3);
  }

  // src/backup.js
  function listenToServer() {
    if (typeof ServerSocket === "undefined" || !ServerSocket?.on) {
      note(Player.MemberNumber, "server connection not found; only function hooks are active");
      return;
    }
    const watch = (event, isMine, source) => ServerSocket.on(event, (data2) => {
      try {
        const from = source(data2);
        if (!isMine(data2) || from === Player.MemberNumber) return;
        note(from, `received ${event}`);
        scheduleSelfRevert(from);
      } catch (err) {
        logError(`socket:${event}`, err);
      }
    });
    watch("ChatRoomSyncItem", (d) => d?.Item?.Target === Player.MemberNumber, (d) => d?.Source);
    watch("ChatRoomSyncSingle", (d) => d?.Character?.MemberNumber === Player.MemberNumber, (d) => d?.SourceMemberNumber);
  }

  // src/options.js
  function getArchetypeData(asset) {
    const key = `${asset.Group?.Name}${asset.Name}`;
    switch (asset.Archetype) {
      case "typed":
        return typeof TypedItemDataLookup !== "undefined" ? TypedItemDataLookup[key] : null;
      case "modular":
        return typeof ModularItemDataLookup !== "undefined" ? ModularItemDataLookup[key] : null;
      case "vibrating":
        return typeof VibratorModeDataLookup !== "undefined" ? VibratorModeDataLookup[key] : null;
      case "text":
        return typeof TextItemDataLookup !== "undefined" ? TextItemDataLookup[key] : null;
      default:
        return null;
    }
  }
  function getLabel(prefix, name) {
    if (typeof prefix === "string" && typeof AssetTextGet === "function") {
      const text = AssetTextGet(prefix + name);
      if (text && !text.startsWith("MISSING")) return text;
    }
    return name;
  }
  function collectControls(data2, typeRecord, controls = { selects: [], texts: [] }) {
    if (!data2) return controls;
    const addSelect = (key, title, options, valueOf, prefix) => {
      const current = typeRecord[key] ?? 0;
      controls.selects.push({
        key,
        title,
        current,
        options: options.map((o, i) => ({ value: valueOf(o, i), label: getLabel(prefix, o.Name) }))
      });
      const selected = options.find((o, i) => valueOf(o, i) === current);
      if (selected?.ArchetypeData) collectControls(selected.ArchetypeData, typeRecord, controls);
    };
    if (data2.archetype === "modular") {
      for (const mod of data2.modules) {
        addSelect(
          mod.Key,
          getLabel(data2.dialogPrefix?.module, mod.Name),
          mod.Options,
          (o, i) => i,
          data2.dialogPrefix?.option
        );
      }
    } else if (data2.archetype === "typed" || data2.archetype === "vibrating") {
      const key = Object.keys(data2.options[0]?.Property?.TypeRecord || {})[0] || data2.archetype;
      addSelect(
        key,
        data2.archetype === "typed" ? "Type" : "Vibration mode",
        data2.options,
        (o, i) => o.Property?.TypeRecord?.[key] ?? i,
        data2.dialogPrefix?.option
      );
    } else if (data2.archetype === "text") {
      for (const name of data2.textNames) {
        controls.texts.push({ name, max: data2.maxLength?.[name] });
      }
    }
    return controls;
  }

  // src/appearance.js
  var LOCK_KEYS = [
    "LockedBy",
    "LockMemberNumber",
    "LockMemberName",
    "CombinationNumber",
    "Password",
    "Hint",
    "LockSet",
    "RemoveItem",
    "RemoveTimer",
    "ShowTimer",
    "EnableRandomInput",
    "MemberNumberList",
    "MemberNumberListKeys"
  ];
  var isItemGroup = (item) => resolveRawGroup(item).startsWith("Item");
  var isClothing = (item) => item.Asset.Group.Category === "Appearance" && item.Asset.Group.Clothing;
  var CATEGORIES = [
    ["clothes", "Clothes"],
    ["cosplay", "Cosplay"],
    ["body", "Body"],
    ["restraints", "Restraints & items"],
    ["collar", "Collar"],
    ["piercing", "Piercings"]
  ];
  function categoryOf(item) {
    const group = resolveRawGroup(item);
    if (group === "ItemScript") return null;
    if (group.startsWith("ItemNeck")) return "collar";
    if (group === "ItemNose" || group.endsWith("Piercings")) return "piercing";
    if (group.startsWith("Item")) return "restraints";
    if (item.Asset.Group.Category !== "Appearance") return null;
    if (!item.Asset.Group.Clothing) return "body";
    return item.Asset.Group.BodyCosplay || item.Asset.BodyCosplay ? "cosplay" : "clothes";
  }
  var inScope = (item, scope) => Boolean(scope[categoryOf(item)]);
  var isLocked = (item) => Boolean(item?.Property?.LockedBy);
  function commit() {
    CharacterRefresh(Player, false);
    ServerPlayerAppearanceSync();
    if (CurrentScreen === "ChatRoom") ChatRoomCharacterUpdate(Player);
    snapshotCurrent();
    record(Player, Player.MemberNumber);
  }
  function removeItems(groups, includeLocked = false) {
    const targets = Player.Appearance.filter((i) => isItemGroup(i) && groups.includes(resolveRawGroup(i)) && (includeLocked || !isLocked(i))).map(resolveRawGroup);
    if (!targets.length) return 0;
    pauseAuraGuard(1500);
    for (const group of targets) InventoryRemove(Player, group, false);
    commit();
    return targets.length;
  }
  function removeAllRestraints(includeLocked = false) {
    return removeItems(Player.Appearance.filter((i) => i.Asset.IsRestraint).map(resolveRawGroup), includeLocked);
  }
  function exportCode(scope) {
    let bundle = ServerAppearanceBundle(Player.Appearance.filter((i) => inScope(i, scope)));
    if (!scope.locks) bundle = bundle.map(stripLock);
    return LZString.compressToBase64(JSON.stringify(bundle));
  }
  var FORMATS = {
    base64: (s) => LZString.compressToBase64(s),
    utf16: (s) => LZString.compressToUTF16(s),
    btoa: (s) => btoa(encodeURI(s))
  };
  function exportCharacter(target, format = "base64") {
    if (target.MemberNumber !== Player.MemberNumber && (target.HasOnBlacklist?.(Player) || target.HasOnGhostlist?.(Player))) {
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
      } catch {
      }
    }
    throw new Error("Not a valid appearance code.");
  }
  function parseCode(code) {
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
  function planCode(target, code, scope) {
    const self = target.MemberNumber === Player.MemberNumber;
    const allowed = { ...scope };
    if (!self) {
      allowed.locks = false;
      if (!(Player.CanChangeClothesOn?.(target) ?? true)) allowed.clothes = allowed.cosplay = false;
      if (target.OnlineSharedSettings?.BlockBodyCosplay) allowed.cosplay = false;
      if (!target.OnlineSharedSettings?.AllowFullWardrobeAccess) allowed.body = false;
    }
    const blocked = (i) => !self && isItemGroup(i) && InventoryBlockedOrLimited(target, i);
    const incoming = parseCode(code).map((b) => ServerBundledItemToAppearanceItem(target.AssetFamily, allowed.locks ? b : stripLock(b))).filter((i) => i && inScope(i, allowed));
    const provided = new Set(incoming.map(resolveRawGroup));
    const kept = target.Appearance.filter((i) => {
      if (!inScope(i, allowed) || isLocked(i) || blocked(i)) return true;
      return categoryOf(i) === "body" && !provided.has(resolveRawGroup(i));
    });
    const used = new Set(kept.map(resolveRawGroup));
    const added = incoming.filter((i) => !used.has(resolveRawGroup(i)) && !blocked(i));
    return { result: kept.concat(added), incoming, added: added.length, skipped: incoming.length - added.length };
  }
  function canDress(target) {
    return CurrentScreen === "ChatRoom" && ChatRoomCharacter.includes(target) && Player.CanInteract() && ServerChatRoomGetAllowItem(Player, target) && !target.HasOnBlacklist?.(Player) && !target.HasOnGhostlist?.(Player);
  }
  function applyCodeTo(target, code, scope) {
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

  // src/ui/editor.js
  var backups = /* @__PURE__ */ new Map();
  var selectedGroupKey = null;
  var showAllItems = false;
  var restraintsTab = null;
  function mountEditor(container) {
    restraintsTab = container;
    renderRestraintsTab();
  }
  function getEquippedItems(includeOther = false) {
    if (!Array.isArray(Player?.Appearance)) return [];
    return Player.Appearance.map((item) => {
      const rawGroup = resolveRawGroup(item);
      return { item, rawGroup, groupKey: rawGroup };
    }).filter(({ item, rawGroup }) => Boolean(item?.Asset?.Name) && rawGroup.startsWith("Item") && (includeOther || item.Asset.IsRestraint));
  }
  function syncEquippedItem(entry) {
    try {
      pauseAuraGuard(1200);
      CharacterRefresh(Player, false);
      ServerPlayerAppearanceSync();
      if (CurrentScreen === "ChatRoom") ChatRoomCharacterItemUpdate(Player, entry.rawGroup);
      snapshotCurrent();
    } catch (err) {
      logError("syncEquippedItem", err, { rawGroup: entry?.rawGroup });
    }
  }
  function renderRestraintsTab() {
    const entries = getEquippedItems(showAllItems);
    const entry = entries.find((e) => e.groupKey === selectedGroupKey) || entries[0] || null;
    selectedGroupKey = entry?.groupKey ?? null;
    const toggleHtml = `<label><input type="checkbox" id="ca-show-all" ${showAllItems ? "checked" : ""}> Include non-restraint items</label>`;
    const bindToggle = () => {
      document.getElementById("ca-show-all").onchange = (e) => {
        showAllItems = e.target.checked;
        renderRestraintsTab();
      };
      document.getElementById("ca-refresh-list").onclick = renderRestraintsTab;
    };
    if (!entry) {
      restraintsTab.innerHTML = `<div class="ca-card"><div class="ca-muted">No restraints equipped.</div>
            <div class="ca-row">${toggleHtml}<button class="ca-btn" id="ca-refresh-list" type="button">Refresh</button></div></div>`;
      bindToggle();
      return;
    }
    const item = entry.item;
    const prop = item.Property || {};
    const backupKey = `${entry.groupKey}/${item.Asset.Name}`;
    const controls = collectControls(getArchetypeData(item.Asset), prop.TypeRecord || {});
    const textNames = controls.texts.map((t) => t.name);
    const hidden = ["Difficulty", "OverridePriority", "LockedBy", "LockMemberNumber", "Type"];
    const extras = Object.entries(prop).filter(([k, v]) => ["number", "boolean"].includes(typeof v) && !hidden.includes(k) && !textNames.includes(k));
    const colors = Array.isArray(item.Color) ? item.Color : [item.Color ?? "Default"];
    const itemsHtml = entries.map(
      (e) => `<option value="${e.groupKey}" ${e.groupKey === entry.groupKey ? "selected" : ""}>${escapeHtml(e.item.Asset.Description || e.item.Asset.Name)} (${e.groupKey})</option>`
    ).join("");
    const selectsHtml = controls.selects.map((c) => `
        <label>${escapeHtml(c.title)}
            <select class="ca-panel-input ca-type" data-key="${escapeHtml(c.key)}">
                ${c.options.map((o) => `<option value="${o.value}" ${o.value === c.current ? "selected" : ""}>${escapeHtml(o.label)}</option>`).join("")}
            </select>
        </label>`).join("");
    const textsHtml = controls.texts.map((t) => `
        <label>${escapeHtml(t.name)}
            <input class="ca-panel-input ca-text" data-key="${escapeHtml(t.name)}" maxlength="${t.max ?? 100}" value="${escapeHtml(prop[t.name])}">
        </label>`).join("");
    const extrasHtml = extras.map(([k, v]) => typeof v === "number" && v > 1e12 ? `
        <label>${escapeHtml(k)}
            <input class="ca-panel-input ca-date" data-key="${escapeHtml(k)}" value="${formatDate(v)}" placeholder="January 1, 2027, 03:16:30.860 PM">
        </label>` : `
        <label>${escapeHtml(k)}
            <input class="ca-panel-input ca-extra" data-key="${escapeHtml(k)}" ${typeof v === "boolean" ? `type="checkbox" ${v ? "checked" : ""}` : `type="number" value="${v}"`}>
        </label>`).join("");
    restraintsTab.innerHTML = `
        <div class="ca-card">
            <div class="ca-row">
                <select id="ca-item-select" class="ca-panel-input">${itemsHtml}</select>
                <button class="ca-btn" id="ca-refresh-list" type="button">Refresh</button>
            </div>
            <div class="ca-row">${toggleHtml}</div>
            ${prop.LockedBy ? `<div class="ca-muted">Locked: ${escapeHtml(prop.LockedBy)}</div>` : ""}
        </div>
        <div class="ca-card">
            <div class="ca-grid">${selectsHtml}${textsHtml}${extrasHtml}
                <label>Difficulty<input id="ca-diff" class="ca-panel-input" type="number" value="${item.Difficulty ?? 0}"></label>
                <label>Colors (comma separated)<input id="ca-color" class="ca-panel-input" value="${escapeHtml(colors.join(", "))}"></label>
            </div>
            ${selectsHtml || textsHtml ? "" : `<div class="ca-muted">This item has no type options.</div>`}
            <div class="ca-row">
                <button class="ca-btn primary" id="ca-apply" type="button">Apply & Sync</button>
                <button class="ca-btn" id="ca-revert" type="button" ${backups.has(backupKey) ? "" : "disabled"}>Undo all edits</button>
                <button class="ca-btn danger" id="ca-remove" type="button">Remove item</button>
                <button class="ca-btn danger" id="ca-remove-all" type="button">Remove all restraints</button>
            </div>
        </div>
    `;
    bindToggle();
    document.getElementById("ca-item-select").onchange = (e) => {
      selectedGroupKey = e.target.value;
      renderRestraintsTab();
    };
    const bindRemove = (id, hasLock, remove) => {
      const btn = document.getElementById(id);
      let armed = false;
      btn.onclick = () => {
        try {
          if (hasLock && !armed) {
            armed = true;
            btn.textContent = "Locked: click again";
            return;
          }
          const count = remove(hasLock);
          sendLocal(`[RiftAura] Removed ${count} item(s).`);
          renderRestraintsTab();
        } catch (err) {
          logError("remove", err, { groupKey: entry.groupKey });
        }
      };
    };
    bindRemove("ca-remove", isLocked(item), (force) => removeItems([entry.rawGroup], force));
    bindRemove("ca-remove-all", Player.Appearance.some((i) => i.Asset.IsRestraint && isLocked(i)), removeAllRestraints);
    const backup = () => {
      if (!backups.has(backupKey)) {
        backups.set(backupKey, structuredClone({ Property: item.Property || {}, Color: item.Color, Difficulty: item.Difficulty }));
      }
    };
    restraintsTab.querySelectorAll(".ca-type").forEach((el) => {
      el.onchange = () => {
        try {
          backup();
          pauseAuraGuard(1200);
          const record2 = { ...item.Property?.TypeRecord || {}, [el.dataset.key]: Number(el.value) };
          ExtendedItemSetOptionByRecord(Player, item, record2, { push: false, refresh: true, C_Source: Player });
          syncEquippedItem(entry);
          renderRestraintsTab();
        } catch (err) {
          logError("setType", err, { groupKey: entry.groupKey });
        }
      };
    });
    document.getElementById("ca-apply").onclick = () => {
      try {
        const dates = [...restraintsTab.querySelectorAll(".ca-date")].map((el) => [el.dataset.key, parseDate(el.value)]);
        if (dates.some(([, value]) => value === null)) {
          document.getElementById("ca-apply").textContent = "Invalid date, check format";
          return;
        }
        backup();
        item.Property = item.Property || {};
        for (const [key, value] of dates) item.Property[key] = value;
        restraintsTab.querySelectorAll(".ca-text").forEach((el) => {
          item.Property[el.dataset.key] = el.value;
        });
        restraintsTab.querySelectorAll(".ca-extra").forEach((el) => {
          item.Property[el.dataset.key] = el.type === "checkbox" ? el.checked : Number(el.value) || 0;
        });
        item.Difficulty = Number(document.getElementById("ca-diff").value) || 0;
        const newColors = document.getElementById("ca-color").value.split(",").map((c) => c.trim()).filter(Boolean);
        if (newColors.length) item.Color = Array.isArray(item.Color) ? newColors : newColors[0];
        syncEquippedItem(entry);
        renderRestraintsTab();
        sendLocal(`[RiftAura] Updated ${entry.groupKey}.`);
      } catch (err) {
        logError("apply", err, { groupKey: entry.groupKey });
      }
    };
    document.getElementById("ca-revert").onclick = () => {
      try {
        const snap = backups.get(backupKey);
        if (!snap) return;
        Object.assign(item, structuredClone(snap));
        backups.delete(backupKey);
        syncEquippedItem(entry);
        renderRestraintsTab();
      } catch (err) {
        logError("revert", err, { groupKey: entry.groupKey });
      }
    };
  }

  // src/ui/preview.js
  var doll = null;
  var timer2 = null;
  var box2 = null;
  var CANVAS_STYLE = "display:block!important;position:static!important;transform:none!important;margin:0!important;width:100%!important;height:auto!important;pointer-events:none!important;";
  function createBox() {
    box2 = document.createElement("div");
    box2.style.cssText = "position:fixed;z-index:99998;border:1px solid #4b5563;border-radius:10px;background:#0f172a;padding:4px;box-sizing:border-box;";
    box2.innerHTML = `<div style="display:flex;justify-content:space-between;color:#e5e7eb;font:12px sans-serif">
        <span>Preview</span><button type="button">X</button></div><canvas width="250" height="500"></canvas>`;
    box2.querySelector("canvas").style.cssText = CANVAS_STYLE;
    box2.querySelector("button").onclick = closePreview;
    document.body.appendChild(box2);
  }
  function placeBox() {
    const panel = document.getElementById("chaos-aura-panel").getBoundingClientRect();
    const width = Math.round(Math.min(250, window.innerWidth * 0.35, (window.innerHeight - 40) / 2));
    let left = panel.left - width - 8;
    if (left < 0) left = panel.right + 8 + width <= window.innerWidth ? panel.right + 8 : 0;
    const height = box2.getBoundingClientRect().height || width * 2 + 30;
    box2.style.width = `${width}px`;
    box2.style.left = `${left}px`;
    box2.style.top = `${Math.max(0, Math.min(panel.top, window.innerHeight - height))}px`;
  }
  function closePreview() {
    clearInterval(timer2);
    timer2 = null;
    if (doll) CharacterDelete(doll);
    doll = null;
    box2?.remove();
    box2 = null;
  }
  function showPreview(list2, target, code, scope) {
    clearInterval(timer2);
    list2.innerHTML = "";
    if (!String(code).trim()) return closePreview();
    try {
      const plan = planCode(target, code, scope);
      doll = doll ?? CharacterLoadSimple("RiftAuraPreview");
      doll.Appearance = plan.result.map((i) => ({ ...i, Property: i.Property ? structuredClone(i.Property) : void 0 }));
      CharacterRefresh(doll, false);
      list2.innerHTML = [...CATEGORIES, ["locks", "Locks"]].map(([key, label2]) => {
        const items = plan.incoming.filter((i) => key === "locks" ? isLocked(i) : categoryOf(i) === key);
        const names = items.map((i) => escapeHtml(i.Asset.Description || i.Asset.Name) + (key === "locks" ? ` (${escapeHtml(i.Property.LockedBy)})` : ""));
        return names.length ? `<div><b>${label2}:</b> ${names.join(", ")}</div>` : "";
      }).join("") || "Nothing in the selected categories.";
      if (!box2) createBox();
      const canvas = box2.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      const draw = () => {
        if (!list2.isConnected || list2.offsetParent === null) return closePreview();
        placeBox();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        DrawCharacter(doll, 0, 0, 0.5, false, ctx);
      };
      timer2 = setInterval(draw, 300);
      draw();
    } catch (err) {
      closePreview();
      list2.textContent = err.message;
      logError("preview", err);
    }
  }

  // src/ui/wardrobe.js
  function mountWardrobe(el) {
    let status = "";
    let code = "";
    let name = "";
    let saveCode = "";
    let format = "base64";
    let wearOn = String(Player.MemberNumber);
    let targetId2 = Player.MemberNumber;
    const people = () => CurrentScreen === "ChatRoom" ? ChatRoomCharacter : [Player];
    const opts = { clothes: true, cosplay: true, body: false, restraints: true, collar: true, piercing: true, locks: false };
    let typing = null;
    function render() {
      const names = Object.keys(data.outfits).sort();
      const box3 = (k, label2) => `<label><input type="checkbox" data-opt="${k}" ${opts[k] ? "checked" : ""}> ${label2}</label>`;
      const option = (value, label2, current) => `<option value="${value}" ${value === current ? "selected" : ""}>${escapeHtml(label2)}</option>`;
      el.innerHTML = `
            <div class="ca-card">
                <strong>Export Appearance</strong>
                <div class="ca-muted">Copy target's appearance to clipboard</div>
                <select class="ca-panel-input" id="ra-format">
                    ${option("base64", "Base64 (Most mods)", format)}${option("utf16", "UTF-16 (Not safe)", format)}${option("btoa", "BTOA (UBC)", format)}
                </select>
                <select class="ca-panel-input" id="ra-target">
                    ${people().map((c) => option(c.MemberNumber, `${CharacterNickname(c)} (${c.MemberNumber})`, targetId2)).join("")}
                </select>
                <div class="ca-row"><button class="ca-btn primary" data-act="clip" type="button">Copy to clipboard</button></div>
            </div>
            <div class="ca-card">
                <div class="ca-grid">${[...CATEGORIES, ["locks", "Locks"]].map(([k, l]) => box3(k, l)).join("")}</div>
                <textarea class="ca-panel-textarea" id="ra-code" rows="4" placeholder="Appearance code (works with BCX / wardrobe codes)">${escapeHtml(code)}</textarea>
                <div class="ca-row">
                    <button class="ca-btn" data-act="export" type="button">Export current</button>
                    <button class="ca-btn" data-act="copy" type="button">Copy</button>
                    <button class="ca-btn primary" data-act="import" type="button">Import & wear</button>
                </div>
                <div class="ca-muted" id="ra-preview-list"></div>
                <label>Wear on
                    <select class="ca-panel-input" id="ra-wear-on">
                        ${option(String(Player.MemberNumber), "Me", wearOn)}
                        ${people().filter((c) => c.MemberNumber !== Player.MemberNumber && canDress(c)).map((c) => option(String(c.MemberNumber), `${CharacterNickname(c)} (${c.MemberNumber})`, wearOn)).join("")}
                        ${CurrentScreen === "ChatRoom" ? option("all", "Everyone else who allows it", wearOn) : ""}
                    </select>
                </label>
                <div class="ca-muted">${escapeHtml(status)}</div>
            </div>
            <div class="ca-card">
                <div class="ca-row">
                    <input class="ca-panel-input" id="ra-name" maxlength="40" style="width:200px" placeholder="Outfit name" value="${escapeHtml(name)}">
                    </div>
                <textarea class="ca-panel-textarea" id="ra-save-code" rows="3" placeholder="Paste an outfit code to save">${escapeHtml(saveCode)}</textarea>
                <div class="ca-row">
                    <button class="ca-btn primary" data-act="save" type="button">Save code</button>
                    <button class="ca-btn" data-act="save-worn" type="button">Save what I'm wearing</button>
                </div>
                <div class="ca-muted">Saved outfits (${names.length}). "Code" previews it; "Wear" uses the checkboxes.</div>
                ${names.map((n) => `<div class="ca-row">
                    <span style="flex:1">${escapeHtml(n)}</span>
                    <button class="ca-btn primary" data-act="wear" data-name="${escapeHtml(n)}" type="button">Wear</button>
                    <button class="ca-btn" data-act="load" data-name="${escapeHtml(n)}" type="button">Code</button>
                    <button class="ca-btn danger" data-act="delete" data-name="${escapeHtml(n)}" type="button">Delete</button>
                </div>`).join("")}
            </div>`;
      const preview = () => showPreview(
        el.querySelector("#ra-preview-list"),
        people().find((c) => String(c.MemberNumber) === wearOn) || Player,
        code,
        opts
      );
      el.querySelector("#ra-wear-on").onchange = (e) => {
        wearOn = e.target.value;
        preview();
      };
      el.querySelector("#ra-format").onchange = (e) => {
        format = e.target.value;
      };
      el.querySelector("#ra-target").onchange = (e) => {
        targetId2 = Number(e.target.value);
      };
      el.querySelector("#ra-save-code").oninput = (e) => {
        saveCode = e.target.value;
      };
      el.querySelector("#ra-code").oninput = (e) => {
        code = e.target.value;
        clearTimeout(typing);
        typing = setTimeout(preview, 400);
      };
      el.querySelector("#ra-name").oninput = (e) => {
        name = e.target.value;
      };
      el.querySelectorAll("[data-opt]").forEach((c) => {
        c.onchange = () => {
          opts[c.dataset.opt] = c.checked;
          preview();
        };
      });
      el.querySelectorAll("[data-act]").forEach((b) => {
        b.onclick = () => act(b);
      });
      preview();
    }
    function store(key, value) {
      const had = Object.hasOwn(data.outfits, key);
      const old = data.outfits[key];
      if (value === void 0) delete data.outfits[key];
      else data.outfits[key] = value;
      if (saveData()) return true;
      if (had) data.outfits[key] = old;
      else delete data.outfits[key];
      return false;
    }
    let armed = null;
    async function act(btn) {
      const { act: action, name: target } = btn.dataset;
      try {
        const confirmKey = action === "delete" ? `delete:${target}` : action.startsWith("save") && Object.hasOwn(data.outfits, name.trim()) ? `${action}:${name.trim()}` : null;
        if (confirmKey && armed !== confirmKey) {
          armed = confirmKey;
          btn.textContent = action.startsWith("save") ? "Click again to overwrite" : "Click again";
          return;
        }
        if (!(wearOn === "all" && (action === "import" || action === "wear"))) armed = null;
        if (action === "clip") {
          const target_ = people().find((c) => c.MemberNumber === targetId2) || Player;
          code = exportCharacter(target_, format);
          status = "Code is in the box below.";
          await navigator.clipboard.writeText(code);
          status = "Code was copied to your clipboard.";
        }
        if (action === "export") {
          code = exportCode(opts);
          status = "Exported.";
        }
        if (action === "copy") {
          await navigator.clipboard.writeText(code);
          status = "Copied.";
        }
        if (action === "import" || action === "wear") {
          const source = action === "wear" ? data.outfits[target] : code;
          if (wearOn === "all") {
            const key = `all:${action}:${target ?? ""}`;
            if (armed !== key) {
              armed = key;
              btn.textContent = "Click again for everyone";
              return;
            }
            armed = null;
            parseCode(source);
            let done = 0;
            let skipped = 0;
            for (const c of people().filter((p) => p.MemberNumber !== Player.MemberNumber)) {
              try {
                applyCodeTo(c, source, opts);
                done++;
              } catch (err) {
                skipped++;
                logError("wearAll", err, { member: c.MemberNumber });
              }
            }
            status = `Changed ${done} player(s), skipped ${skipped}.`;
          } else {
            const who = people().find((c) => String(c.MemberNumber) === wearOn);
            if (!who) throw new Error("That player left the room.");
            const r = applyCodeTo(who, source, opts);
            status = `Applied ${r.added} item(s)` + (r.skipped ? `, skipped ${r.skipped}.` : ".");
          }
        }
        if (action === "load") {
          code = data.outfits[target];
          name = target;
          status = "Code loaded.";
        }
        if (action === "save" || action === "save-worn") {
          const key = name.trim();
          if (!key || key === "__proto__") throw new Error("Enter another outfit name.");
          const packed = action === "save-worn" ? exportCode(opts) : LZString.compressToBase64(JSON.stringify(parseCode(saveCode)));
          status = store(key, packed) ? `Saved "${key}".` : "Not saved: account storage limit or unreadable old data.";
        }
        if (action === "delete") status = store(target, void 0) ? `Deleted "${target}".` : "Could not delete.";
      } catch (err) {
        status = err.message;
        logError("wardrobe", err, { action });
      }
      render();
    }
    render();
  }

  // src/ui/cheats.js
  var TOGGLES = [
    ["skillBoost", "Permanent skills boost"],
    ["noArousalOverlay", "Disable arousal overlay"],
    ["xray", "X-ray vision"],
    ["showPasswords", "Show passwords of padlocks on me"]
  ];
  var MINIGAMES = ["Dexterity", "Flexibility", "LockPick", "Loosen", "Strength"];
  var list = "reputation";
  function mountCheats(el) {
    let status = "";
    function render() {
      const box3 = (key, label2) => `<label><input type="checkbox" data-cheat="${key}" ${config.cheats[key] ? "checked" : ""}> ${label2}</label>`;
      const rows = list === "reputation" ? Player.Reputation.map((r) => [r.Type, r.Value]) : Player.Skill.map((s) => [s.Type, s.Level]);
      el.innerHTML = `
            <div class="ca-card">
                <label>Money <input class="ca-panel-input" id="ra-money" type="number" min="0" value="${Player.Money}"></label>
                <div class="ca-row"><button class="ca-btn primary" id="ra-items" type="button">Get all items</button></div>
                <div class="ca-muted">${escapeHtml(status)}</div>
            </div>
            <div class="ca-card">${TOGGLES.map(([k, l]) => `<div class="ca-row">${box3(k, l)}</div>`).join("")}</div>
            <div class="ca-card">
                <div class="ca-muted">Skip minigames</div>
                ${MINIGAMES.map((m) => `<div class="ca-row">${box3(`skip${m}`, m)}</div>`).join("")}
            </div>
            <div class="ca-card">
                <select class="ca-panel-input" id="ra-list">
                    <option value="reputation" ${list === "reputation" ? "selected" : ""}>Reputation</option>
                    <option value="skills" ${list === "skills" ? "selected" : ""}>Skills</option>
                </select>
                <div class="ca-grid">${rows.map(([type, value]) => `<label>${escapeHtml(type)}
                    <input class="ca-panel-input" type="number" data-stat="${escapeHtml(type)}" value="${value}"></label>`).join("")}</div>
            </div>`;
      const guard = (fn) => () => {
        try {
          fn();
        } catch (err) {
          logError("cheats", err);
          status = err.message;
          render();
        }
      };
      el.querySelector("#ra-money").onchange = guard(() => {
        const value = parseInt(el.querySelector("#ra-money").value, 10);
        if (!(value >= 0)) return;
        Player.Money = value;
        ServerPlayerSync();
      });
      el.querySelector("#ra-items").onclick = guard(() => {
        status = `Items added: ${getAllItems()}`;
        render();
      });
      el.querySelector("#ra-list").onchange = (e) => {
        list = e.target.value;
        render();
      };
      el.querySelectorAll("[data-cheat]").forEach((c) => {
        c.onchange = guard(() => {
          config.cheats[c.dataset.cheat] = c.checked;
          saveData();
          if (c.dataset.cheat === "skillBoost") applySkillBoost();
          if (c.dataset.cheat === "xray") refreshCanvases();
        });
      });
      el.querySelectorAll("[data-stat]").forEach((input) => {
        input.onchange = guard(() => {
          const value = parseInt(input.value, 10);
          if (Number.isNaN(value)) return;
          if (list === "reputation") {
            DialogSetReputation(input.dataset.stat, value);
            ServerPlayerReputationSync();
          } else {
            Player.Skill.find((s) => s.Type === input.dataset.stat).Level = value;
            ServerPlayerSkillSync();
          }
        });
      });
    }
    render();
  }

  // src/ui/history.js
  var targetId = null;
  function mountHistory(el) {
    let status = "";
    function render() {
      const people = CurrentScreen === "ChatRoom" ? ChatRoomCharacter : [Player];
      const target = people.find((c) => c.MemberNumber === targetId) ?? Player;
      targetId = target.MemberNumber;
      const list2 = history.get(targetId) ?? [];
      el.innerHTML = `
            <div class="ca-card">
                <select class="ca-panel-input" id="ra-who">${people.map((c) => `<option value="${c.MemberNumber}" ${c.MemberNumber === targetId ? "selected" : ""}>${escapeHtml(CharacterNickname(c))} (${c.MemberNumber})</option>`).join("")}</select>
                <div class="ca-muted">${escapeHtml(status)}</div>
            </div>
            ${list2.map((e, i) => `<div class="ca-card">
                <div class="ca-muted">${formatDate(e.time)} · ${e.initial ? "First seen" : escapeHtml(e.by)}</div>
                ${e.changes.map((c) => `<div>${escapeHtml(c)}</div>`).join("")}
                <div class="ca-row">
                    <button class="ca-btn" data-copy="${i}" type="button">Copy code</button>
                    ${i ? `<button class="ca-btn primary" data-revert="${i}" type="button">Revert to this</button>` : ""}
                </div>
            </div>`).join("")}`;
      el.querySelector("#ra-who").onchange = (ev) => {
        targetId = Number(ev.target.value);
        status = "";
        render();
      };
      const run = async (fn) => {
        try {
          await fn();
        } catch (err) {
          status = err.message;
          logError("historyTab", err);
        }
        render();
      };
      el.querySelectorAll("[data-copy]").forEach((b) => {
        b.onclick = () => run(async () => {
          let bundle = list2[Number(b.dataset.copy)].bundle;
          if (targetId !== Player.MemberNumber) {
            bundle = structuredClone(bundle);
            bundle.forEach((item) => {
              delete item.Property?.Password;
              delete item.Property?.CombinationNumber;
            });
          }
          await navigator.clipboard.writeText(LZString.compressToBase64(JSON.stringify(bundle)));
          status = "Copied.";
        });
      });
      el.querySelectorAll("[data-revert]").forEach((b) => {
        b.onclick = () => run(() => {
          revertTo(target, list2[Number(b.dataset.revert)]);
          status = "Reverted.";
        });
      });
    }
    listeners.onChange = () => {
      if (el.offsetParent !== null) render();
    };
    render();
  }

  // src/ui/room.js
  function mountRoom(el) {
    let status = "";
    function render() {
      const inRoom = CurrentScreen === "ChatRoom";
      const people = inRoom ? ChatRoomCharacter : [Player];
      const names = (items) => items.map((i) => escapeHtml(i.Asset.Description || i.Asset.Name) + (isLocked(i) ? " (locked)" : "")).join(", ") || "none";
      el.innerHTML = `
            <div class="ca-card">
                <div class="ca-row">
                    <button class="ca-btn primary" id="ra-room-refresh" type="button">Refresh</button>
                    <span class="ca-muted">${inRoom ? `${people.length} in room` : "Not in a chat room"} · ${formatDate(Date.now())}</span>
                </div>
                <div class="ca-muted">${escapeHtml(status)}</div>
            </div>
            ${people.map((c) => `<div class="ca-card">
                <strong>${escapeHtml(CharacterNickname(c))} (${c.MemberNumber})</strong>
                <div><b>Clothes:</b> ${names(c.Appearance.filter(isClothing))}</div>
                <div><b>Restraints:</b> ${names(c.Appearance.filter((i) => i.Asset.IsRestraint))}</div>
                <div><b>Other items:</b> ${names(c.Appearance.filter((i) => isItemGroup(i) && !i.Asset.IsRestraint))}</div>
                <div class="ca-row"><button class="ca-btn" data-copy="${c.MemberNumber}" type="button">Copy code</button></div>
            </div>`).join("")}`;
      el.querySelector("#ra-room-refresh").onclick = () => {
        status = "";
        people.forEach((c) => record(c));
        render();
      };
      el.querySelectorAll("[data-copy]").forEach((b) => {
        b.onclick = async () => {
          try {
            const target = people.find((c) => c.MemberNumber === Number(b.dataset.copy));
            await navigator.clipboard.writeText(exportCharacter(target));
            status = "Copied.";
          } catch (err) {
            status = err.message;
            logError("room", err);
          }
          render();
        };
      });
    }
    render();
  }

  // src/ui/drag.js
  var KEY2 = "RiftAura.buttonPosition";
  function makeDraggable(button, onClick) {
    const place = (x, y) => {
      const rect = button.getBoundingClientRect();
      button.style.right = "auto";
      button.style.bottom = "auto";
      button.style.left = `${Math.max(0, Math.min(x, window.innerWidth - rect.width))}px`;
      button.style.top = `${Math.max(0, Math.min(y, window.innerHeight - rect.height))}px`;
    };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY2));
      if (saved) place(saved.x, saved.y);
    } catch {
    }
    let start2 = null;
    let moved = false;
    button.style.touchAction = "none";
    button.onpointerdown = (e) => {
      const rect = button.getBoundingClientRect();
      start2 = { x: e.clientX, y: e.clientY, dx: e.clientX - rect.left, dy: e.clientY - rect.top };
      moved = false;
      button.setPointerCapture(e.pointerId);
    };
    button.onpointermove = (e) => {
      if (!start2) return;
      if (!moved && Math.hypot(e.clientX - start2.x, e.clientY - start2.y) < 6) return;
      moved = true;
      place(e.clientX - start2.dx, e.clientY - start2.dy);
    };
    button.onpointerup = button.onpointercancel = () => {
      start2 = null;
      if (!moved) return;
      const rect = button.getBoundingClientRect();
      try {
        localStorage.setItem(KEY2, JSON.stringify({ x: rect.left, y: rect.top }));
      } catch {
      }
    };
    button.onclick = () => {
      if (moved) moved = false;
      else onClick();
    };
    window.addEventListener("resize", () => {
      const rect = button.getBoundingClientRect();
      place(rect.left, rect.top);
    });
  }

  // src/ui/panel.js
  function mountPanel() {
    const style = document.createElement("style");
    style.textContent = `
            #chaos-aura-toggle {
                position: fixed; right: 16px; bottom: 16px; z-index: 100000;
                padding: 8px 12px; border-radius: 8px; border: 1px solid #6b7280;
                background: #111827; color: #f9fafb; font: 600 12px/1.2 sans-serif; cursor: pointer;
            }
            #chaos-aura-panel {
                position: fixed; right: 16px; bottom: 56px; z-index: 99999;
                width: 440px; max-height: 76vh; overflow: auto; display: none;
                border-radius: 10px; border: 1px solid #4b5563; background: #0f172a;
                color: #e5e7eb; font: 12px/1.4 sans-serif; padding: 12px; box-shadow: 0 12px 32px rgba(0,0,0,.5);
            }
            #chaos-aura-panel.open { display: block; }
            #chaos-aura-panel h3 { margin: 0 0 8px; font-size: 14px; display: flex; justify-content: space-between; cursor: move; }
            .ca-tabs { display: flex; gap: 6px; margin-bottom: 10px; }
            .ca-tab { flex: 1; padding: 6px; border: 1px solid #374151; background: #1f2937; color: #e5e7eb; border-radius: 6px; cursor: pointer; }
            .ca-tab.active { background: #2563eb; border-color: #3b82f6; }
            .ca-row { display: flex; gap: 6px; align-items: center; margin: 6px 0; flex-wrap: wrap; }
            .ca-card { border: 1px solid #334155; border-radius: 8px; padding: 8px; margin-bottom: 8px; background: #1e293b; }
            .ca-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
            .ca-panel-input, .ca-panel-textarea { width: 100%; box-sizing: border-box; background: #0f172a; color: #f8fafc; border: 1px solid #475569; border-radius: 5px; padding: 4px 6px; font-family: monospace; font-size: 11px; }
            .ca-btn { padding: 5px 8px; border-radius: 5px; border: 1px solid #475569; background: #334155; color: #f8fafc; cursor: pointer; font-size: 11px; }
            .ca-btn.primary { background: #16a34a; border-color: #22c55e; }
            .ca-btn.danger { background: #991b1b; border-color: #dc2626; }
            .ca-muted { color: #94a3b8; font-size: 11px; }
            .ca-log-item { border-bottom: 1px solid #334155; padding: 6px 0; font-family: monospace; font-size: 11px; word-break: break-word; }
            .ca-log-item:last-child { border-bottom: none; }
        `;
    document.head.appendChild(style);
    const root = document.createElement("div");
    root.id = "chaos-aura-overlay-root";
    const tabs = [["restraints", "Restraints"], ["wardrobe", "Wardrobe"], ["aura", "Aura"], ["cheats", "Cheats"], ["history", "History"], ["room", "Room"], ["errors", "Errors"]];
    root.innerHTML = `
        <button id="chaos-aura-toggle" type="button">RiftAura</button>
        <div id="chaos-aura-panel">
            <h3 id="ca-drag-handle"><span>RiftAura</span><button id="ca-close" class="ca-btn" type="button">X</button></h3>
            <div class="ca-tabs">${tabs.map(([id, label2]) => `<button class="ca-tab" data-tab="${id}" id="ca-tab-${id}-btn" type="button">${label2}</button>`).join("")}</div>
            ${tabs.map(([id]) => `<div id="ca-tab-${id}"></div>`).join("")}
        </div>`;
    document.body.appendChild(root);
    const $ = (id) => document.getElementById(id);
    const panel = $("chaos-aura-panel");
    const closeBtn = $("ca-close");
    const dragHandle = $("ca-drag-handle");
    const auraTab = $("ca-tab-aura");
    const errorsTab = $("ca-tab-errors");
    const errorsTabBtn = $("ca-tab-errors-btn");
    function updateErrorBadge() {
      if (errorsTabBtn) {
        errorsTabBtn.textContent = `Errors (${errorLogs.length})`;
        errorsTabBtn.style.borderColor = errorLogs.length ? "#ef4444" : "#374151";
      }
    }
    function renderErrorLogTab() {
      updateErrorBadge();
      if (!errorsTab) return;
      const listHtml = errorLogs.length ? errorLogs.map((e) => `
                    <div class="ca-log-item">
                        <div><strong>${escapeHtml(e.source)}</strong> <span class="ca-muted">${formatDate(e.time)}</span></div>
                        <div>${escapeHtml(e.message)}</div>
                        ${e.meta ? `<div class="ca-muted">meta: ${escapeHtml(JSON.stringify(e.meta))}</div>` : ""}
                    </div>
                `).join("") : `<div class="ca-muted">No errors recorded yet.</div>`;
      errorsTab.innerHTML = `
                <div class="ca-card">
                    <div class="ca-row">
                        <button class="ca-btn" id="ca-err-refresh" type="button">Refresh</button>
                        <button class="ca-btn" id="ca-err-copy" type="button">Copy JSON</button>
                        <button class="ca-btn danger" id="ca-err-clear" type="button">Clear</button>
                    </div>
                    <div style="max-height:320px;overflow:auto;">${listHtml}</div>
                </div>
            `;
      document.getElementById("ca-err-refresh").onclick = renderErrorLogTab;
      document.getElementById("ca-err-clear").onclick = () => {
        errorLogs.length = 0;
        renderErrorLogTab();
      };
      document.getElementById("ca-err-copy").onclick = async () => {
        const payload = JSON.stringify(errorLogs, null, 2);
        try {
          await navigator.clipboard.writeText(payload);
          sendLocal("[RiftAura] Error log copied to clipboard.");
        } catch (err) {
          logError("clipboard.writeText", err);
        }
      };
    }
    hooks.onError = renderErrorLogTab;
    function renderAuraTab() {
      auraTab.innerHTML = `
                <div class="ca-card">
                    <div class="ca-row">
                        <label><input type="checkbox" id="ca-enabled" ${config.enabled ? "checked" : ""}> Enabled</label>
                        <label><input type="checkbox" id="ca-retrib" ${config.retribution ? "checked" : ""}> Retribution</label>
                    </div>
                    <div class="ca-row"><label><input type="checkbox" id="ca-ask" ${config.askBeforeKeeping ? "checked" : ""}> Ask before keeping (30s, then undo)</label></div>
                    <div class="ca-row"><button class="ca-btn" id="ca-checks" type="button">Copy check log</button></div>
                    <div class="ca-muted" style="max-height:120px;overflow:auto">${checks.map(escapeHtml).join("<br>") || "No incoming changes seen yet."}</div>
                    <strong>Triggers:</strong>
                    ${[["clothes", "Clothes Change"], ["items", "Items Change"], ["pose", "Pose Change"], ["magic", "Magic Cast (LSCG)"], ["scripts", "Scripts from others"]].map(([k, l]) => `<div class="ca-row"><label><input type="checkbox" data-trigger="${k}" ${config.triggers[k] ? "checked" : ""}> ${l}</label></div>`).join("")}
                    <div class="ca-row">
                        <label><input type="checkbox" id="ca-restraints" ${config.restraintsOnly ? "checked" : ""}> Ignore item changes that are not restraints</label>
                    </div>
                    <div class="ca-row">
                        <button class="ca-btn" id="ca-snap" type="button">Snapshot Now</button>
                        <span class="ca-muted">Whitelist: ${config.whiteList.join(", ") || "(none)"}</span>
                    </div>
                    <div class="ca-row">
                        <input id="ca-wl-id" class="ca-panel-input" style="width:140px;" placeholder="MemberNumber">
                        <button class="ca-btn" id="ca-wl-add" type="button">Add</button>
                        <button class="ca-btn" id="ca-wl-rem" type="button">Remove</button>
                    </div>
                </div>
            `;
      document.getElementById("ca-enabled").onchange = (e) => {
        config.enabled = e.target.checked;
        if (config.enabled) snapshotCurrent();
        saveData();
      };
      document.getElementById("ca-retrib").onchange = (e) => {
        config.retribution = e.target.checked;
        saveData();
      };
      document.getElementById("ca-checks").onclick = () => {
        const report = [`RiftAura ${VERSION}`, JSON.stringify(config), ...checks].join("\n");
        navigator.clipboard.writeText(report).catch((err) => logError("checks", err));
      };
      document.getElementById("ca-ask").onchange = (e) => {
        config.askBeforeKeeping = e.target.checked;
        snapshotCurrent();
        saveData();
      };
      document.getElementById("ca-restraints").onchange = (e) => {
        config.restraintsOnly = e.target.checked;
        saveData();
      };
      auraTab.querySelectorAll("[data-trigger]").forEach((c) => {
        c.onchange = () => {
          config.triggers[c.dataset.trigger] = c.checked;
          snapshotCurrent();
          saveData();
        };
      });
      document.getElementById("ca-snap").onclick = () => {
        snapshotCurrent();
        sendLocal("[RiftAura] Snapshotted.");
      };
      document.getElementById("ca-wl-add").onclick = () => {
        const n = Number(document.getElementById("ca-wl-id").value);
        if (Number.isInteger(n) && n > 0 && !config.whiteList.includes(n)) config.whiteList.push(n);
        saveData();
        renderAuraTab();
      };
      document.getElementById("ca-wl-rem").onclick = () => {
        const n = Number(document.getElementById("ca-wl-id").value);
        config.whiteList = config.whiteList.filter((x) => x !== n);
        saveData();
        renderAuraTab();
      };
    }
    const render = {
      restraints: () => mountEditor($("ca-tab-restraints")),
      wardrobe: () => mountWardrobe($("ca-tab-wardrobe")),
      aura: renderAuraTab,
      cheats: () => mountCheats($("ca-tab-cheats")),
      history: () => mountHistory($("ca-tab-history")),
      room: () => mountRoom($("ca-tab-room")),
      errors: renderErrorLogTab
    };
    function show(active) {
      for (const [id] of tabs) {
        $(`ca-tab-${id}`).style.display = id === active ? "block" : "none";
        $(`ca-tab-${id}-btn`).classList.toggle("active", id === active);
      }
      render[active]();
    }
    let current = "restraints";
    for (const [id] of tabs) $(`ca-tab-${id}-btn`).onclick = () => {
      current = id;
      show(id);
    };
    makeDraggable($("chaos-aura-toggle"), () => {
      panel.classList.toggle("open");
      if (panel.classList.contains("open")) show(current);
    });
    closeBtn.onclick = () => panel.classList.remove("open");
    let dragOffset = null;
    dragHandle.onmousedown = (e) => {
      if (e.target === closeBtn) return;
      const rect = panel.getBoundingClientRect();
      dragOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      panel.style.right = "auto";
      panel.style.bottom = "auto";
      panel.style.left = `${rect.left}px`;
      panel.style.top = `${rect.top}px`;
    };
    window.addEventListener("mousemove", (e) => {
      if (!dragOffset) return;
      panel.style.left = `${Math.max(0, e.clientX - dragOffset.x)}px`;
      panel.style.top = `${Math.max(0, e.clientY - dragOffset.y)}px`;
    });
    window.addEventListener("mouseup", () => {
      dragOffset = null;
    });
    updateErrorBadge();
  }

  // src/main.js
  function start() {
    const mod = import_bondage_club_mod_sdk2.default.registerMod({
      name: "RiftAura",
      fullName: "RiftAura",
      version: VERSION,
      repository: "https://github.com/ft-urmistress/RiftAura"
    });
    loadData();
    snapshotCurrent();
    let remote = 0;
    const keepBaseline = () => {
      if (!remote && !isPending()) snapshotCurrent();
    };
    const whileRemote = (run, done) => {
      remote++;
      const finish = () => {
        remote--;
        done();
      };
      let ret;
      try {
        ret = run();
      } catch (err) {
        remote--;
        throw err;
      }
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
    const worn = () => JSON.stringify(ServerAppearanceBundle(Player.Appearance));
    mod.hookFunction("ChatRoomMessage", 100, (args, next) => {
      if (handleSpell(args[0])) return void 0;
      const sender = args[0]?.Sender;
      if (typeof sender !== "number" || sender === Player.MemberNumber) return next(args);
      const before = worn();
      return whileRemote(() => next(args), () => {
        if (worn() !== before) scheduleSelfRevert(sender, false);
      });
    });
    loadCheats(mod);
    loadHistory(mod);
    listenToServer();
    mountPanel();
    sendLocal(`[RiftAura] ${VERSION} loaded. Use /aura help.`);
  }
  if (!window.__riftAuraLoaded) {
    window.__riftAuraLoaded = true;
    const timer3 = setInterval(() => {
      if (typeof Player === "undefined" || !Player?.MemberNumber || !Player.ExtensionSettings) return;
      clearInterval(timer3);
      try {
        start();
      } catch (err) {
        logError("start", err);
      }
    }, 1e3);
  }
})();
