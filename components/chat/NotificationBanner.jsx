"use client";

import useNotificationStore from "../../store/notificationStore";
import { getAvatarColor, getInitials } from "../../lib/utils";
import { X } from "lucide-react";

export default function NotificationBanner({ onSelectConversation }) {
  const notifications = useNotificationStore((state) => state.notifications);
  const removeNotification = useNotificationStore((state) => state.removeNotification);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none select-none">
      {notifications.map((notif) => {
        const avatar = notif.avatar;
        const title = notif.title || "New Message";
        const body = notif.body || "";
        const convId = notif.conversationId;

        return (
          <div
            key={notif.id}
            onClick={() => {
              if (convId && onSelectConversation) {
                onSelectConversation(convId);
                removeNotification(notif.id);
              }
            }}
            className="pointer-events-auto cursor-pointer group relative flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#081422]/92 backdrop-blur-xl border border-white/15 shadow-2xl text-white transition-all hover:border-[#D9232E]/60 active:scale-[0.98] animate-in slide-in-from-top-4 duration-200"
          >
            {/* Left suit-red accent bar */}
            <div className="absolute left-0 top-3 bottom-3 w-1.5 rounded-r-full bg-gradient-to-b from-[#A0121E] to-[#D9232E]" />

            {/* Avatar */}
            <div className="relative flex-shrink-0 ml-1">
              {avatar ? (
                <img
                  src={avatar}
                  alt={title}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-[#D9232E]/50"
                />
              ) : (
                <div
                  className={`w-10 h-10 rounded-full bg-gradient-to-tr ${getAvatarColor(
                    notif.id
                  )} flex items-center justify-center font-bold text-white text-sm ring-2 ring-[#D9232E]/50`}
                >
                  {getInitials(title)}
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#25d366] border-2 border-[#081422]" />
            </div>

            {/* Notification content */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <h4 className="text-xs font-semibold text-white truncate group-hover:text-red-300 transition-colors">
                  {title}
                </h4>
                <span className="text-[10px] text-[#ef4444] font-medium">Just now</span>
              </div>
              <p className="text-xs text-slate-300 truncate mt-0.5">{body}</p>
            </div>

            {/* Close button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeNotification(notif.id);
              }}
              className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
