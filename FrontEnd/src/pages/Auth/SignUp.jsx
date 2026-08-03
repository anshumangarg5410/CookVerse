import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Star, User, Mail, Lock, Eye, EyeOff, Check, ArrowRight } from "lucide-react";
import AuthShell from "./components/AuthShell";
import { Divider, SocialButtons, InputField } from "./components/AuthInputs";
import { useAuth } from "../../context/AuthContext";

/**
 * Sign Up registration form component.
 */
export default function SignUp(props) {
  const onSwitch = props.onSwitch;
  const onSignedUp = props.onSignedUp;

  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const navigate = useNavigate();
  const auth = useAuth();

  // Toggle password visibility handler
  function handleTogglePassword() {
    setShowPassword(function (currentState) {
      return !currentState;
    });
  }

  // Toggle terms agreement checkbox handler
  function handleToggleAgreement() {
    setAgreedToTerms(function (currentState) {
      return !currentState;
    });
  }

  // Handle successful account registration
  function handleSignupSuccess() {
    const userPayload = {
      name: "New Chef",
      email: "newchef@cookverse.com",
    };
    auth.login(userPayload);

    if (onSignedUp) {
      onSignedUp();
    } else {
      navigate("/");
    }
  }

  // Switch to sign in view
  function handleSwitchToLogin() {
    if (onSwitch) {
      onSwitch();
    } else {
      navigate("/login");
    }
  }

  // Form submit event handler
  function handleSubmitForm(event) {
    event.preventDefault();
    handleSignupSuccess();
  }

  // Compute CSS checkbox styles
  let checkboxClass = "w-4 h-4 mt-0.5 shrink-0 rounded flex items-center justify-center border transition ";
  if (agreedToTerms) {
    checkboxClass += "bg-amber-500 border-amber-500";
  } else {
    checkboxClass += "border-white/20 bg-white/5";
  }

  // Password toggle element
  const passwordToggleButton = (
    <button
      type="button"
      onClick={handleTogglePassword}
      className="text-neutral-500 hover:text-neutral-300"
    >
      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );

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

      <form className="space-y-4" onSubmit={handleSubmitForm}>
        <InputField icon={User} placeholder="Full name" />
        <InputField icon={Mail} type="email" placeholder="Email address" />
        <InputField
          icon={Lock}
          type={showPassword ? "text" : "password"}
          placeholder="Create password"
          rightSlot={passwordToggleButton}
        />

        <label className="flex items-start gap-2.5 text-xs text-neutral-500 cursor-pointer select-none pt-1">
          <button
            type="button"
            onClick={handleToggleAgreement}
            className={checkboxClass}
          >
            {agreedToTerms ? <Check size={11} className="text-black" /> : null}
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
          disabled={!agreedToTerms}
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


