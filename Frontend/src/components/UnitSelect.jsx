import React, { useEffect, useState } from "react";
import { PRESET_UNITS } from "../utils/format";

/**
 * Unit of measurement selector with standard presets and a "Custom / Other"
 * option that reveals a free-text input for custom units (e.g., quintal, bag, meter).
 */
function UnitSelect({ value = "pcs", onChange, disabled = false, id }) {
    const normalized = value || "pcs";
    const isPreset = PRESET_UNITS.includes(normalized);
    const [customMode, setCustomMode] = useState(!isPreset && normalized !== "");

    useEffect(() => {
        if (value && !PRESET_UNITS.includes(value)) {
            setCustomMode(true);
        } else if (PRESET_UNITS.includes(value)) {
            setCustomMode(false);
        }
    }, [value]);

    const handleSelect = (e) => {
        const next = e.target.value;
        if (next === "__custom__") {
            setCustomMode(true);
            if (PRESET_UNITS.includes(normalized)) {
                onChange("");
            }
        } else {
            setCustomMode(false);
            onChange(next);
        }
    };

    return (
        <div className="unit-select-wrap" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <select
                id={id}
                value={customMode ? "__custom__" : normalized}
                onChange={handleSelect}
                disabled={disabled}
            >
                {PRESET_UNITS.map((u) => (
                    <option key={u} value={u}>
                        {u}
                    </option>
                ))}
                <option value="__custom__">Custom / Other…</option>
            </select>
            {customMode && (
                <input
                    type="text"
                    value={PRESET_UNITS.includes(value) ? "" : value || ""}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="e.g. quintal, bag, meter"
                    disabled={disabled}
                    required
                />
            )}
        </div>
    );
}

export default UnitSelect;
