import React, { useRef, useState } from "react";

/**
 * Reusable GPU-composited 3D perspective tilt wrapper with subtle pointer-tracked
 * specular sheen. Automatically disables tilt for reduced-motion or coarse pointers.
 */
function Tilt3D({
    children,
    className = "",
    maxTilt = 7,
    scale = 1.015,
    glare = true,
    as: Tag = "div",
    style: propStyle,
    ...rest
}) {
    const ref = useRef(null);
    const [tiltStyle, setTiltStyle] = useState({});

    const isMotionAllowed = () => {
        if (typeof window === "undefined") return false;
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
        if (window.matchMedia?.("(pointer: coarse)").matches) return false;
        return true;
    };

    const handleMove = (e) => {
        if (!isMotionAllowed() || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * (maxTilt * 2);
        const ry = (px - 0.5) * (maxTilt * 2);

        setTiltStyle({
            transform: `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`,
            "--mx": `${(px * 100).toFixed(1)}%`,
            "--my": `${(py * 100).toFixed(1)}%`,
            "--glare-opacity": glare ? 1 : 0
        });
    };

    const handleLeave = () => {
        setTiltStyle({
            transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
            "--glare-opacity": 0
        });
    };

    return (
        <Tag
            ref={ref}
            className={`tilt-3d${glare ? " tilt-glare" : ""}${className ? ` ${className}` : ""}`}
            style={{ ...propStyle, ...tiltStyle }}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
            {...rest}
        >
            {children}
        </Tag>
    );
}

export default Tilt3D;
