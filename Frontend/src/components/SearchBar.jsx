import React from "react";
import useDebounce from "../hooks/useDebounce";

/**
 * Debounced search input. onSearch receives the debounced value.
 */
function SearchBar({ value, onChange, onSearch, placeholder = "Search…", autoFocus }) {
    const debounced = useDebounce(value, 350);

    React.useEffect(() => {
        if (onSearch) onSearch(debounced);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debounced]);

    return (
        <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                autoFocus={autoFocus}
            />
            {value && (
                <button className="search-clear" onClick={() => onChange("")} aria-label="Clear">
                    ×
                </button>
            )}
        </div>
    );
}

export default SearchBar;
