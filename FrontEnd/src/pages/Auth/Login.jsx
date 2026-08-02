import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, Mail, Lock, Eye, EyeOff, Check, ArrowRight } from "lucide-react";
import AuthShell from "./components/AuthShell";
import { Divider, SocialButtons, InputField } from "./components/AuthInputs";
import { useAuth } from "../../context/AuthContext";

export default function Login({ onSwitch, onLoggedIn }) {
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLoginSuccess = () => {
    login({ name: "Chef Anshuman", email: "anshuman@cookverse.com" });
    if (onLoggedIn) {
      onLoggedIn();
    } else {
      navigate("/");
    }
  };

  const handleSwitchToSignup = () => {
    if (onSwitch) {
      onSwitch();
    } else {
      navigate("/signup");
    }
  };


  return (
    <AuthShell>
      <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-full px-4 py-1.5 mb-6">
        <Sparkles size={13} />
        Welcome back, Chef
      </div>

      <h1 className="text-3xl font-extrabold mb-2">Sign in to CookVerse</h1>
      <p className="text-neutral-500 text-sm mb-8">
        Pick up right where you left off in the kitchen.
      </p>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          handleLoginSuccess();
        }}
      >
        <InputField icon={Mail} type="email" placeholder="Email address" />
        <InputField
          icon={Lock}
          type={showPw ? "text" : "password"}
          placeholder="Password"
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="text-neutral-500 hover:text-neutral-300"
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />

        <div className="flex items-center justify-between text-sm pt-1">
          <label className="flex items-center gap-2 text-neutral-400 cursor-pointer select-none">
            <button
              type="button"
              onClick={() => setRemember((r) => !r)}
              className={`w-4 h-4 rounded flex items-center justify-center border transition ${
                remember
                  ? "bg-amber-500 border-amber-500"
                  : "border-white/20 bg-white/5"
              }`}
            >
              {remember && <Check size={11} className="text-black" />}
            </button>
            Remember me
          </label>
          <a href="#" className="text-amber-400 hover:text-amber-300 font-medium">
            Forgot password?
          </a>
        </div>

        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 transition-all font-semibold py-3.5 rounded-xl shadow-lg shadow-orange-900/40 mt-2"
        >
          Sign In <ArrowRight size={16} />
        </button>
      </form>

      <Divider />
      <SocialButtons />

      <p className="text-center text-sm text-neutral-500 mt-8">
        Don't have an account?{" "}
        <button
          type="button"
          onClick={handleSwitchToSignup}
          className="text-amber-400 hover:text-amber-300 font-semibold"
        >
          Sign up free
        </button>
      </p>
    </AuthShell>
  );
}

