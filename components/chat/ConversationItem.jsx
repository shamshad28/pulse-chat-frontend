"use client";

import { useMemo, useState, useRef, useEffect } from "react";
import useChatStore from "../../store/chatStore";
import useAuthStore from "../../store/authStore";
import { formatRelativeTime, getInitials } from "../../lib/utils";
import {
  Users,
  Image as ImageIcon,
  Pin,
  VolumeX,
  Check,
  CheckCheck,
  Sparkles,
  MoreVertical,
  Trash2,
  Eraser,
  Archive,
  ArchiveRestore,
} from "lucide-react";

export default function ConversationItem({
  conversation,
  isSelected,
  onClick,
  onDelete,
  onClear,
  onToggleArchive,
}) {
  const currentUser = useAuthStore((state) => state.user);
  const onlineUsers = useChatStore((state) => state.onlineUsers);
  const typingMap = useChatStore((state) => state.typingMap);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close row dropdown menu on outside click or Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const isGroup = conversation.type === "group";
  const isMetaAI = conversation.isMetaAI || conversation.name === "Meta AI";

  // Find other user in direct conversation
  const otherUser = useMemo(() => {
    if (isGroup || isMetaAI) return null;
    const currentId = currentUser?._id || currentUser?.id;
    return conversation.members?.find(
      (m) => (m._id || m.id)?.toString() !== currentId?.toString()
    );
  }, [conversation, currentUser, isGroup, isMetaAI]);

  // Online status check
  const isOnline = useMemo(() => {
    if (isMetaAI) return true;
    if (isGroup) return false;
    if (!otherUser) return false;
    const otherId = (otherUser._id || otherUser.id)?.toString();
    return onlineUsers.some((id) => id?.toString() === otherId);
  }, [isMetaAI, isGroup, otherUser, onlineUsers]);

  // Typing status in this conversation
  const typers = typingMap[conversation._id] || [];
  const isSomeoneTyping = typers.length > 0;

  // Title & Avatar (Dynamic based on logged in user)
  const currentUserId = (currentUser?._id || currentUser?.id)?.toString();
  const isSelfChat =
    !isGroup &&
    (!otherUser ||
      (otherUser._id || otherUser.id)?.toString() === currentUserId);

  const title = isMetaAI
    ? "Meta AI"
    : isSelfChat
    ? `${currentUser?.name || "You"} (You)`
    : isGroup
    ? conversation.name || "Group Channel"
    : otherUser?.name || otherUser?.username || "Direct Chat";

  const avatarUrl = conversation.avatar || otherUser?.avatar;

  // Custom attributes based on conversation
  const isPinned = isSelfChat || conversation.isPinned;
  const isMuted = conversation.isMuted;
  const unreadCount = Number(conversation.unreadCount) || 0;
  const isLastMessageFromMe =
    conversation.lastMessage &&
    (conversation.lastMessage.sender?._id || conversation.lastMessage.sender)?.toString() ===
      currentUserId;
  const showDoubleBlueCheck =
    isLastMessageFromMe &&
    (conversation.lastMessage?.readBy?.length > 1 || isSelfChat);
  const showSingleCheck = isLastMessageFromMe && !showDoubleBlueCheck;

  // Real Dynamic Time Formatting
  const renderTime = () => {
    const timestamp =
      conversation.lastMessage?.createdAt || conversation.updatedAt;
    if (!timestamp) return "";
    return formatRelativeTime(timestamp);
  };

  // Real Dynamic Last Message Snippet
  const lastMessage = conversation.lastMessage;
  const renderLastMessageSnippet = () => {
    if (isSomeoneTyping) {
      const typerName = typers[0]?.name || "Someone";
      return (
        <span className="text-[#ef4444] font-medium italic animate-pulse">
          {typerName} is typing...
        </span>
      );
    }

    if (isMetaAI) {
      return <span className="text-slate-400">Ask AI anything...</span>;
    }

    if (!lastMessage) {
      return <span className="text-slate-400 italic">No messages yet</span>;
    }

    const senderPrefix =
      isGroup && lastMessage.sender
        ? `${
            (lastMessage.sender?._id || lastMessage.sender?.id)?.toString() ===
            currentUserId
              ? "You"
              : lastMessage.sender.name || "Member"
          }: `
        : "";

    if (lastMessage.type === "image") {
      return (
        <span className="flex items-center gap-1 text-slate-400">
          <ImageIcon className="w-3.5 h-3.5" />
          <span>{senderPrefix}Photo</span>
        </span>
      );
    }

    return (
      <span className="truncate text-slate-400">
        {senderPrefix}
        {lastMessage.content || "Message"}
      </span>
    );
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    if (onDelete) {
      onDelete(conversation._id);
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    if (onClear) {
      onClear(conversation._id);
    }
  };

  const handleArchive = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    if (onToggleArchive) {
      onToggleArchive(conversation._id);
    }
  };

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      className={`group relative flex items-center gap-3 px-3 py-3 cursor-pointer transition-all duration-150 select-none rounded-xl border ${
        isSelected
          ? "bg-gradient-to-r from-[#A0121E]/35 to-[#D9232E]/15 border-[#D9232E]/60 shadow-[0_0_20px_rgba(160,18,30,0.22)]"
          : "bg-transparent border-transparent hover:bg-white/6 hover:border-white/10"
      }`}
    >
      {/* Avatar Container */}
      <div className="relative flex-shrink-0">
        {isMetaAI ? (
          <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-[#A0121E] via-[#D9232E] to-blue-400 shadow-[0_0_12px_rgba(217,35,46,0.4)]">
            <div className="w-full h-full rounded-full bg-[#081422] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#ef4444]" />
            </div>
          </div>
        ) : avatarUrl ? (
          <img
            src={avatarUrl}
            alt={title}
            className="w-12 h-12 rounded-full object-cover ring-1 ring-white/15"
          />
        ) : (
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-base shadow-xs ${
              isSelected
                ? "bg-gradient-to-br from-[#A0121E] to-[#D9232E] ring-1 ring-white/25"
                : "bg-gradient-to-br from-blue-600 to-blue-900"
            }`}
          >
            {isGroup ? (
              <Users className="w-5 h-5 text-white" />
            ) : (
              getInitials(title)
            )}
          </div>
        )}

        {/* Presence Indicator */}
        {!isGroup && !isMetaAI && (
          <span
            className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#081422] transition-colors ${
              isOnline ? "bg-[#25d366]" : "bg-slate-500"
            }`}
            title={isOnline ? "Online" : "Offline"}
          />
        )}
      </div>

      {/* Info Container */}
      <div className="flex-1 min-w-0">
        {/* Top Line: Contact Name & Timestamp */}
        <div className="flex items-center justify-between gap-1 mb-1">
          <h3 className="font-semibold text-sm truncate text-white flex items-center gap-1.5">
            {title}
          </h3>
          <span
            className={`text-[11px] flex-shrink-0 ${
              isSelected || unreadCount > 0
                ? "text-[#ef4444] font-semibold"
                : "text-slate-400"
            }`}
          >
            {renderTime()}
          </span>
        </div>

        {/* Bottom Line: Read receipts, Snippet, Pin, Mute, Badges */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 min-w-0 flex-1 text-xs">
            {showDoubleBlueCheck && (
              <CheckCheck className="w-4 h-4 text-[#60a5fa] flex-shrink-0" />
            )}
            {!showDoubleBlueCheck && showSingleCheck && (
              <Check className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            )}
            <p className="truncate flex-1 leading-normal">
              {renderLastMessageSnippet()}
            </p>
          </div>

          {/* Right Status Badges & Quick Action Dropdown */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isMuted && <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
            {isPinned && <Pin className="w-3.5 h-3.5 text-slate-400 rotate-45" />}
            {unreadCount > 0 && (
              <span className="min-w-[19px] h-[19px] px-1 rounded-full bg-gradient-to-r from-[#A0121E] to-[#D9232E] text-white font-bold text-[10px] flex items-center justify-center shadow-[0_0_10px_rgba(217,35,46,0.45)]">
                {unreadCount}
              </span>
            )}

            {/* Hover Actions Menu for Delete / Clear */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                }}
                title="Options"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className={`p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-opacity cursor-pointer ${
                  menuOpen ? "opacity-100 text-white bg-white/10" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-6 w-40 py-1 rounded-xl bg-[#081422]/95 backdrop-blur-xl border border-white/15 shadow-2xl z-50 text-xs animate-in"
                >
                  <button
                    type="button"
                    onClick={handleArchive}
                    className="w-full px-3 py-2 text-left text-slate-200 hover:bg-white/10 hover:text-white flex items-center gap-2 cursor-pointer"
                  >
                    {conversation.isArchived ? (
                      <>
                        <ArchiveRestore className="w-3.5 h-3.5 text-[#ef4444]" />
                        <span>Unarchive chat</span>
                      </>
                    ) : (
                      <>
                        <Archive className="w-3.5 h-3.5 text-[#ef4444]" />
                        <span>Archive chat</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="w-full px-3 py-2 text-left text-amber-400 hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>Clear chat</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="w-full px-3 py-2 text-left text-red-400 hover:bg-[#D9232E]/15 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete chat</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
