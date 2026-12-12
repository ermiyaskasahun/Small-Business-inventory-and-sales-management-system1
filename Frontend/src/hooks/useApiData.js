import { useCallback, useEffect, useState } from "react";

/**
 * Fetches data through a service call with standard loading / error /
 * refresh handling. Used by every page so loading skeletons and error
 * states behave consistently.
 *
 *   const { data, loading, error, refresh } = useApiData(
 *       () => productService.getAll()
 *   );
 */
export default function useApiData(fetcher, deps = []) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const run = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await fetcher();
            setData(result);
        } catch (e) {
            setError(e.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);

    useEffect(() => {
        run();
    }, [run]);

    return { data, loading, error, refresh: run, setData };
}
