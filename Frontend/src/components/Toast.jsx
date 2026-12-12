// Toast notifications are rendered globally by ToastContext.
// This file re-exports the hook so components can import
// either path, and documents the toast API.
import { useToast as useToastHook } from "../context/ToastContext";

export const useToast = useToastHook;
export default useToastHook;
