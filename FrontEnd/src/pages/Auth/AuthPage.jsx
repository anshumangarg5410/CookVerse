import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthShell from "./components/AuthShell";
import { Divider, SocialButtons, InputField } from "./components/AuthInputs";
import { useAuth } from "../../context/AuthContext";

const DIETARY_OPTIONS = [
  { id: "vegetarian", label: "Vegetarian", icon: "fa-solid fa-leaf" },
  { id: "vegan", label: "Vegan", icon: "fa-solid fa-seedling" },
  { id: "keto", label: "Keto / Low Carb", icon: "fa-solid fa-fire" },
  {
    id: "gluten_free",
    label: "Gluten Free",
    icon: "fa-solid fa-wheat-awn-circle-exclamation",
  },
  { id: "high_protein", label: "High Protein", icon: "fa-solid fa-utensils" },
  { id: "paleo", label: "Paleo", icon: "fa-solid fa-drumstick-bite" },
];

const SKILL_LEVELS = [
  {
    id: "beginner",
    label: "Beginner",
    desc: "Learning basic knife skills & simple recipes",
    icon: "fa-solid fa-spoon",
  },
  {
    id: "home_cook",
    label: "Home Cook",
    desc: "Comfortable in the kitchen with everyday meals",
    icon: "fa-solid fa-utensils",
  },
  {
    id: "advanced",
    label: "Advanced Chef",
    desc: "Love complex flavors, techniques & plating",
    icon: "fa-solid fa-medal",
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
  const { loginUser, registerUser, user: authUser, isAuthenticated } = useAuth();

  const modeFromQuery = searchParams.get("mode");
  const [authMode, setAuthMode] = useState(modeFromQuery || initialMode);
  const [step, setStep] = useState(isAuthenticated ? 3 : 1);

  useEffect(() => {
    if (isAuthenticated) {
      setStep(3);
    }
  }, [isAuthenticated]);


  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  const [selectedDiets, setSelectedDiets] = useState(["vegetarian"]);
  const [skillLevel, setSkillLevel] = useState("home_cook");
  const [selectedGoals, setSelectedGoals] = useState([
    "Cook faster weeknight meals",
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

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

  const nextStep = (targetStep) => {
    setStep(targetStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStep1Submit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (authMode === "login") {
      if (!email.trim() || !password.trim()) {
        setFormError("Please provide your email/username and password.");
        return;
      }
      setIsSubmitting(true);
      const res = await loginUser({ email: email.trim(), password: password.trim() });
      setIsSubmitting(false);

      if (res.success) {
        nextStep(3);
      } else {
        setFormError(res.error || "Login failed. Invalid credentials.");
      }
    } else {
      // SignUp Step 1 Validation
      if (!fullName.trim() || !email.trim() || !password.trim()) {
        setFormError("Full name, email, and password are required.");
        return;
      }
      if (!agreedToTerms) {
        setFormError("You must agree to the Terms & Privacy Policy.");
        return;
      }
      nextStep(2);
    }
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    setFormError("");
    setIsSubmitting(true);

    const generatedUsername =
      username.trim() ||
      (email.split("@")[0]?.toLowerCase().replace(/[^a-z0-9]/g, "") +
        Math.floor(100 + Math.random() * 900));

    const mappedSkillLevel =
      skillLevel === "home_cook" ? "intermediate" : skillLevel;

    const res = await registerUser({
      fullName: fullName.trim(),
      username: generatedUsername,
      email: email.trim(),
      password: password.trim(),
      dietaryPreferences: selectedDiets,
      skillLevel: mappedSkillLevel,
    });

    if (res.success) {
      // Auto login newly registered user
      await loginUser({ email: email.trim(), password: password.trim() });
      setIsSubmitting(false);
      nextStep(3);
    } else {
      setIsSubmitting(false);
      setFormError(res.error || "Registration failed. Please check your details.");
    }
  };

  const progressPercentage =
    step === 1 ? "33.33%" : step === 2 ? "66.66%" : "100%";

  return (
    <AuthShell>
      {/* Progress Steps Header */}
      <div className="mb-4 sm:mb-6">
        <div className="flex justify-between text-[11px] font-mono uppercase tracking-[0.15em] mb-2 font-bold">
          <span
            id="step-label-1"
            className={step >= 1 ? "text-accent font-extrabold" : "text-white/50"}
          >
            1. {authMode === "login" ? "Sign In" : "Account"}
          </span>
          <span
            id="step-label-2"
            className={step >= 2 ? "text-accent font-extrabold" : "text-white/50"}
          >
            2. Kitchen Profile
          </span>
          <span
            id="step-label-3"
            className={step === 3 ? "text-accent font-extrabold" : "text-white/50"}
          >
            3. Ready!
          </span>
        </div>
        <div className="progress-bar">
          <div
            id="progress-fill"
            className="progress-fill"
            style={{ width: progressPercentage }}
          ></div>
        </div>
      </div>

      {/* Error Alert Banner */}
      {formError && (
        <div className="mb-4 p-3 bg-red-500/15 border border-red-500/40 rounded-xl text-red-300 text-xs font-semibold text-left flex items-center justify-between animate-fadeIn">
          <div className="flex items-center space-x-2">
            <i className="fa-solid fa-circle-exclamation text-red-400"></i>
            <span>{formError}</span>
          </div>
          <i
            className="fa-solid fa-xmark cursor-pointer hover:text-white ml-2"
            onClick={() => setFormError("")}
          ></i>
        </div>
      )}

      {/* Step 1: Account Creation / Sign In */}
      {step === 1 && (
        <div id="step-1" className="space-y-4 sm:space-y-5 animate-fadeIn">
          {/* Mode Toggle & Badge Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2 items-center">
            <div className="flex bg-bg-elevated p-1 rounded-full border border-white/15 w-full shadow-inner">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setFormError("");
                }}
                className={`flex-1 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  authMode === "signup"
                    ? "bg-accent text-white shadow-md"
                    : "text-white hover:text-accent"
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setFormError("");
                }}
                className={`flex-1 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  authMode === "login"
                    ? "bg-accent text-white shadow-md"
                    : "text-white hover:text-accent"
                }`}
              >
                Sign In
              </button>
            </div>

            <div className="flex items-center justify-center space-x-2 text-accent bg-accent/10 border border-accent/30 px-5 py-2.5 rounded-full shadow-sm w-full">
              <i
                className={`fa-solid ${authMode === "signup" ? "fa-star" : "fa-sparkles"} text-xs`}
              ></i>
              <span className="text-xs font-extrabold uppercase tracking-wider">
                {authMode === "signup"
                  ? "★ Join 50,000+ Food Lovers"
                  : "✦ Welcome Back, Chef!"}
              </span>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleStep1Submit}>
            <div className="space-y-1 text-left">
              <h2 className="font-ogg text-2xl sm:text-3xl font-bold leading-tight text-white">
                {authMode === "signup"
                  ? "Create your account"
                  : "Sign in to CookVerse"}
              </h2>
              <p className="text-neutral-300 font-medium text-xs sm:text-sm">
                {authMode === "signup"
                  ? "Start your personalized AI cooking journey."
                  : "Pick up right where you left off in the kitchen."}
              </p>
            </div>

            {/* Input Grid */}
            <div
              className={`grid grid-cols-1 ${
                authMode === "signup" ? "sm:grid-cols-3" : "sm:grid-cols-2"
              } gap-3`}
            >
              {authMode === "signup" && (
                <InputField
                  iconClass="fa-regular fa-user"
                  type="text"
                  placeholder="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              )}

              <InputField
                iconClass="fa-regular fa-envelope"
                type="text"
                placeholder={
                  authMode === "signup" ? "Email address" : "Email or Username"
                }
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <InputField
                iconClass="fa-solid fa-lock"
                type={showPassword ? "text" : "password"}
                placeholder={
                  authMode === "signup" ? "Create password" : "Password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                rightSlot={
                  <i
                    className={`fa-regular ${showPassword ? "fa-eye-slash" : "fa-eye"} cursor-pointer text-neutral-300 hover:text-accent transition-colors`}
                    onClick={() => setShowPassword(!showPassword)}
                  ></i>
                }
              />
            </div>

            {/* Checkbox & Action Row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              {authMode === "signup" ? (
                <div className="flex items-center space-x-2 text-left">
                  <div
                    onClick={() => setAgreedToTerms(!agreedToTerms)}
                    className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-all shrink-0 ${
                      agreedToTerms
                        ? "bg-accent border-accent text-white shadow-sm"
                        : "bg-white/10 border-white/40 hover:border-accent"
                    }`}
                  >
                    {agreedToTerms && <i className="fa-solid fa-check text-[10px]"></i>}
                  </div>
                  <label
                    onClick={() => setAgreedToTerms(!agreedToTerms)}
                    className="text-xs text-neutral-200 font-medium select-none cursor-pointer"
                  >
                    I agree to{" "}
                    <a href="#" className="text-accent font-bold underline">
                      Terms
                    </a>{" "}
                    &{" "}
                    <a href="#" className="text-accent font-bold underline">
                      Privacy
                    </a>
                  </label>
                </div>
              ) : (
                <div className="flex items-center justify-between w-full sm:w-auto space-x-6 text-xs text-neutral-200 font-medium">
                  <label
                    onClick={() => setRememberMe(!rememberMe)}
                    className="flex items-center space-x-2 cursor-pointer select-none"
                  >
                    <div
                      className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-all shrink-0 ${
                        rememberMe
                          ? "bg-accent border-accent text-white shadow-sm"
                          : "bg-white/10 border-white/40 hover:border-accent"
                      }`}
                    >
                      {rememberMe && <i className="fa-solid fa-check text-[10px]"></i>}
                    </div>
                    <span>Remember me</span>
                  </label>
                  <a
                    href="#"
                    className="text-accent hover:underline font-bold text-xs"
                  >
                    Forgot password?
                  </a>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-8 bg-accent text-white py-3 rounded-xl font-bold text-xs sm:text-sm hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center space-x-2 shadow-[0_10px_30px_rgba(255,107,53,0.35)] cursor-pointer shrink-0"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : authMode === "signup" ? (
                  <>
                    <span>Next: Customize Details</span>
                    <i className="fa-solid fa-arrow-right text-xs"></i>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <i className="fa-solid fa-arrow-right text-xs"></i>
                  </>
                )}
              </button>
            </div>
          </form>

          <Divider />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="w-full sm:w-auto flex-1">
              <SocialButtons />
            </div>

            <div className="px-5 py-3 rounded-full border border-white/15 bg-white/5 hover:border-accent/40 transition-all text-xs text-neutral-300 font-semibold shrink-0 flex items-center justify-center shadow-sm">
              {authMode === "signup" ? (
                <>
                  <span>Already registered?&nbsp;</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login");
                      setFormError("");
                    }}
                    className="text-accent font-extrabold cursor-pointer hover:underline"
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  <span>Need an account?&nbsp;</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("signup");
                      setFormError("");
                    }}
                    className="text-accent font-extrabold cursor-pointer hover:underline"
                  >
                    Sign up free
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Kitchen Preferences */}
      {step === 2 && (
        <div id="step-2" className="space-y-4 sm:space-y-5 animate-fadeIn">
          <button
            type="button"
            onClick={() => nextStep(1)}
            className="text-xs font-semibold text-neutral-200 hover:text-accent flex items-center space-x-2 transition-colors cursor-pointer"
          >
            <i className="fa-solid fa-arrow-left text-accent"></i>
            <span>Back to account info</span>
          </button>

          <div className="space-y-1 text-left">
            <h2 className="font-ogg text-2xl sm:text-3xl font-bold leading-tight text-white">
              Tell us about your kitchen preferences
            </h2>
            <p className="text-neutral-300 font-medium text-xs sm:text-sm">
              CookVerse will tailor recipes, nutrition, and meal plans
              specifically for you.
            </p>
          </div>

          <form onSubmit={handleStep2Submit} className="space-y-4">
            {/* Dietary Preferences */}
            <div className="space-y-2">
              <h3 className="text-[10px] font-mono text-accent uppercase tracking-widest font-extrabold text-left">
                Dietary Preferences (Select all that apply)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {DIETARY_OPTIONS.map((diet) => {
                  const isSelected = selectedDiets.includes(diet.id);
                  return (
                    <div
                      key={diet.id}
                      onClick={() => handleToggleDiet(diet.id)}
                      className={`selection-card p-2.5 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? "border-2 border-accent bg-accent/15 text-accent font-bold shadow-md"
                          : "border border-white/10 bg-white/5 text-white font-semibold hover:border-accent/40"
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <i className={`${diet.icon} text-accent text-xs`}></i>
                        <span className="text-xs font-bold">
                          {diet.label}
                        </span>
                      </div>
                      {isSelected && (
                        <i className="fa-solid fa-check text-[10px] text-accent font-bold"></i>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Culinary Experience */}
            <div className="space-y-2">
              <h3 className="text-[10px] font-mono text-accent uppercase tracking-widest font-extrabold text-left">
                Culinary Experience
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {SKILL_LEVELS.map((lvl) => {
                  const isSelected = skillLevel === lvl.id;
                  return (
                    <div
                      key={lvl.id}
                      onClick={() => setSkillLevel(lvl.id)}
                      className={`selection-card p-3 rounded-xl flex items-center justify-between group transition-all cursor-pointer ${
                        isSelected
                          ? "border-2 border-accent bg-accent/15 shadow-md"
                          : "border border-white/10 bg-white/5 hover:border-accent/40"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="p-2 rounded-lg bg-accent/20 text-accent">
                          <i className={`${lvl.icon} text-sm`}></i>
                        </div>
                        <div className="text-left">
                          <div className="text-xs font-bold text-white">
                            {lvl.label}
                          </div>
                          <div className="text-[10px] text-neutral-400 font-medium line-clamp-1">
                            {lvl.desc}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <i className="fa-solid fa-check text-xs text-accent font-bold"></i>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cooking Goals */}
            <div className="space-y-2">
              <h3 className="text-[10px] font-mono text-accent uppercase tracking-widest font-extrabold text-left">
                Primary Cooking Goals
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {GOALS_LIST.map((goal) => {
                  const isSelected = selectedGoals.includes(goal);
                  return (
                    <div
                      key={goal}
                      onClick={() => handleToggleGoal(goal)}
                      className={`selection-card p-2.5 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? "border-2 border-accent bg-accent/15 text-accent font-bold shadow-md"
                          : "border border-white/10 bg-white/5 text-white font-semibold hover:border-accent/40"
                      }`}
                    >
                      <span className="text-xs font-bold truncate">{goal}</span>
                      {isSelected && (
                        <i className="fa-solid fa-circle-check text-xs text-accent"></i>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-accent text-white py-3 rounded-xl font-bold text-xs sm:text-sm hover:scale-[1.01] active:scale-95 transition-all shadow-[0_10px_30px_rgba(255,107,53,0.35)] flex items-center justify-center space-x-2 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Complete Setup & Get Started</span>
                  <i className="fa-solid fa-sparkles text-xs"></i>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Step 3: Success / Authenticated */}
      {step === 3 && (
        <div id="step-3" className="text-center space-y-8 animate-fadeIn py-4">
          <div className="w-24 h-24 bg-green/10 border-2 border-green/40 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(76,175,80,0.25)]">
            <i className="fa-solid fa-check text-4xl text-green"></i>
          </div>

          <div className="space-y-3">
            <h2 className="font-ogg text-4xl sm:text-5xl font-bold text-white">
              You're Ready.
            </h2>
            <p className="text-neutral-200 max-w-sm mx-auto text-sm sm:text-base font-medium leading-relaxed">
              Welcome to CookVerse! Your kitchen profile is active.
            </p>
          </div>

          {/* Profile Summary Card */}
          <div className="bg-bg-elevated border border-line/80 rounded-2xl p-6 text-left max-w-md mx-auto space-y-4 text-xs sm:text-sm font-medium shadow-xl">
            <div className="flex items-center justify-between border-b border-line/60 pb-3">
              <span className="text-neutral-300 font-mono uppercase text-xs font-bold tracking-wider">
                CHEF NAME:
              </span>
              <span className="font-extrabold text-white">
                {authUser?.fullName || fullName || "Chef"}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-line/60 pb-3">
              <span className="text-neutral-300 font-mono uppercase text-xs font-bold tracking-wider">
                EMAIL:
              </span>
              <span className="font-extrabold text-white truncate max-w-[200px]">
                {authUser?.email || email}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-line/60 pb-3">
              <span className="text-neutral-300 font-mono uppercase text-xs font-bold tracking-wider">
                USERNAME:
              </span>
              <span className="font-extrabold text-accent">
                @{authUser?.username || username || "chef"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-300 font-mono uppercase text-xs font-bold tracking-wider">
                EXPERIENCE:
              </span>
              <span className="font-extrabold text-accent capitalize">
                {(authUser?.skillLevel || skillLevel).replace("_", " ")}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="inline-flex items-center justify-center space-x-3 bg-accent text-white px-10 py-4 rounded-2xl font-bold shadow-[0_10px_30px_rgba(255,107,53,0.35)] hover:scale-105 transition-all cursor-pointer"
          >
            <span>Enter Kitchen Dashboard</span>
            <i className="fa-solid fa-bolt-lightning"></i>
          </button>
        </div>
      )}
    </AuthShell>
  );
}
