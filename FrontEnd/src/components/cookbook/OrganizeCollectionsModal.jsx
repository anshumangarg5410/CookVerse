import React, { useState } from "react";
import {
  X,
  FolderPlus,
  Folder,
  Plus,
  Trash2,
  Check,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { addCollection, removeCollection } from "../../services/syncService";

export default function OrganizeCollectionsModal({
  isOpen,
  onClose,
  collections = [],
  recipes = [],
  onCollectionsUpdated,
  onSelectCollectionFilter,
}) {
  const { isDark } = useTheme();
  const [newCollectionName, setNewCollectionName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleCreate = async (e) => {
    e.preventDefault();
    const clean = newCollectionName.trim();
    if (!clean) return;

    if (collections.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      toast.info(`Collection "${clean}" already exists.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await addCollection(clean);
      if (res.success && res.collections) {
        toast.success(`Created collection "${clean}"`);
        onCollectionsUpdated(res.collections);
        setNewCollectionName("");
      } else {
        toast.error(res.message || "Failed to create collection");
      }
    } catch {
      toast.error("Network error creating collection");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (name) => {
    try {
      const res = await removeCollection(name);
      if (res.success && res.collections) {
        toast.info(`Removed collection "${name}"`);
        onCollectionsUpdated(res.collections);
      }
    } catch {
      toast.error("Failed to delete collection");
    }
  };

  // Recipe count per collection
  const getCount = (name) => {
    return recipes.filter(
      (r) => (r.collection || "").toLowerCase() === name.toLowerCase()
    ).length;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div
        className={`w-full max-w-md rounded-3xl p-6 border shadow-2xl transition-all ${
          isDark
            ? "bg-[#1A140F] border-white/15 text-[#FFF8EF]"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200/60 dark:border-white/10 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E]">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Organize Collections</h2>
              <p className="text-xs text-stone-400">
                Group your recipes into folders
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Add new collection input */}
        <form onSubmit={handleCreate} className="flex items-center gap-2 mb-5">
          <input
            type="text"
            value={newCollectionName}
            onChange={(e) => setNewCollectionName(e.target.value)}
            placeholder="New folder (e.g. Weekend Specials)..."
            className={`flex-1 px-3.5 py-2.5 rounded-2xl border text-xs sm:text-sm outline-none ${
              isDark
                ? "bg-[#100D08] border-white/10 text-[#FFF8EF] focus:border-[#FF922E]/60"
                : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#FF922E]/60 focus:bg-white"
            }`}
          />
          <button
            type="submit"
            disabled={isSubmitting || !newCollectionName.trim()}
            className="px-4 py-2.5 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all shadow-xs disabled:opacity-50 flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create</span>
          </button>
        </form>

        {/* Existing collections list */}
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {collections.map((col) => {
            const count = getCount(col);
            return (
              <div
                key={col}
                className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                  isDark
                    ? "bg-[#140F0A] border-white/10 hover:border-white/20"
                    : "bg-stone-50 border-stone-200 hover:border-orange-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectCollectionFilter(col);
                    onClose();
                  }}
                  className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                >
                  <Folder className="w-4 h-4 text-[#FF922E] shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold truncate">
                    {col}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-stone-400">
                    {count} {count === 1 ? "recipe" : "recipes"}
                  </span>
                </button>

                {/* Don't allow deleting base default collections, only custom ones or confirmation */}
                {!["Breakfast", "Lunch", "Dinner"].includes(col) && (
                  <button
                    type="button"
                    onClick={() => handleDelete(col)}
                    className="p-1.5 rounded-xl text-stone-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors ml-2"
                    title={`Delete folder ${col}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-4 mt-4 border-t border-stone-200/60 dark:border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-[#FF922E] text-white font-bold text-xs sm:text-sm cursor-pointer shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
