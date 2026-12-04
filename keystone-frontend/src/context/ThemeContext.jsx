import {
  createContext,
  useEffect,
  useState,
} from "react";

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {

  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem(
      "keystone-dark-mode"
    );

    return savedTheme === "true";
  });

  const [emailNotifications, setEmailNotifications] =
    useState(() => {
      const saved = localStorage.getItem(
        "keystone-email-notifications"
      );

      return saved === null
        ? true
        : saved === "true";
    });

  const [systemNotifications, setSystemNotifications] =
    useState(() => {
      const saved = localStorage.getItem(
        "keystone-system-notifications"
      );

      return saved === null
        ? true
        : saved === "true";
    });

  useEffect(() => {
    localStorage.setItem(
      "keystone-dark-mode",
      String(darkMode)
    );

    document.documentElement.classList.toggle(
      "dark-theme",
      darkMode
    );

    document.body.classList.toggle(
      "dark-theme",
      darkMode
    );
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(
      "keystone-email-notifications",
      String(emailNotifications)
    );
  }, [emailNotifications]);

  useEffect(() => {
    localStorage.setItem(
      "keystone-system-notifications",
      String(systemNotifications)
    );
  }, [systemNotifications]);

  const toggleDarkMode = () => {
    setDarkMode(
      (previous) => !previous
    );
  };

  const resetSettings = () => {
    setDarkMode(false);
    setEmailNotifications(true);
    setSystemNotifications(true);
  };

  return (
    <ThemeContext.Provider
      value={{
        darkMode,
        setDarkMode,
        toggleDarkMode,

        emailNotifications,
        setEmailNotifications,

        systemNotifications,
        setSystemNotifications,

        resetSettings,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}