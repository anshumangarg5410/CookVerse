import React, { useState } from "react";

export default function AIChefAssistantModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hello Chef! Need help cooking today or customizing a recipe? Ask me anything." }
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  const quickPrompts = [
    "What can I cook with my pantry items?",
    "How do I substitute ingredients in a recipe?",
    "Give me a quick high-protein meal idea.",
  ];

  const handleSend = (textToSend) => {
    const query = textToSend || inputMsg;
    if (!query.trim()) return;

    const userMsg = { sender: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInputMsg("");
    setIsThinking(true);

    setTimeout(() => {
      const aiReply = "AI Chef Assistant live integration coming soon! You will be able to ask for real-time cooking guidance, substitution advice, and biocode recommendations.";
      setMessages((prev) => [...prev, { sender: "ai", text: aiReply }]);
      setIsThinking(false);
    }, 600);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end space-y-4">
      {/* Popover Window */}
      {isOpen && (
        <div className="glass-morphism p-6 rounded-[2.5rem] w-80 sm:w-96 border border-accent/30 shadow-2xl mb-2 animate-fadeIn flex flex-col max-h-[500px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-accent rounded-full animate-ping"></span>
              <span className="hud-text text-accent font-black tracking-widest text-xs">
                AI_CHEF_ASSISTANT
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/40 hover:text-white transition-colors"
            >
              <i className="fa-solid fa-xmark text-sm"></i>
            </button>
          </div>

          {/* Feature Coming Soon Container */}
          <div className="py-6 px-4 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center text-accent text-2xl shadow-[0_0_20px_rgba(240,100,24,0.2)]">
              <i className="fa-solid fa-wand-magic-sparkles"></i>
            </div>
            <div className="space-y-2">
              <span className="hud-text text-accent text-[10px] font-black tracking-widest bg-accent/10 px-3 py-1 rounded-full border border-accent/20">
                AI BOT ROADMAP
              </span>
              <h4 className="text-lg font-black font-unbounded text-white pt-1">
                Feature to be integrated soon
              </h4>
              <p className="text-white/50 text-xs leading-relaxed font-light">
                The live AI Chef Assistant chatbot will be integrated step-by-step for real-time culinary guidance, ingredient substitutions, and instant recipe tweaks.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-accent flex items-center justify-center text-white text-2xl sm:text-3xl shadow-2xl shadow-accent/40 border-4 border-white/10 hover:scale-110 active:scale-95 transition-transform group relative overflow-hidden cursor-pointer"
        title="AI Chef Assistant"
      >
        <div className="absolute inset-0 bg-fresh opacity-0 group-hover:opacity-20 animate-pulse"></div>
        <i className="fa-solid fa-wand-magic-sparkles"></i>
      </button>
    </div>
  );
}
