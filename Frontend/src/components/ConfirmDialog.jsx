import React from "react";
import Modal from "./Modal";

/**
 * Confirmation dialog for destructive / irreversible actions.
 */
function ConfirmDialog({
    open,
    onClose,
    onConfirm,
    title = "Are you sure?",
    message,
    confirmLabel = "Confirm",
    danger = true,
    busy = false
}) {
    return (
        <Modal
            open={open}
            onClose={onClose}
            title={title}
            size="sm"
            footer={
                <>
                    <button className="btn btn-ghost" onClick={onClose} disabled={busy}>
                        Cancel
                    </button>
                    <button
                        className={danger ? "btn btn-danger" : "btn btn-primary"}
                        onClick={onConfirm}
                        disabled={busy}
                    >
                        {busy ? "Working…" : confirmLabel}
                    </button>
                </>
            }
        >
            <p className="confirm-message">{message}</p>
        </Modal>
    );
}

export default ConfirmDialog;
