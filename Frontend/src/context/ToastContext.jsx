import React, {
    createContext,
    useContext,
    useState,
    useCallback,
    useRef
} from "react";

const ToastContext = createContext(null);

let nextId = 1;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const timers = useRef({});

    const dismiss = useCallback((id) => {
        setToasts((t) => t.filter((x) => x.id !== id));
        clearTimeout(timers.current[id]);
        delete timers.current[id];
    }, []);

    const push = useCallback(
        (type, message, title) => {
            const id = nextId++;
            setToasts((t) => [...t, { id, type, message, title }]);
            timers.current[id] = setTimeout(() => dismiss(id), 4500);
        },
        [dismiss]
    );

    const toast = {
        success: (message, title) => push("success", message, title),
        error: (message, title) => push("error", message, title),
        warning: (message, title) => push("warning", message, title),
        info: (message, title) => push("info", message, title)
    };

    return (
        <ToastContext.Provider value={{ toast, toasts, dismiss }}>
            {children}
            <div className="toast-stack" role="status" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast toast-${t.type}`}>
                        <span className="toast-icon">
                            {t.type === "success" && "✓"}
                            {t.type === "error" && "✕"}
                            {t.type === "warning" && "!"}
                            {t.type === "info" && "i"}
                        </span>
                        <div className="toast-body">
                            {t.title && <strong>{t.title}</strong>}
                            <span>{t.message}</span>
                        </div>
                        <button
                            className="toast-close"
                            onClick={() => dismiss(t.id)}
                            aria-label="Dismiss"
                        >
                            ×
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast must be used inside a ToastProvider");
    return ctx;
}

export default ToastContext;
