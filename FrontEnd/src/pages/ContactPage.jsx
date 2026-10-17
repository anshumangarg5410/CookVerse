import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  Clock,
  MapPin,
  Heart,
  Loader2,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import FeatureLayout from "../components/layout/FeatureLayout";
import { API_ENDPOINTS } from "../config/constants.js";
import { toast } from "sonner";

export default function ContactPage() {
  const { isDark } = useTheme();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    subject: "Feedback & Suggestions",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.warning("Please fill in your name, email, and message.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(API_ENDPOINTS.SUPPORT, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject,
          category: formData.subject,
          message: formData.message.trim(),
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to submit support request.");
      }

      setIsSuccess(true);
      toast.success("Your message has been sent successfully.");
      setFormData({
        name: user?.name || "",
        email: user?.email || "",
        subject: "Feedback & Suggestions",
        message: "",
      });
    } catch (err) {
      toast.error(err.message || "Failed to deliver message. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const faqs = [
    {
      q: "Is CookVerse truly 100% free forever?",
      a: "Yes! Universal health and wholesome food should never be gated behind paywalls. Every single AI feature—from recipe generation to pantry vision—is completely free for all users.",
    },
    {
      q: "How does the AI Ingredient Scanner recognize ingredients?",
      a: "Our scanner utilizes neural vision algorithms and OCR to inspect either raw produce, package labels, or barcode details, immediately detecting nutritional benchmarks and suggesting recipes.",
    },
    {
      q: "Can I customize allergen and dietary exclusions?",
      a: "Absolutely. Under your profile preferences and onboarding, you can set strict exclusions (gluten-free, peanut allergy, dairy-free, vegan, halal, kosher, etc.) and our AI strictly filters all suggested recipes.",
    },
    {
      q: "How do I report a bug or request a culinary feature?",
      a: "Use the contact form on this page or email us directly at anshumangarg5410@gmail.com. We read and respond to community feedback within 24 hours.",
    },
  ];

  return (
    <FeatureLayout
      title="Get in Touch with CookVerse"
      subtitle="Have questions, feature suggestions, or simply want to say hello? Our kitchen doors are always open."
      badgeText="Direct Support & Community"
      badgeColor="text-[#FF9F43] bg-[#FF9F43]/15"
    >
      <div className="space-y-12 sm:space-y-16 pb-12 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details & Info (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div
              className={`rounded-3xl p-6 sm:p-8 border ${
                isDark
                  ? "bg-[#141822]/90 border-white/10"
                  : "bg-white border-[#EADFCF] shadow-sm"
              }`}
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#FF9F43] bg-[#FF9F43]/15 mb-4">
                <Sparkles className="w-3.5 h-3.5" /> Fast Response
              </span>
              <h3 className="text-xl sm:text-2xl font-bold font-serif mb-2">
                We're Here For You
              </h3>
              <p className="text-xs sm:text-sm opacity-80 leading-relaxed mb-6">
                Whether you need help navigating your dashboard, setting dietary goals, or exploring partnership opportunities, our team is eager to assist.
              </p>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-[#FF9F43]/10 text-[#FF9F43] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold">Email Support</p>
                    <a
                      href="mailto:anshumangarg5410@gmail.com"
                      className="opacity-75 hover:opacity-100 hover:text-[#FF9F43] transition-colors"
                    >
                      anshumangarg5410@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold">Response Guarantee</p>
                    <p className="opacity-75">Within 24 business hours</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 shrink-0">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold">Culinary Spirit</p>
                    <p className="opacity-75">Crafted with care for food lovers everywhere</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Clipart Highlight */}
            <div
              className={`rounded-3xl p-6 border flex items-center gap-4 ${
                isDark
                  ? "bg-gradient-to-r from-orange-500/10 to-transparent border-orange-500/20"
                  : "bg-orange-50/60 border-orange-200"
              }`}
            >
              <img
                src="/clipart/navbar/chef_spoon.png"
                alt="CookVerse Robot Chef"
                className="w-16 h-16 object-contain select-none"
              />
              <div>
                <p className="text-xs font-bold text-[#FF9F43] uppercase tracking-wider">
                  Always Listening
                </p>
                <p className="text-sm font-semibold mt-0.5">
                  Have an ingredient idea? Tell our chef robot!
                </p>
              </div>
            </div>
          </div>

          {/* Contact Form (7 Cols) */}
          <div className="lg:col-span-7">
            <div
              className={`rounded-3xl p-6 sm:p-8 border ${
                isDark
                  ? "bg-[#141822]/90 border-white/10 shadow-xl"
                  : "bg-white border-[#EADFCF] shadow-md"
              }`}
            >
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-black/5 dark:border-white/10">
                <MessageSquare className="w-5 h-5 text-[#FF9F43]" />
                <h3 className="text-lg sm:text-xl font-bold font-serif">
                  Send A Direct Message
                </h3>
              </div>

              {isSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-3"
                >
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                  <h4 className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                    Message Sent Successfully!
                  </h4>
                  <p className="text-xs sm:text-sm opacity-80 max-w-md mx-auto">
                    Thank you for reaching out to CookVerse. Our team has received your note and will get back to you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSuccess(false)}
                    className="mt-3 px-4 py-2 rounded-full text-xs font-bold bg-[#FF9F43] text-black hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 opacity-80">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Chef John"
                        className={`w-full px-4 py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                          isDark
                            ? "bg-white/[0.05] border-white/10 focus:border-[#FF9F43]"
                            : "bg-[#F7F2E8] border-[#EADFCF] focus:border-[#FF9F43]"
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1.5 opacity-80">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="john@example.com"
                        className={`w-full px-4 py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-all ${
                          isDark
                            ? "bg-white/[0.05] border-white/10 focus:border-[#FF9F43]"
                            : "bg-[#F7F2E8] border-[#EADFCF] focus:border-[#FF9F43]"
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5 opacity-80">
                      Inquiry Category
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      className={`w-full px-4 py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-all cursor-pointer ${
                        isDark
                          ? "bg-[#141822] border-white/10 focus:border-[#FF9F43] text-white"
                          : "bg-[#F7F2E8] border-[#EADFCF] focus:border-[#FF9F43] text-stone-900"
                      }`}
                    >
                      <option value="Feedback & Suggestions">Feedback & Suggestions</option>
                      <option value="Recipe Assistance">Recipe Assistance</option>
                      <option value="Ingredient Scanner Help">Ingredient Scanner Help</option>
                      <option value="Dietary & Allergen Preferences">Dietary & Allergen Preferences</option>
                      <option value="Bug Report">Bug Report</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5 opacity-80">
                      Message
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Share your thoughts or describe what you need help with..."
                      className={`w-full px-4 py-2.5 rounded-xl text-xs sm:text-sm border outline-none transition-all resize-none ${
                        isDark
                          ? "bg-white/[0.05] border-white/10 focus:border-[#FF9F43]"
                          : "bg-[#F7F2E8] border-[#EADFCF] focus:border-[#FF9F43]"
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-xs sm:text-sm font-bold bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-black shadow-md hover:shadow-lg hover:scale-[1.01] transition-all cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Quick FAQ Section */}
        <div
          className={`rounded-3xl p-6 sm:p-10 border ${
            isDark
              ? "bg-[#141822]/90 border-white/10"
              : "bg-white border-[#EADFCF] shadow-sm"
          }`}
        >
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#FF9F43] bg-[#FF9F43]/15 mb-2">
              <HelpCircle className="w-3.5 h-3.5" /> Got Questions?
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold font-serif">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-3 max-w-3xl mx-auto">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  className={`rounded-2xl border transition-colors ${
                    isDark
                      ? "bg-white/[0.03] border-white/10 hover:border-white/20"
                      : "bg-[#FAF7F2] border-[#EADFCF] hover:border-[#D5C6B5]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-4 text-left cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-bold">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#FF9F43] transition-transform duration-200 shrink-0 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="px-4 pb-4 overflow-hidden"
                      >
                        <p className="text-xs sm:text-sm opacity-80 leading-relaxed pt-1 border-t border-black/5 dark:border-white/5">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </FeatureLayout>
  );
}
