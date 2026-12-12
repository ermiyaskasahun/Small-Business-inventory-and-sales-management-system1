import React, { useEffect } from "react";
import { createPortal } from "react-dom";

/**
 * Standard modal/drawer dialog rendered via a React Portal into document.body
 * so ancestor transforms or stacking contexts never clip or trap it behind the navbar.
 * size: "sm" | "md" | "lg" | "xl"
 */
function Modal({ open, onClose, title, subtitle, size = "md", children, footer }) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && onClose?.();
        document.addEventListener("keydown", onKey);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [open, onClose]);

    if (!open || typeof document === "undefined") return null;

    return createPortal(
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
            <div className={`modal modal-${size}`} role="dialog" aria-modal="true">
                <header className="modal-header">
                    <div>
                        <h3>{title}</h3>
                        {subtitle && <p>{subtitle}</p>}
                    </div>
                    <button className="icon-btn" type="button" onClick={onClose} aria-label="Close">
                        ✕
                    </button>
                </header>

                <div className="modal-body">{children}</div>

                {footer && <footer className="modal-footer">{footer}</footer>}
            </div>
        </div>,
        document.body
    );
}

export default Modal;
