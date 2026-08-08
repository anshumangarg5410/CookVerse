import React from "react";
import AuthPage from "./AuthPage";

export default function SignUp(props) {
  return <AuthPage initialMode="signup" {...props} />;
}
