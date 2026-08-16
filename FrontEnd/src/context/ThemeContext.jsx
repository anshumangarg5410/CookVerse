import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("cookverse_theme") || "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    body.classList.add("theme-transition");

    if (theme === "light") {
      root.classList.add("light-theme");
      body.classList.add("light-theme");
    } else {
      root.classList.remove("light-theme");
      body.classList.remove("light-theme");
    }

    localStorage.setItem("cookverse_theme", theme);

    const timer = setTimeout(() => {
      body.classList.remove("theme-transition");
    }, 500);

    return () => clearTimeout(timer);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        isDark: theme === "dark",
        isLight: theme === "light",
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
