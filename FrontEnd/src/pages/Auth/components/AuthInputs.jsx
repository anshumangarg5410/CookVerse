import React from "react";

/**
 * Section divider component with "or continue with" text.
 */
export function Divider() {
  return (
    <div className="flex items-center gap-3 my-6">
      <span className="h-px flex-1 bg-white/10" />
      <span className="text-xs text-neutral-500">or continue with</span>
      <span className="h-px flex-1 bg-white/10" />
    </div>
  );
}

/**
 * Third-party social authentication buttons (Google, Apple).
 */
export function SocialButtons() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button className="flex items-center justify-center gap-2 border border-white/15 rounded-xl py-2.5 text-sm font-medium hover:bg-white/5 transition">
        <svg width="16" height="16" viewBox="0 0 48 48">
          <path
            fill="#FFC107"
            d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35 24 35c-6.1 0-11-4.9-11-11s4.9-11 11-11c2.8 0 5.3 1 7.3 2.7l5.7-5.7C33.5 6.5 29 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.4-.3-3.5z"
          />
          <path
            fill="#FF3D00"
            d="m6.3 14.7 6.6 4.8C14.6 15.9 18.9 13 24 13c2.8 0 5.3 1 7.3 2.7l5.7-5.7C33.5 6.5 29 4.5 24 4.5c-7.8 0-14.5 4.5-17.7 10.2z"
          />
          <path
            fill="#4CAF50"
            d="M24 43.5c5 0 9.4-1.9 12.8-5l-5.9-5c-2 1.4-4.5 2.2-6.9 2.2-5.3 0-9.7-3.6-11.3-8.4l-6.5 5C9.4 39 16.1 43.5 24 43.5z"
          />
          <path
            fill="#1976D2"
            d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l5.9 5C40.8 35.9 43.5 30.5 43.5 24c0-1.2-.1-2.4-.3-3.5z"
          />
        </svg>
        Google
      </button>
      <button className="flex items-center justify-center gap-2 border border-white/15 rounded-xl py-2.5 text-sm font-medium hover:bg-white/5 transition">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M16.365 1.43c0 1.14-.462 2.24-1.245 3.05-.837.865-2.187 1.522-3.246 1.437-.13-1.104.463-2.28 1.203-3.02.822-.866 2.28-1.522 3.288-1.467zM20.72 17.19c-.55 1.28-1.245 2.53-2.283 3.94-1.14 1.53-2.35 3.05-4.22 3.09-1.77.04-2.34-1.03-4.37-1.03-2.03 0-2.66 1-4.33 1.07-1.81.07-3.19-1.66-4.34-3.19-2.31-3.13-4.08-8.84-1.71-12.7 1.17-1.9 3.26-3.11 5.53-3.14 1.75-.03 3.4 1.15 4.37 1.15.97 0 3.11-1.43 5.24-1.22.89.04 3.4.36 5.02 2.7-.13.08-3 1.75-2.97 5.23.04 4.18 3.67 5.58 3.71 5.6-.03.1-.58 1.94-1.63 3.24z" />
        </svg>
        Apple
      </button>
    </div>
  );
}

/**
 * Reusable form input component with left icon and optional right slot element.
 */
export function InputField(props) {
  const IconComponent = props.icon;
  const inputType = props.type ? props.type : "text";
  const placeholderText = props.placeholder;
  const inputValue = props.value;
  const onChangeHandler = props.onChange;
  const rightSlotElement = props.rightSlot;

  return (
    <div className="relative">
      {IconComponent ? (
        <IconComponent
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
        />
      ) : null}

      <input
        type={inputType}
        placeholder={placeholderText}
        value={inputValue}
        onChange={onChangeHandler}
        className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-11 py-3 text-sm placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/50 focus:bg-white/[0.07] transition"
      />

      {rightSlotElement ? (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {rightSlotElement}
        </div>
      ) : null}
    </div>
  );
}

