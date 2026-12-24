// ==UserScript==
// @name         RiftAura
// @namespace    https://github.com/ft-urmistress/RiftAura
// @version      2.0.0
// @description  Loads the RiftAura Bondage Club addon
// @match        https://*.bondageprojects.elementfx.com/R*/*
// @match        https://*.bondage-europe.com/R*/*
// @match        https://*.bondage-asia.com/club/R*
// @grant        none
// ==/UserScript==
(function () {
    const s = document.createElement("script");
    s.src = "https://ft-urmistress.github.io/RiftAura/aura.js?v=" + Date.now();
    s.crossOrigin = "anonymous";
    document.head.appendChild(s);
})();
