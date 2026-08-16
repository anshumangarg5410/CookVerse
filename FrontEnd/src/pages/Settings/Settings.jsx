import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { changePassword } from "../../services/auth.service";
import {
  User,
  ShieldCheck,
  KeyRound,
  Trash2,
  LogOut,
  Save,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ChefHat,
  Leaf,
  Utensils,
  Lock,
  Mail,
  AtSign,
  Sparkles,
} from "lucide-react";

const DIETARY_OPTIONS = [
  { id: "vegetarian", label: "Vegetarian", icon: "fa-solid fa-leaf", desc: "Plant-based with dairy & eggs" },
  { id: "vegan", label: "Vegan", icon: "fa-solid fa-seedling", desc: "100% plant-based food" },
  { id: "keto", label: "Keto / Low Carb", icon: "fa-solid fa-fire", desc: "High fat, low carb focus" },
  { id: "gluten_free", label: "Gluten Free", icon: "fa-solid fa-wheat-awn-circle-exclamation", desc: "No wheat or gluten grains" },
  { id: "high_protein", label: "High Protein", icon: "fa-solid fa-utensils", desc: "Muscles & macros focused" },
  { id: "paleo", label: "Paleo", icon: "fa-solid fa-drumstick-bite", desc: "Whole foods focus" },
];

const SKILL_LEVELS = [
  { id: "beginner", label: "Beginner", desc: "Basic knife skills & simple recipes" },
  { id: "intermediate", label: "Intermediate", desc: "Everyday cooking & multi-step meals" },
  { id: "advanced", label: "Advanced", desc: "Complex techniques & gourmet plating" },
];

