import React, { useState, useRef, useEffect } from "react";

const EMOJIS = [
  "😀","😂","😍","🥰","😎","😢","😡","🤔","👍","👎",
  "❤️","🔥","✅","🎉","🙏","💯","😭","🤣","😊","😅",
  "👀","💀","🥹","😤","🤯","😴","🤗","😏","🫡","💪",
  "🫶","✨","💬","📦","🛒","📚","💻","🎮","👕","⚽",
];

const MessageInput = ({ onSendMessage, onSendImage, disabled }) => {
  const [text, setText] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const fileInputRef = useRef(null);
  const emojiRef = useRef(null);

  // Close emoji picker on outside click
  useEffect(() => {
    const handler = (e) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target)) {
        setShowEmoji(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (disabled) return;

    if (imageFile) {
      if (onSendImage) onSendImage(imageFile, text.trim());
      else if (onSendMessage) onSendMessage(`[Image] ${text.trim()}`);
      setImageFile(null);
      setImagePreview(null);
      setText("");
      return;
    }

  if (text.trim()) {
  console.log("Submit text:", text);
  onSendMessage(text.trim());
  setText("");
}
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const addEmoji = (emoji) => {
    setText((prev) => prev + emoji);
    setShowEmoji(false);
  };

  const canSend = (!disabled && (text.trim() || imageFile));

  return (
    <div
      className="border-t"
      style={{
        borderColor: "var(--mui-palette-divider)",
        backgroundColor: "var(--mui-palette-background-paper)",
      }}
    >
      {/* Image Preview Bar */}
      {imagePreview && (
        <div
          className="px-4 pt-3 pb-1 flex items-center gap-3"
          style={{ borderBottom: "1px solid var(--mui-palette-divider)" }}
        >
          <div className="relative inline-block">
            <img
              src={imagePreview}
              alt="preview"
              className="h-16 w-16 rounded-xl object-cover shadow"
            />
            <button
              onClick={removeImage}
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-xs shadow hover:bg-red-600 transition-colors"
            >
              ✕
            </button>
          </div>
          <span className="text-xs" style={{ color: "var(--mui-palette-text-secondary)" }}>
            Image ready to send
          </span>
        </div>
      )}

      {/* Main Input Row */}
      <form onSubmit={handleSubmit} className="p-4 flex items-center gap-2">

        {/* Image Upload Button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          title="Send image"
          className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
          style={{
            backgroundColor: "var(--mui-palette-action-hover)",
            color: "var(--mui-palette-text-secondary)",
          }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="3" ry="3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="8.5" cy="8.5" r="1.5" strokeWidth="2"/>
            <polyline points="21 15 16 10 5 21" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
        />

        {/* Text Input */}
        <input
          type="text"
          placeholder={imageFile ? "Add a caption... (optional)" : "Craft your message..."}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
          className="flex-1 px-5 py-2.5 rounded-2xl font-medium text-sm focus:ring-4 focus:ring-blue-600/20 outline-none transition-all border"
          style={{
            backgroundColor: "var(--mui-palette-background-default)",
            borderColor: "var(--mui-palette-divider)",
            color: "var(--mui-palette-text-primary)",
          }}
        />

        {/* Emoji Picker Button */}
        <div ref={emojiRef} className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setShowEmoji((v) => !v)}
            disabled={disabled}
            title="Emoji"
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-40 text-lg"
            style={{
              backgroundColor: showEmoji
                ? "var(--mui-palette-action-selected)"
                : "var(--mui-palette-action-hover)",
            }}
          >
            😊
          </button>

          {/* Emoji Popup */}
          {showEmoji && (
            <div
              className="absolute bottom-12 right-0 rounded-2xl shadow-2xl p-3 grid grid-cols-8 gap-1 z-50 border"
              style={{
                backgroundColor: "var(--mui-palette-background-paper)",
                borderColor: "var(--mui-palette-divider)",
                width: "260px",
              }}
            >
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => addEmoji(emoji)}
                  className="w-7 h-7 flex items-center justify-center rounded-lg text-lg hover:scale-125 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Send Button */}
        <button
          type="submit"
          disabled={!canSend}
          className="flex-shrink-0 w-10 h-10 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/20 active:scale-95 flex items-center justify-center"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default MessageInput;