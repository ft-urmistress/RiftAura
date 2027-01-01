const KEY = "RiftAura.buttonPosition"; // remembered on this device

// Drag to move, tap to click
export function makeDraggable(button, onClick) {
    const place = (x, y) => {
        const rect = button.getBoundingClientRect();
        button.style.right = "auto";
        button.style.bottom = "auto";
        button.style.left = `${Math.max(0, Math.min(x, window.innerWidth - rect.width))}px`;
        button.style.top = `${Math.max(0, Math.min(y, window.innerHeight - rect.height))}px`;
    };
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (saved) place(saved.x, saved.y);
    } catch { /* keep the default corner */ }

    let start = null;
    let moved = false;
    button.style.touchAction = "none";
    button.onpointerdown = (e) => {
        const rect = button.getBoundingClientRect();
        start = { x: e.clientX, y: e.clientY, dx: e.clientX - rect.left, dy: e.clientY - rect.top };
        moved = false;
        button.setPointerCapture(e.pointerId);
    };
    button.onpointermove = (e) => {
        if (!start) return;
        if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return;
        moved = true;
        place(e.clientX - start.dx, e.clientY - start.dy);
    };
    button.onpointerup = button.onpointercancel = () => {
        start = null;
        if (!moved) return;
        const rect = button.getBoundingClientRect();
        try { localStorage.setItem(KEY, JSON.stringify({ x: rect.left, y: rect.top })); } catch { /* not saved */ }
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
