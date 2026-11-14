import React, { createContext, useContext, useState, useCallback } from "react";

const GuestConversionContext = createContext(null);

export function GuestConversionProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [featureName, setFeatureName] = useState("");
  const [customMessage, setCustomMessage] = useState("");

  const promptGuestRegistration = useCallback((feature = "", message = "") => {
    setFeatureName(feature);
    setCustomMessage(message);
    setIsOpen(true);
  }, []);

  const closeConversionModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <GuestConversionContext.Provider
      value={{
        isOpen,
        featureName,
        customMessage,
        promptGuestRegistration,
        closeConversionModal,
      }}
    >
      {children}
    </GuestConversionContext.Provider>
  );
}

export function useGuestConversion() {
  const context = useContext(GuestConversionContext);
  if (!context) {
    throw new Error("useGuestConversion must be used within GuestConversionProvider");
  }
  return context;
}
