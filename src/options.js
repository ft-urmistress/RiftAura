export function getArchetypeData(asset) {
    const key = `${asset.Group?.Name}${asset.Name}`;
    switch (asset.Archetype) {
        case "typed": return typeof TypedItemDataLookup !== "undefined" ? TypedItemDataLookup[key] : null;
        case "modular": return typeof ModularItemDataLookup !== "undefined" ? ModularItemDataLookup[key] : null;
        case "vibrating": return typeof VibratorModeDataLookup !== "undefined" ? VibratorModeDataLookup[key] : null;
        case "text": return typeof TextItemDataLookup !== "undefined" ? TextItemDataLookup[key] : null;
        default: return null;
    }
}

function getLabel(prefix, name) {
    if (typeof prefix === "string" && typeof AssetTextGet === "function") {
        const text = AssetTextGet(prefix + name);
        if (text && !text.startsWith("MISSING")) return text;
    }
    return name;
}

// Builds the dropdowns and text fields this item actually has, including nested sub-menus
export function collectControls(data, typeRecord, controls = { selects: [], texts: [] }) {
    if (!data) return controls;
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

    if (data.archetype === "modular") {
        for (const mod of data.modules) {
            addSelect(mod.Key, getLabel(data.dialogPrefix?.module, mod.Name), mod.Options,
                (o, i) => i, data.dialogPrefix?.option);
        }
    } else if (data.archetype === "typed" || data.archetype === "vibrating") {
        const key = Object.keys(data.options[0]?.Property?.TypeRecord || {})[0] || data.archetype;
        addSelect(key, data.archetype === "typed" ? "Type" : "Vibration mode", data.options,
            (o, i) => o.Property?.TypeRecord?.[key] ?? i, data.dialogPrefix?.option);
    } else if (data.archetype === "text") {
        for (const name of data.textNames) {
            controls.texts.push({ name, max: data.maxLength?.[name] });
        }
    }
    return controls;
}
