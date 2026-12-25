# RiftAura

Bondage Club addon: restraint editor, restraint removal, appearance import/export, account outfits, a protective aura and account cheats.

## Install
Userscript (Tampermonkey): install `riftaura.user.js`.

Or bookmarklet:

    javascript:(function(){let s=document.createElement("script");s.src="https://ft-urmistress.github.io/RiftAura/aura.js?v="+Date.now();s.crossOrigin="anonymous";document.head.appendChild(s);})();

## Develop
Edit files in `src/`, then run `npm install && npm run build`. Commit the rebuilt `aura.js`.
