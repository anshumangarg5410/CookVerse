import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Star,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Utensils,
  Flame,
  Salad,
  Heart,
  Award,
  CheckCircle2,
} from "lucide-react";
import AuthShell from "./components/AuthShell";
import { Divider, SocialButtons, InputField } from "./components/AuthInputs";

const DIETARY_OPTIONS = [
  { id: "vegetarian", label: "Vegetarian", icon: Salad },
  { id: "vegan", label: "Vegan", icon: Salad },
  { id: "keto", label: "Keto / Low Carb", icon: Flame },
  { id: "gluten_free", label: "Gluten Free", icon: Heart },
  { id: "high_protein", label: "High Protein", icon: Utensils },
  { id: "paleo", label: "Paleo", icon: Flame },
];

const SKILL_LEVELS = [
  {
    id: "beginner",
    label: "Beginner",
    desc: "Learning basic knife skills & simple recipes",
  },
  {
    id: "home_cook",
    label: "Home Cook",
    desc: "Comfortable in the kitchen with everyday meals",
  },
  {
    id: "advanced",
    label: "Advanced Chef",
    desc: "Love complex flavors, techniques & plating",
  },
];

const GOALS_LIST = [
  "Cook faster weeknight meals",
  "Eat healthier & track nutrition",
  "Explore global cuisines",
  "Save money on dining out",
];

