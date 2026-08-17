import React, { useState } from "react";

export default function AIChefAssistantModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hello Chef! Need help cooking today or customizing a recipe? Ask me anything." }
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  const quickPrompts = [
    "What can I cook with paneer?",
    "What does Xanthan Gum do?",
    "Improve this spinach pasta recipe.",
  ];

  const handleSend = (textToSend) => {
    const query = textToSend || inputMsg;
    if (!query.trim()) return;

    const userMsg = { sender: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInputMsg("");
    setIsThinking(true);

    setTimeout(() => {
      let aiReply = "I analyze your neural kitchen bio-data. Here is my suggestion: ";
      if (query.toLowerCase().includes("paneer")) {
        aiReply += "You can synthesize Butter Paneer or Kadai Paneer with your current spice cabinet in under 25 minutes!";
      } else if (query.toLowerCase().includes("xanthan")) {
        aiReply += "Xanthan Gum acts as a molecular stabilizer and thickening agent. Use 0.5g per 250ml for velvet sauces.";
      } else if (query.toLowerCase().includes("spinach")) {
        aiReply += "Adding toasted pine nuts, garlic confit, and lemon zest elevates the spinach pasta purity index to 99.8%.";
      } else {
        aiReply += `Great question! For "${query}", I recommend pairing fresh herbs with a quick 5-minute blanching step to lock in vibrant color and nutrient bioavailability.`;
      }
      setMessages((prev) => [...prev, { sender: "ai", text: aiReply }]);
      setIsThinking(false);
    }, 1000);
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

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-4 scroll-hide max-h-[260px]">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl text-xs sm:text-sm font-medium ${
                  m.sender === "user"
                    ? "bg-accent/20 border border-accent/30 text-white ml-6 text-right"
                    : "bg-white/5 border border-white/10 text-white/90 mr-6 text-left"
                }`}
              >
                {m.text}
              </div>
            ))}
            {isThinking && (
              <div className="bg-white/5 p-3 rounded-2xl text-xs text-accent font-mono flex items-center space-x-2 mr-6">
                <div className="w-2 h-2 bg-accent rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-accent rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-accent rounded-full animate-bounce [animation-delay:0.4s]"></div>
                <span>Analyzing biocode...</span>
              </div>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="space-y-1.5 mb-3">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] hud-text font-bold transition-all border border-white/5 hover:border-accent/30 text-white/60 hover:text-white truncate cursor-pointer"
              >
                "{prompt}"
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center space-x-2 bg-white/5 border border-white/10 rounded-xl p-1.5"
          >
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Ask AI Chef..."
              className="bg-transparent border-none outline-none text-xs text-white px-2 flex-1 hud-text"
            />
            <button
              type="submit"
              className="bg-accent text-white p-2 rounded-lg text-xs hover:scale-105 active:scale-95 transition-all"
            >
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </form>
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
