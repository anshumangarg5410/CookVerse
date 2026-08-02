import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Star, User, Mail, Lock, Eye, EyeOff, Check, ArrowRight } from "lucide-react";
import AuthShell from "./components/AuthShell";
import { Divider, SocialButtons, InputField } from "./components/AuthInputs";
import { useAuth } from "../../context/AuthContext";

export default function SignUp({ onSwitch, onSignedUp }) {
  const [showPw, setShowPw] = useState(false);
  const [agree, setAgree] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSignupSuccess = () => {
    login({ name: "New Chef", email: "newchef@cookverse.com" });
    if (onSignedUp) {
      onSignedUp();
    } else {
      navigate("/");
    }
  };

  const handleSwitchToLogin = () => {
    if (onSwitch) {
      onSwitch();
    } else {
      navigate("/login");
    }
  };


  return (
    <AuthShell>
      <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-full px-4 py-1.5 mb-6">
        <Star size={13} className="fill-amber-400 text-amber-400" />
        Your Personal AI Cooking Companion
      </div>

      <h1 className="text-3xl font-extrabold mb-2">Create your account</h1>
      <p className="text-neutral-500 text-sm mb-8">
        Join 50,000+ food lovers cooking smarter with AI.
      </p>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          handleSignupSuccess();
        }}
      >
        <InputField icon={User} placeholder="Full name" />
        <InputField icon={Mail} type="email" placeholder="Email address" />
        <InputField
          icon={Lock}
          type={showPw ? "text" : "password"}
          placeholder="Create password"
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

        <label className="flex items-start gap-2.5 text-xs text-neutral-500 cursor-pointer select-none pt-1">
          <button
            type="button"
            onClick={() => setAgree((a) => !a)}
            className={`w-4 h-4 mt-0.5 shrink-0 rounded flex items-center justify-center border transition ${
              agree
                ? "bg-amber-500 border-amber-500"
                : "border-white/20 bg-white/5"
            }`}
          >
            {agree && <Check size={11} className="text-black" />}
          </button>
          <span>
            I agree to the{" "}
            <a href="#" className="text-amber-400 hover:text-amber-300">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="text-amber-400 hover:text-amber-300">
              Privacy Policy
            </a>
          </span>
        </label>

        <button
          type="submit"
          disabled={!agree}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-semibold py-3.5 rounded-xl shadow-lg shadow-orange-900/40 mt-2 text-white"
        >
          Create Account <ArrowRight size={16} />
        </button>
      </form>

      <Divider />
      <SocialButtons />

      <p className="text-center text-sm text-neutral-500 mt-8">
        Already have an account?{" "}
        <button
          type="button"
          onClick={handleSwitchToLogin}
          className="text-amber-400 hover:text-amber-300 font-semibold"
        >
          Sign in
        </button>
      </p>
    </AuthShell>
  );
}

