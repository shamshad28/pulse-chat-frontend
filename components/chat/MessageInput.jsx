"use client";

import { useState, useRef, useEffect } from "react";
import { uploadFiles } from "../../services/uploadService";
import socket from "../../lib/socket";
import useChatStore from "../../store/chatStore";
import useAuthStore from "../../store/authStore";
import useChatSettingsStore from "../../store/chatSettingsStore";
import { useTranslation } from "../../store/languageStore";
import {
  Paperclip,
  Smile,
  Send,
  X,
  Image as ImageIcon,
  FileText,
  Video,
  CornerUpLeft,
  Loader2,
  Mic,
  Trash2,
  UploadCloud,
} from "lucide-react";

const EMOJI_PALETTE = [
  "😀", "😂", "🥰", "😍", "😎", "🤔", "🙌", "👍",
  "❤️", "🔥", "✨", "🎉", "🚀", "💡", "💯", "🙏",
  "😭", "🤯", "🥳", "👀", "👏", "💪", "🌟", "👌"
];

export default function MessageInput({
  conversationId,
  onSendMessage,
  droppedFiles = null,
}) {
  const [content, setContent] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const textareaRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);
  const emojiContainerRef = useRef(null);
  const emojiBtnRef = useRef(null);
  const attachContainerRef = useRef(null);

  // Close emoji picker & attachment dropdown on outside click or Escape key
  useEffect(() => {
    if (!showEmojiPicker && !showAttachMenu) return;
    const handleOutside = (e) => {
      if (
        emojiContainerRef.current &&
        !emojiContainerRef.current.contains(e.target) &&
        !emojiBtnRef.current?.contains(e.target)
      ) {
        setShowEmojiPicker(false);
      }
      if (attachContainerRef.current && !attachContainerRef.current.contains(e.target)) {
        setShowAttachMenu(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setShowEmojiPicker(false);
        setShowAttachMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [showEmojiPicker, showAttachMenu]);

  const currentUser = useAuthStore((state) => state.user);
  const enterIsSend = useChatSettingsStore((state) => state.enterIsSend);
  const { t } = useTranslation();
  const replyingTo = useChatStore((state) => state.replyingTo);
  const setReplyingTo = useChatStore((state) => state.setReplyingTo);
  const sendingMessage = useChatStore((state) => state.sendingMessage);

  // Helper to add files to state with image previews
  const addFiles = (files) => {
    const fileArray = Array.from(files || []).filter(Boolean);
    if (fileArray.length === 0) return;

    setSelectedFiles((prev) => [...prev, ...fileArray]);

    const newPreviews = fileArray.map((file) => ({
      file,
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      url: file.type?.startsWith("image/") ? URL.createObjectURL(file) : null,
    }));

    setFilePreviews((prev) => [...prev, ...newPreviews]);

    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // React to external dropped files from chat window
  useEffect(() => {
    if (droppedFiles && droppedFiles.files && droppedFiles.files.length > 0) {
      addFiles(droppedFiles.files);
    }
  }, [droppedFiles]);

  // Voice recording timer
  useEffect(() => {
    if (!isRecordingVoice) return;
    const interval = setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecordingVoice]);

  const handleSendVoiceNote = () => {
    const mins = Math.floor(recordingSeconds / 60);
    const secs = recordingSeconds % 60;
    const durationStr = `${mins}:${secs < 10 ? "0" : ""}${secs}`;

    onSendMessage({
      conversationId,
      content: `🎤 Voice note (${durationStr})`,
      type: "audio",
      attachments: [],
      replyTo: replyingTo?._id || null,
    });

    setIsRecordingVoice(false);
    setRecordingSeconds(0);
    setReplyingTo(null);
  };

  const handleDiscardVoiceNote = () => {
    setIsRecordingVoice(false);
    setRecordingSeconds(0);
  };

  // Handle files selection via input dialog
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    addFiles(files);
    e.target.value = "";
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setFilePreviews((prev) => {
      if (prev[index]?.url) URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const clearAllFiles = () => {
    filePreviews.forEach((p) => {
      if (p.url) URL.revokeObjectURL(p.url);
    });
    setSelectedFiles([]);
    setFilePreviews([]);
  };

  // Clipboard paste support (e.g. copied screenshots / images)
  const handlePaste = (e) => {
    if (e.clipboardData?.files && e.clipboardData.files.length > 0) {
      e.preventDefault();
      addFiles(e.clipboardData.files);
    }
  };

  // Drag and drop onto MessageInput area directly
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  };

  // Typing event emissions
  const handleTextChange = (e) => {
    setContent(e.target.value);

    if (!isTypingRef.current && currentUser && conversationId) {
      isTypingRef.current = true;
      socket.emit("typing:start", {
        conversationId,
        user: {
          _id: currentUser._id || currentUser.id,
          name: currentUser.name,
          username: currentUser.username,
        },
      });
    }

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      isTypingRef.current = false;
      if (currentUser && conversationId) {
        socket.emit("typing:stop", {
          conversationId,
          userId: currentUser._id || currentUser.id,
        });
      }
    }, 2000);
  };

  const stopTypingImmediate = () => {
    if (isTypingRef.current) {
      isTypingRef.current = false;
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      if (currentUser && conversationId) {
        socket.emit("typing:stop", {
          conversationId,
          userId: currentUser._id || currentUser.id,
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const text = content.trim();

    if (!text && selectedFiles.length === 0) return;
    if (uploading || sendingMessage) return;

    stopTypingImmediate();

    let uploadedAttachments = [];
    if (selectedFiles.length > 0) {
      try {
        setUploading(true);
        const uploadRes = await uploadFiles(selectedFiles);
        uploadedAttachments = uploadRes.attachments || [];
      } catch (err) {
        alert("Failed to upload files: " + (err.response?.data?.message || err.message));
        setUploading(false);
        return;
      } finally {
        setUploading(false);
      }
    }

    // Determine type
    let msgType = "text";
    if (uploadedAttachments.length > 0) {
      msgType = uploadedAttachments[0].type || "document";
    }

    const payload = {
      conversationId,
      content: text,
      type: msgType,
      attachments: uploadedAttachments,
      replyTo: replyingTo?._id || null,
    };

    setContent("");
    clearAllFiles();
    setReplyingTo(null);
    setShowEmojiPicker(false);

    onSendMessage(payload);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
      return;
    }
    if (enterIsSend && e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const addEmoji = (emoji) => {
    setContent((prev) => prev + emoji);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="relative border-t border-white/12 bg-[#081422]/88 backdrop-blur-xl p-2.5 sm:p-3.5 select-none flex-shrink-0 z-20"
    >
      {/* Active Reply Banner */}
      {replyingTo && (
        <div className="flex items-center justify-between gap-3 mb-2 px-3 py-1.5 rounded-xl bg-white/6 border-l-4 border-[#D9232E] text-xs shadow-md animate-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-center gap-2 overflow-hidden">
            <CornerUpLeft className="w-3.5 h-3.5 text-[#ef4444] flex-shrink-0" />
            <span className="font-semibold text-[#ef4444] flex-shrink-0">
              Replying to {replyingTo.sender?.name || "User"}:
            </span>
            <span className="text-slate-300 truncate italic">
              {replyingTo.content || (replyingTo.type === "image" ? "📷 Photo" : "📎 Attachment")}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setReplyingTo(null)}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Selected Attachments Preview Strip */}
      {filePreviews.length > 0 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2.5 mb-2 scrollbar-thin">
          {filePreviews.map((preview, index) => (
            <div
              key={index}
              className="relative flex-shrink-0 w-20 h-20 rounded-xl bg-[#111b21] border border-[#2a3942] overflow-hidden group shadow-xs"
            >
              {preview.url ? (
                <img src={preview.url} alt={preview.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center text-[#8696a0]">
                  {preview.type.startsWith("video/") ? (
                    <Video className="w-6 h-6 text-[#ef4444]" />
                  ) : (
                    <FileText className="w-6 h-6 text-[#ef4444]" />
                  )}
                  <span className="text-[9px] truncate w-full mt-1 font-medium text-[#d1d7db]">{preview.name}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => removeFile(index)}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/70 hover:bg-black text-white transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {filePreviews.length > 1 && (
            <button
              type="button"
              onClick={clearAllFiles}
              className="px-2.5 py-1 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors flex-shrink-0"
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {/* Emoji Picker Popup */}
      {showEmojiPicker && (
        <div
          ref={emojiContainerRef}
          className="absolute bottom-16 left-2 sm:left-4 z-30 p-3 rounded-2xl bg-[#081422]/95 backdrop-blur-xl border border-white/15 shadow-2xl animate-in"
        >
          <div className="grid grid-cols-8 gap-1">
            {EMOJI_PALETTE.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => addEmoji(emoji)}
                className="w-8 h-8 flex items-center justify-center text-lg rounded-lg hover:bg-white/10 hover:scale-120 transition-all active:scale-95"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Bar Form */}
      {isRecordingVoice ? (
        <div className="flex items-center justify-between gap-3 max-w-5xl mx-auto px-2 py-1 bg-[#081422]/90 rounded-xl border border-white/12 animate-in fade-in duration-100">
          <button
            type="button"
            onClick={handleDiscardVoiceNote}
            title="Discard voice recording"
            className="p-2 rounded-full text-red-400 hover:bg-[#D9232E]/15 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5 text-xs text-white">
            <span className="w-3 h-3 rounded-full bg-[#D9232E] animate-ping" />
            <span className="font-medium text-red-400">Recording</span>
            <span className="font-mono text-sm font-semibold">
              {Math.floor(recordingSeconds / 60)}:
              {recordingSeconds % 60 < 10 ? "0" : ""}
              {recordingSeconds % 60}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSendVoiceNote}
            title="Send voice note"
            className="p-2.5 rounded-full pc-btn-red text-white shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex items-center gap-1.5 sm:gap-2 max-w-5xl mx-auto">
          {/* Hidden File Inputs */}
          <input
            type="file"
            ref={imageInputRef}
            onChange={(e) => {
              handleFileChange(e);
              setShowAttachMenu(false);
            }}
            multiple
            className="hidden"
            accept="image/*,video/*"
          />

          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              handleFileChange(e);
              setShowAttachMenu(false);
            }}
            multiple
            className="hidden"
            accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip"
          />

          {/* Emoji Trigger Button */}
          <button
            ref={emojiBtnRef}
            type="button"
            title="Emojis"
            onClick={() => {
              setShowEmojiPicker(!showEmojiPicker);
              setShowAttachMenu(false);
            }}
            className={`p-1.5 sm:p-2 rounded-full transition-colors ${
              showEmojiPicker
                ? "text-[#ef4444] bg-[#D9232E]/20"
                : "text-slate-400 hover:text-white hover:bg-white/10"
            }`}
          >
            <Smile className="w-5 h-5" />
          </button>

          {/* Direct "Select Image" Button */}
          <button
            type="button"
            title="Select Photos & Videos"
            onClick={() => imageInputRef.current?.click()}
            disabled={uploading || sendingMessage}
            className="p-1.5 sm:p-2 rounded-full text-slate-400 hover:text-[#ef4444] hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <ImageIcon className="w-5 h-5" />
          </button>

          {/* Attachment Popup Menu Trigger */}
          <div className="relative" ref={attachContainerRef}>
            <button
              type="button"
              title="Attach document or media"
              onClick={() => {
                setShowAttachMenu(!showAttachMenu);
                setShowEmojiPicker(false);
              }}
              disabled={uploading || sendingMessage}
              className={`p-1.5 sm:p-2 rounded-full transition-colors disabled:opacity-50 ${
                showAttachMenu
                  ? "text-[#ef4444] bg-[#D9232E]/20"
                  : "text-slate-400 hover:text-white hover:bg-white/10"
              }`}
            >
              <Paperclip className="w-5 h-5" />
            </button>

            {/* Attachment Menu Popup */}
            {showAttachMenu && (
              <div className="absolute bottom-12 left-0 z-40 w-52 py-2 rounded-2xl bg-[#081422]/95 backdrop-blur-xl border border-white/15 shadow-2xl animate-in zoom-in-95 duration-150">
                <button
                  type="button"
                  onClick={() => {
                    setShowAttachMenu(false);
                    imageInputRef.current?.click();
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-medium text-slate-100 hover:bg-white/10 flex items-center gap-3 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-[#D9232E]/20 text-[#ef4444] flex items-center justify-center">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <span>Photos & Videos</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowAttachMenu(false);
                    fileInputRef.current?.click();
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-medium text-slate-100 hover:bg-white/10 flex items-center gap-3 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span>Document</span>
                </button>
              </div>
            )}
          </div>

          {/* Expanding Textarea */}
          <div className="relative flex-1">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleTextChange}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder={selectedFiles.length > 0 ? t("addCaption") : t("typeMessage")}
              rows={1}
              disabled={uploading || sendingMessage}
              className="w-full resize-none max-h-32 py-2.5 px-4 rounded-full bg-white/8 border border-white/10 text-white placeholder-slate-400 focus:outline-none focus:border-[#D9232E]/70 focus:ring-1 focus:ring-[#D9232E]/50 text-[16px] sm:text-sm leading-relaxed transition-all"
            />
          </div>

          {/* Send or Voice Note Mic Button (Suit Red) */}
          {content.trim() || selectedFiles.length > 0 ? (
            <button
              type="submit"
              disabled={uploading || sendingMessage}
              className="w-10 h-10 rounded-full pc-btn-red text-white disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all flex items-center justify-center flex-shrink-0 cursor-pointer"
            >
              {uploading || sendingMessage ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsRecordingVoice(true)}
              title="Voice note"
              className="w-10 h-10 rounded-full pc-btn-red text-white active:scale-95 transition-all flex items-center justify-center flex-shrink-0 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
            </button>
          )}
        </form>
      )}
    </div>
  );
}
