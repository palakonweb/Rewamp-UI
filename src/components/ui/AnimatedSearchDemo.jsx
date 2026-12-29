import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";

export default function AnimatedSearchDemo({
  mode = null, // 'light' | 'dark' | null (auto-detects)
  placeholder = "Search RewampUI…",
  onSearch = null,
  className = "",
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  // ⌘K / Ctrl K, as the badge says.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const [detectedMode, setDetectedMode] = useState(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.classList.contains("dark") ? "dark" : "light";
    }
    return "light";
  });

  useEffect(() => {
    if (mode) return;
    const checkTheme = () => {
      const current = document.documentElement.classList.contains("dark") ? "dark" : "light";
      setDetectedMode(current);
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => observer.disconnect();
  }, [mode]);

  const activeMode = mode || detectedMode;
  const isDark = activeMode === "dark";

  const accent = `var(--component-accent, ${isDark ? "#4da3ff" : "#007aff"})`;
  // The ring is for typing, not for passing over.
  const focusRing = isFocused ? accent : "transparent";
  const isExpanded = isHovered || isFocused || query.length > 0;

  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setQuery("");
    onSearch?.("");
    inputRef.current?.focus();
  };

  return (
    <div className={`w-full flex items-center justify-center p-2 sm:p-12 select-none ${className}`}>
      {/* Expandable Search Capsule */}
      <div className="flex w-full max-w-[420px] items-center justify-center">
        <motion.div
          role="search"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={handleContainerClick}
          animate={{
            width: isExpanded ? "100%" : "64px",
          }}
          transition={{
            type: "spring",
            stiffness: 340,
            damping: 26,
          }}
          className={`h-16 rounded-full flex items-center overflow-hidden cursor-pointer relative transition-colors duration-200 ${
            isDark
              ? "bg-[#1D1D1D] border border-white/[0.12] text-white"
              : "bg-white border border-black/[0.08] text-[#181818]"
          }`}
          style={{
            boxShadow: isDark
              ? isExpanded
                ? `0 20px 44px -12px rgba(0, 0, 0, 0.7), 0 0 0 2px ${focusRing}, inset 0 1px 1px rgba(255, 255, 255, 0.15)`
                : "0 12px 28px -8px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.12)"
              : isExpanded
                ? `0 20px 40px -12px rgba(0, 0, 0, 0.12), 0 0 0 2px ${focusRing}, inset 0 1px 1px rgba(255, 255, 255, 0.9)`
                : "0 10px 25px -8px rgba(0, 0, 0, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.9)",
          }}
        >
          {/* Left Search Icon */}
          <div className="relative w-5 h-5 flex-shrink-0 ml-[22px] flex items-center justify-center pointer-events-none">
            <motion.div
              animate={{ scale: isExpanded ? 1.08 : 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="transition-colors duration-200"
              style={{ color: isFocused ? accent : isDark ? "#A3A3A3" : "#737373" }}
            >
              <Search size={20} strokeWidth={2.2} />
            </motion.div>
          </div>

          {/* Expandable Search Input Container */}
          <motion.div
                animate={{ opacity: isExpanded ? 1 : 0, x: isExpanded ? 0 : -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="ml-3.5 mr-5 flex-1 flex items-center min-w-0"
              >
                <input
                  ref={inputRef}
                  type="text"
                  aria-label={placeholder}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    onSearch?.(e.target.value);
                  }}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  placeholder={placeholder}
                  className={`w-full bg-transparent text-[15px] font-medium outline-none border-none pr-2 cursor-text ${
                    isDark
                      ? "text-white placeholder:text-neutral-400 caret-[var(--component-accent,#4da3ff)]"
                      : "text-[#181818] placeholder:text-neutral-500 caret-[var(--component-accent,#007aff)]"
                  }`}
                />

                {/* Action: Clear button or ⌘K indicator */}
                {query.length > 0 ? (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    aria-label="Clear search"
                    onClick={handleClear}
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ml-1 ${
                      isDark
                        ? "bg-white/10 hover:bg-white/20 text-white/70 hover:text-white"
                        : "bg-black/5 hover:bg-black/10 text-black/50 hover:text-black/80"
                    }`}
                    title="Clear search"
                  >
                    <X size={13} strokeWidth={2.5} />
                  </motion.button>
                ) : (
                  <div
                    className={`flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[11px] font-semibold select-none shrink-0 tracking-wider ${
                      isDark
                        ? "bg-white/[0.08] text-white/50 border border-white/[0.06]"
                        : "bg-black/[0.04] text-black/40 border border-black/[0.04]"
                    }`}
                  >
                    <span>⌘</span>
                    <span>K</span>
                  </div>
                )}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
