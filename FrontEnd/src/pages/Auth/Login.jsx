import React from "react";
import AuthPage from "./AuthPage";

export default function Login(props) {
  return <AuthPage initialMode="login" {...props} />;
}