export default function Settings() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading, updateUserProfile, logoutUser, deleteUser } = useAuth();

  const [activeTab, setActiveTab] = useState("profile");

  // Profile Form State
  const [fullName, setFullName] = useState("");
  const [dietaryPreferences, setDietaryPreferences] = useState([]);
  const [skillLevel, setSkillLevel] = useState("beginner");
  const [profileMessage, setProfileMessage] = useState({ type: "", text: "" });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password Form State
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState({ type: "", text: "" });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Danger Zone State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/auth?mode=login");
    }
  }, [loading, isAuthenticated, navigate]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setDietaryPreferences(user.dietaryPreferences || []);
      setSkillLevel(user.skillLevel || "beginner");
    }
  }, [user]);

  const handleToggleDiet = (id) => {
    setDietaryPreferences((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMessage({ type: "", text: "" });
    setIsUpdatingProfile(true);

    const res = await updateUserProfile({
      fullName: fullName.trim(),
      dietaryPreferences,
      skillLevel,
    });

    setIsUpdatingProfile(false);

    if (res.success) {
      setProfileMessage({ type: "success", text: "Settings saved successfully." });
    } else {
      setProfileMessage({ type: "error", text: res.error || "Failed to save settings." });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: "", text: "" });

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({ type: "error", text: "All fields are required." });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: "error", text: "Passwords do not match." });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage({ type: "error", text: "Password must be at least 6 characters." });
      return;
    }

    setIsChangingPassword(true);

    try {
      await changePassword({ oldPassword, newPassword });
      setIsChangingPassword(false);
      setPasswordMessage({
        type: "success",
        text: "Password updated successfully.",
      });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setIsChangingPassword(false);
      const msg = err.response?.data?.message || err.message || "Failed to update password.";
      setPasswordMessage({ type: "error", text: msg });
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate("/logout");
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmationText.toLowerCase() !== "delete") return;
    setIsDeleting(true);
    const res = await deleteUser();
    setIsDeleting(false);
    if (res.success) {
      navigate("/");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0908] text-white flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const userInitial = user?.fullName ? user.fullName[0].toUpperCase() : "C";

  return (
    <div className="min-h-screen bg-[#0A0908] text-neutral-100 font-sans flex flex-col relative selection:bg-accent selection:text-white">
      {/* Background Matrix Grid Overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-40 z-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
            radial-gradient(rgba(240, 100, 24, 0.15) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px, 50px 50px, 25px 25px",
        }}
      />

      {/* Minimal Ambient Glows */}
      <div className="liquid-blob w-[500px] h-[500px] bg-accent/10 -top-20 -left-20 opacity-20 pointer-events-none"></div>
      <div className="liquid-blob w-[450px] h-[450px] bg-cyan-500/10 -bottom-20 -right-20 opacity-15 pointer-events-none"></div>



      {/* Main Expansive Matrix Plane Container (Wide) */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 pt-32 md:pt-36 pb-28 text-left relative z-10">
        {/* Header Matrix Plane Banner */}
        <div className="glass-morphism bg-[#121110]/80 border border-white/10 rounded-2xl p-6 sm:p-8 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center space-x-5">
            <div className="w-16 h-16 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center text-xl font-bold text-accent font-ogg shadow-inner">
              {userInitial}
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="hud-text text-accent font-bold">CHEF MATRIX PROTOCOL</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-ogg">
                {user?.fullName || "Account Settings"}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-400 mt-0.5 font-mono">
                @{user?.username || "user"} &bull; {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleLogout}
              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-neutral-200 border border-white/15 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer shadow-sm"
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Expansive 2-Column Matrix Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Navigation Bar (Left Matrix Sidebar) */}
          <div className="lg:col-span-3 glass-morphism bg-[#121110]/80 border border-white/10 rounded-2xl p-2.5 space-y-1.5 shadow-xl backdrop-blur-xl">
            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl font-medium text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "profile"
                  ? "bg-accent/20 border border-accent/40 text-accent font-bold shadow-md"
                  : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
              }`}
            >
              <div className="flex items-center space-x-3">
                <User size={16} />
                <span>General Profile</span>
              </div>
              <ChevronRight size={15} className={activeTab === "profile" ? "opacity-100" : "opacity-30"} />
            </button>

            <button
              onClick={() => setActiveTab("culinary")}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl font-medium text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "culinary"
                  ? "bg-accent/20 border border-accent/40 text-accent font-bold shadow-md"
                  : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Utensils size={16} />
                <span>Culinary Preferences</span>
              </div>
              <ChevronRight size={15} className={activeTab === "culinary" ? "opacity-100" : "opacity-30"} />
            </button>

            <button
              onClick={() => setActiveTab("security")}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl font-medium text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "security"
                  ? "bg-accent/20 border border-accent/40 text-accent font-bold shadow-md"
                  : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
              }`}
            >
              <div className="flex items-center space-x-3">
                <KeyRound size={16} />
                <span>Security & Password</span>
              </div>
              <ChevronRight size={15} className={activeTab === "security" ? "opacity-100" : "opacity-30"} />
            </button>

            <button
              onClick={() => setActiveTab("danger")}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl font-medium text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "danger"
                  ? "bg-red-950/40 border border-red-500/40 text-red-400 font-bold shadow-md"
                  : "text-red-400/80 hover:bg-red-950/20"
              }`}
            >
              <div className="flex items-center space-x-3">
                <ShieldCheck size={16} />
                <span>Account Actions</span>
              </div>
              <ChevronRight size={15} className={activeTab === "danger" ? "opacity-100" : "opacity-30"} />
            </button>
          </div>

          {/* Main Content Area (Wide Matrix Panel) */}
          <div className="lg:col-span-9 glass-morphism bg-[#121110]/80 border border-white/10 rounded-2xl p-8 sm:p-10 space-y-8 shadow-2xl backdrop-blur-xl">
            {/* TAB 1: GENERAL PROFILE */}
            {activeTab === "profile" && (
              <form onSubmit={handleSaveProfile} className="space-y-8 animate-fadeIn">
                <div className="border-b border-white/10 pb-5">
                  <h2 className="text-xl font-bold text-white font-ogg">General Profile</h2>
                  <p className="text-xs text-neutral-400 mt-1">Manage your identity and display information.</p>
                </div>

                {profileMessage.text && (
                  <div
                    className={`p-4 rounded-xl text-xs font-semibold flex items-center space-x-2 ${
                      profileMessage.type === "success"
                        ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300"
                        : "bg-red-500/15 border border-red-500/40 text-red-300"
                    }`}
                  >
                    {profileMessage.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    <span>{profileMessage.text}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono font-bold text-accent uppercase tracking-wider flex items-center gap-2">
                      <Mail size={13} /> Email Address (Readonly)
                    </label>
                    <input
                      type="text"
                      disabled
                      value={user?.email || ""}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-xs font-semibold text-neutral-400 cursor-not-allowed font-mono"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-mono font-bold text-accent uppercase tracking-wider flex items-center gap-2">
                      <AtSign size={13} /> Username (Readonly)
                    </label>
                    <input
                      type="text"
                      disabled
                      value={`@${user?.username || ""}`}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-xs font-semibold text-neutral-400 cursor-not-allowed font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold text-accent uppercase tracking-wider flex items-center gap-2">
                    <User size={13} /> Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/15 focus:border-accent rounded-xl p-3.5 text-sm font-bold text-white outline-none transition-colors"
                  />
                </div>

                <div className="pt-4 border-t border-white/10 flex justify-end">
                  <button
                    type="submit"
                    disabled={isUpdatingProfile}
                    className="bg-accent hover:bg-accent/90 text-white font-bold px-7 py-3 rounded-xl text-xs sm:text-sm flex items-center space-x-2 transition-all shadow-lg shadow-accent/20 cursor-pointer disabled:opacity-50"
                  >
                    {isUpdatingProfile ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <Save size={16} />
                        <span>Save Profile</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: CULINARY PREFERENCES */}
            {activeTab === "culinary" && (
              <form onSubmit={handleSaveProfile} className="space-y-8 animate-fadeIn">
                <div className="border-b border-white/10 pb-5">
                  <h2 className="text-xl font-bold text-white font-ogg">Culinary Preferences</h2>
                  <p className="text-xs text-neutral-400 mt-1">Configure your dietary restrictions and experience level.</p>
                </div>

                {profileMessage.text && (
                  <div
                    className={`p-4 rounded-xl text-xs font-semibold flex items-center space-x-2 ${
                      profileMessage.type === "success"
                        ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300"
                        : "bg-red-500/15 border border-red-500/40 text-red-300"
                    }`}
                  >
                    {profileMessage.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    <span>{profileMessage.text}</span>
                  </div>
                )}

                {/* Dietary Options Grid */}
                <div className="space-y-3">
                  <label className="text-[10px] font-mono font-bold text-accent uppercase tracking-wider flex items-center gap-2">
                    <Leaf size={13} /> Dietary Restrictions
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {DIETARY_OPTIONS.map((diet) => {
                      const isSelected = dietaryPreferences.includes(diet.id);
                      return (
                        <div
                          key={diet.id}
                          onClick={() => handleToggleDiet(diet.id)}
                          className={`p-4 rounded-xl border flex items-start justify-between cursor-pointer transition-all ${
                            isSelected
                              ? "bg-accent/15 border-accent text-accent font-bold shadow-md"
                              : "bg-white/5 border-white/10 text-neutral-300 hover:border-accent/40"
                          }`}
                        >
                          <div>
                            <div className="text-xs font-bold text-white">{diet.label}</div>
                            <div className="text-[11px] text-neutral-400 mt-1">{diet.desc}</div>
                          </div>
                          {isSelected && <CheckCircle2 size={16} className="text-accent shrink-0 ml-2 mt-0.5" />}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Skill Level Cards */}
                <div className="space-y-3">
                  <label className="text-[10px] font-mono font-bold text-accent uppercase tracking-wider flex items-center gap-2">
                    <ChefHat size={13} /> Culinary Skill Level
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {SKILL_LEVELS.map((lvl) => {
                      const isSelected = skillLevel === lvl.id;
                      return (
                        <div
                          key={lvl.id}
                          onClick={() => setSkillLevel(lvl.id)}
                          className={`p-4 rounded-xl border cursor-pointer transition-all text-left ${
                            isSelected
                              ? "bg-accent/15 border-accent text-white font-bold shadow-md"
                              : "bg-white/5 border-white/10 text-neutral-400 hover:border-accent/40"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="text-xs font-bold text-white">{lvl.label}</div>
                            {isSelected && <CheckCircle2 size={15} className="text-accent" />}
                          </div>
                          <div className="text-[11px] text-neutral-400 leading-relaxed">{lvl.desc}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex justify-end">
                  <button
                    type="submit"
                    disabled={isUpdatingProfile}
                    className="bg-accent hover:bg-accent/90 text-white font-bold px-7 py-3 rounded-xl text-xs sm:text-sm flex items-center space-x-2 transition-all shadow-lg shadow-accent/20 cursor-pointer disabled:opacity-50"
                  >
                    {isUpdatingProfile ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <Save size={16} />
                        <span>Save Preferences</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: SECURITY & PASSWORD */}
            {activeTab === "security" && (
              <form onSubmit={handleChangePassword} className="space-y-8 animate-fadeIn">
                <div className="border-b border-white/10 pb-5">
                  <h2 className="text-xl font-bold text-white font-ogg">Security Credentials</h2>
                  <p className="text-xs text-neutral-400 mt-1">Update your password credentials.</p>
                </div>

                {passwordMessage.text && (
                  <div
                    className={`p-4 rounded-xl text-xs font-semibold flex items-center space-x-2 ${
                      passwordMessage.type === "success"
                        ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300"
                        : "bg-red-500/15 border border-red-500/40 text-red-300"
                    }`}
                  >
                    {passwordMessage.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    <span>{passwordMessage.text}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold text-accent uppercase tracking-wider flex items-center gap-2">
                    <Lock size={13} /> Current Password
                  </label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/15 focus:border-accent rounded-xl p-3.5 text-sm font-bold text-white outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono font-bold text-accent uppercase tracking-wider flex items-center gap-2">
                      <KeyRound size={13} /> New Password
                    </label>
                    <input
                      type="password"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="w-full bg-white/5 border border-white/15 focus:border-accent rounded-xl p-3.5 text-sm font-bold text-white outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-mono font-bold text-accent uppercase tracking-wider flex items-center gap-2">
                      <KeyRound size={13} /> Confirm New Password
                    </label>
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="w-full bg-white/5 border border-white/15 focus:border-accent rounded-xl p-3.5 text-sm font-bold text-white outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex justify-end">
                  <button
                    type="submit"
                    disabled={isChangingPassword}
                    className="bg-accent hover:bg-accent/90 text-white font-bold px-7 py-3 rounded-xl text-xs sm:text-sm flex items-center space-x-2 transition-all shadow-lg shadow-accent/20 cursor-pointer disabled:opacity-50"
                  >
                    {isChangingPassword ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <KeyRound size={16} />
                        <span>Update Password</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 4: ACCOUNT ACTIONS */}
            {activeTab === "danger" && (
              <div className="space-y-8 animate-fadeIn">
                <div className="border-b border-white/10 pb-5">
                  <h2 className="text-xl font-bold text-white font-ogg">Account Actions</h2>
                  <p className="text-xs text-neutral-400 mt-1">Manage active sessions and account lifecycle.</p>
                </div>

                {/* Sign Out Card */}
                <div className="p-6 bg-white/5 border border-white/10 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-white">Sign Out</h3>
                    <p className="text-xs text-neutral-400 mt-1">End active session on this browser.</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-5 py-2.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all cursor-pointer"
                  >
                    <LogOut size={15} />
                    <span>Sign Out</span>
                  </button>
                </div>

                {/* Account Deletion */}
                <div className="p-6 bg-red-950/20 border border-red-500/30 rounded-xl space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-red-400 flex items-center space-x-2">
                      <Trash2 size={16} />
                      <span>Delete Account</span>
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Permanently remove account and data from database. This action cannot be undone.
                    </p>
                  </div>

                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center space-x-2 transition-all cursor-pointer shadow-lg shadow-red-950/40"
                  >
                    <Trash2 size={15} />
                    <span>Delete Account</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-[#121110] border border-red-500/40 rounded-2xl p-8 max-w-md w-full text-left space-y-6 shadow-2xl">
            <div>
              <h2 className="text-xl font-bold text-white font-ogg">Delete Account</h2>
              <p className="text-xs text-neutral-400 mt-2">
                Type <span className="font-mono text-red-400 font-bold">delete</span> below to confirm.
              </p>
            </div>

            <input
              type="text"
              placeholder='Type "delete" to confirm'
              value={deleteConfirmationText}
              onChange={(e) => setDeleteConfirmationText(e.target.value)}
              className="w-full bg-white/5 border border-white/20 focus:border-red-500 rounded-xl p-3.5 text-xs font-mono font-bold text-white outline-none"
            />

            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmationText("");
                }}
                className="flex-1 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold text-neutral-300 cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmationText.toLowerCase() !== "delete" || isDeleting}
                onClick={handleDeleteAccount}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-40 rounded-xl text-xs font-bold text-white cursor-pointer transition-colors flex items-center justify-center"
              >
                {isDeleting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  "Confirm Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}