export default function AuthPage({ initialMode = "signup" }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const modeFromQuery = searchParams.get("mode");
  const [authMode, setAuthMode] = useState(modeFromQuery || initialMode);
  const [step, setStep] = useState(1);
  const [transitionDir, setTransitionDir] = useState("next");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [selectedDiets, setSelectedDiets] = useState(["vegetarian"]);
  const [skillLevel, setSkillLevel] = useState("home_cook");
  const [selectedGoals, setSelectedGoals] = useState([
    "Cook faster weeknight meals",
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleToggleDiet = (id) => {
    setSelectedDiets((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id],
    );
  };

  const handleToggleGoal = (goal) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    );
  };

  const goToStep = (nextStep, direction = "next") => {
    setTransitionDir(direction);
    setStep(nextStep);
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    if (authMode === "login") {
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        goToStep(3, "next");
      }, 500);
    } else {
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        goToStep(2, "next");
      }, 400);
    }
  };

  const handleStep2Submit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      goToStep(3, "next");
    }, 500);
  };

  const passwordToggleButton = (
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      className="text-neutral-500 hover:text-neutral-300 transition-colors cursor-pointer"
    >
      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );

  const animationClass =
    step === 3
      ? "animate-popIn"
      : transitionDir === "next"
        ? "animate-slideNext"
        : "animate-slidePrev";

  return (
    <AuthShell>
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span
            className={`transition-colors duration-300 ${step >= 1 ? "text-amber-400" : "text-neutral-500"}`}
          >
            1. {authMode === "login" ? "Sign In" : "Account"}
          </span>
          <span
            className={`transition-colors duration-300 ${step >= 2 ? "text-amber-400" : "text-neutral-500"}`}
          >
            2. Further Details
          </span>
          <span
            className={`transition-colors duration-300 ${step === 3 ? "text-emerald-400" : "text-neutral-500"}`}
          >
            3. Ready!
          </span>
        </div>
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-500 ease-out"
            style={{
              width: step === 1 ? "33.3%" : step === 2 ? "66.6%" : "100%",
            }}
          />
        </div>
      </div>

      {step === 1 && (
        <div
          key={`step1-${authMode}`}
          className={`${animationClass} transition-all duration-300`}
        >
          <div className="flex p-1 bg-white/[0.05] border border-white/10 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => setAuthMode("signup")}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer ${
                authMode === "signup"
                  ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-950/40"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("login")}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer ${
                authMode === "login"
                  ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-950/40"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-full px-4 py-1.5 mb-4 transition-all duration-300">
            {authMode === "signup" ? (
              <>
                <Star
                  size={13}
                  className="fill-amber-400 text-amber-400 animate-pulse"
                />
                Join 50,000+ Food Lovers
              </>
            ) : (
              <>
                <Sparkles size={13} className="text-amber-400 animate-pulse" />
                Welcome Back, Chef!
              </>
            )}
          </div>

          <h1 className="text-3xl font-extrabold mb-2 transition-all duration-300">
            {authMode === "signup"
              ? "Create your account"
              : "Sign in to CookVerse"}
          </h1>
          <p className="text-neutral-400 text-sm mb-6 transition-all duration-300">
            {authMode === "signup"
              ? "Start your personalized AI cooking journey."
              : "Pick up right where you left off in the kitchen."}
          </p>

          <form className="space-y-4" onSubmit={handleStep1Submit}>
            {authMode === "signup" && (
              <div className="animate-fadeIn">
                <InputField
                  icon={User}
                  placeholder="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            <InputField
              icon={Mail}
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <InputField
              icon={Lock}
              type={showPassword ? "text" : "password"}
              placeholder={
                authMode === "signup" ? "Create password" : "Password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              rightSlot={passwordToggleButton}
              required
            />

            {authMode === "login" ? (
              <div className="flex items-center justify-between text-sm pt-1 animate-fadeIn">
                <label className="flex items-center gap-2 text-neutral-400 cursor-pointer select-none">
                  <button
                    type="button"
                    onClick={() => setRememberMe((prev) => !prev)}
                    className={`w-4 h-4 rounded flex items-center justify-center border transition-all duration-200 ${
                      rememberMe
                        ? "bg-amber-500 border-amber-500 scale-105"
                        : "border-white/20 bg-white/5"
                    }`}
                  >
                    {rememberMe ? (
                      <Check size={11} className="text-black" />
                    ) : null}
                  </button>
                  Remember me
                </label>
                <a
                  href="#"
                  className="text-amber-400 hover:text-amber-300 font-medium text-xs transition-colors"
                >
                  Forgot password?
                </a>
              </div>
            ) : (
              <label className="flex items-start gap-2.5 text-xs text-neutral-400 cursor-pointer select-none pt-1 animate-fadeIn">
                <button
                  type="button"
                  onClick={() => setAgreedToTerms((prev) => !prev)}
                  className={`w-4 h-4 mt-0.5 shrink-0 rounded flex items-center justify-center border transition-all duration-200 ${
                    agreedToTerms
                      ? "bg-amber-500 border-amber-500 scale-105"
                      : "border-white/20 bg-white/5"
                  }`}
                >
                  {agreedToTerms ? (
                    <Check size={11} className="text-black" />
                  ) : null}
                </button>
                <span>
                  I agree to the{" "}
                  <a
                    href="#"
                    className="text-amber-400 hover:text-amber-300 underline"
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href="#"
                    className="text-amber-400 hover:text-amber-300 underline"
                  >
                    Privacy Policy
                  </a>
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={
                (authMode === "signup" && !agreedToTerms) || isSubmitting
              }
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 font-semibold py-3.5 rounded-xl shadow-lg shadow-orange-900/40 mt-2 text-white cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : authMode === "signup" ? (
                <>
                  Next: Customize Details <ArrowRight size={16} />
                </>
              ) : (
                <>
                  Sign In <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <Divider />
          <SocialButtons />

          <p className="text-center text-sm text-neutral-500 mt-6">
            {authMode === "signup" ? (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setAuthMode("login")}
                  className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer transition-colors"
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => setAuthMode("signup")}
                  className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer transition-colors"
                >
                  Sign up free
                </button>
              </>
            )}
          </p>
        </div>
      )}

      {step === 2 && (
        <div
          key="step2"
          className={`${animationClass} transition-all duration-300`}
        >
          <button
            type="button"
            onClick={() => goToStep(1, "prev")}
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white mb-4 transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} /> Back to account info
          </button>

          <h2 className="text-2xl font-extrabold mb-1">
            Tell us about your kitchen preferences
          </h2>
          <p className="text-neutral-400 text-xs mb-6">
            CookVerse will tailor recipes, nutrition, and meal plans
            specifically for you.
          </p>

          <form onSubmit={handleStep2Submit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold tracking-wide uppercase text-amber-400 mb-2.5">
                Dietary Preferences (Select all that apply)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {DIETARY_OPTIONS.map((item) => {
                  const Icon = item.icon;
                  const isSelected = selectedDiets.includes(item.id);
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => handleToggleDiet(item.id)}
                      className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-semibold text-left transition-all duration-200 transform active:scale-95 cursor-pointer ${
                        isSelected
                          ? "bg-amber-500/20 border-amber-500 text-amber-300 shadow-md shadow-amber-950/30"
                          : "bg-white/[0.03] border-white/10 text-neutral-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      <Icon
                        size={14}
                        className={
                          isSelected ? "text-amber-400" : "text-neutral-500"
                        }
                      />
                      <span>{item.label}</span>
                      {isSelected && (
                        <Check
                          size={12}
                          className="ml-auto text-amber-400 animate-popIn"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wide uppercase text-amber-400 mb-2.5">
                Culinary Experience
              </label>
              <div className="space-y-2">
                {SKILL_LEVELS.map((lvl) => {
                  const isSelected = skillLevel === lvl.id;
                  return (
                    <button
                      type="button"
                      key={lvl.id}
                      onClick={() => setSkillLevel(lvl.id)}
                      className={`w-full flex items-start justify-between p-3.5 rounded-xl border text-left transition-all duration-200 transform active:scale-[0.99] cursor-pointer ${
                        isSelected
                          ? "bg-gradient-to-r from-orange-500/20 to-amber-500/20 border-amber-500 text-white shadow-md"
                          : "bg-white/[0.03] border-white/10 text-neutral-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-2">
                          <Award
                            size={14}
                            className={
                              isSelected ? "text-amber-400" : "text-neutral-500"
                            }
                          />
                          {lvl.label}
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          {lvl.desc}
                        </p>
                      </div>
                      <div
                        className={`w-4 h-4 mt-0.5 rounded-full border flex items-center justify-center transition-all duration-200 ${
                          isSelected
                            ? "border-amber-400 bg-amber-400 scale-110"
                            : "border-white/20"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-1.5 h-1.5 rounded-full bg-black" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wide uppercase text-amber-400 mb-2.5">
                Primary Cooking Goals
              </label>
              <div className="space-y-2">
                {GOALS_LIST.map((goal) => {
                  const isSelected = selectedGoals.includes(goal);
                  return (
                    <button
                      type="button"
                      key={goal}
                      onClick={() => handleToggleGoal(goal)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-medium text-left transition-all duration-200 transform active:scale-[0.99] cursor-pointer ${
                        isSelected
                          ? "bg-amber-500/20 border-amber-500 text-amber-200 shadow-sm"
                          : "bg-white/[0.03] border-white/10 text-neutral-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      <span>{goal}</span>
                      {isSelected ? (
                        <CheckCircle2
                          size={15}
                          className="text-amber-400 shrink-0 animate-popIn"
                        />
                      ) : (
                        <div className="w-4 h-4 rounded border border-white/20 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 active:scale-[0.99] transition-all duration-300 font-semibold py-3.5 rounded-xl shadow-lg shadow-orange-900/40 text-white cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Complete Setup & Get Started <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {step === 3 && (
        <div
          key="step3"
          className="animate-popIn text-center py-4 transition-all duration-300"
        >
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-6 shadow-lg shadow-emerald-950/50 animate-bounce">
            <CheckCircle2 size={36} className="text-emerald-400" />
          </div>

          <h2 className="text-3xl font-extrabold mb-2">
            Welcome to CookVerse!
          </h2>
          <p className="text-neutral-400 text-sm mb-6 leading-relaxed">
            Your chef profile has been created successfully with your dietary
            preferences and custom cooking recommendations.
          </p>

          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 text-left mb-6 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400">Account:</span>
              <span className="font-semibold text-white">
                {email || "chef@cookverse.app"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400">Experience:</span>
              <span className="font-semibold text-amber-400 capitalize">
                {skillLevel.replace("_", " ")}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400">Diets Selected:</span>
              <span className="font-semibold text-amber-300">
                {selectedDiets.length > 0
                  ? selectedDiets.join(", ")
                  : "Standard"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/home")}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 active:scale-[0.99] transition-all duration-300 font-semibold py-3.5 rounded-xl shadow-lg shadow-orange-900/40 text-white cursor-pointer"
          >
            Enter Kitchen Dashboard <ArrowRight size={16} />
          </button>
        </div>
      )}
    </AuthShell>
  );
}
