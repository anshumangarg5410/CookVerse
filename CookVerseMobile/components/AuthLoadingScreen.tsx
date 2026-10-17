import React from "react";
import { AnimatedSplashScreen } from "./splash/AnimatedSplashScreen";

/**
 * AuthLoadingScreen
 * Reuses the unified CookVerse loading screen design for state/session restoration.
 */
export const AuthLoadingScreen: React.FC<{ message?: string }> = ({
  message = "Preparing your kitchen...",
}) => {
  return <AnimatedSplashScreen message={message} />;
};

export default AuthLoadingScreen;
