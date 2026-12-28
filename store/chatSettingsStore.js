import { create } from "zustand";

const VALID_THEMES = new Set(["dark", "light", "system", "amoled"]);
const VALID_WALLPAPERS = new Set([
  "spider-rain",
  "doodle-dark",
  "teal",
  "navy",
  "charcoal",
]);

const DEFAULT_AUTO_DOWNLOAD = {
  photos: true,
  audio: true,
  videos: false,
  documents: true,
};

const resolveEffectiveTheme = (theme) => {
  if (theme === "system" && typeof window !== "undefined") {
    return window.matchMedia?.("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }
  return theme;
};

const applyThemeToDom = (theme) => {
  if (typeof document === "undefined") return;
  const effective = resolveEffectiveTheme(theme);
  document.documentElement.setAttribute("data-theme", effective);
  if (effective === "light") {
    document.documentElement.classList.remove("dark");
  } else {
    document.documentElement.classList.add("dark");
  }
};

const applyWallpaperToDom = (wallpaper) => {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-wallpaper", wallpaper);
};

const useChatSettingsStore = create((set, get) => ({
  theme: "dark",
  wallpaper: "spider-rain",
  enterIsSend: true,
  mediaAutoDownload: DEFAULT_AUTO_DOWNLOAD,

  setTheme: (nextTheme) => {
    const valid = VALID_THEMES.has(nextTheme) ? nextTheme : "dark";
    if (typeof window !== "undefined") {
      localStorage.setItem("pc_theme", valid);
      localStorage.setItem("wa_theme", valid);
    }
    applyThemeToDom(valid);
    set({ theme: valid });
  },

  setWallpaper: (nextWallpaper) => {
    const valid = VALID_WALLPAPERS.has(nextWallpaper) ? nextWallpaper : "spider-rain";
    if (typeof window !== "undefined") {
      localStorage.setItem("pc_wallpaper", valid);
      localStorage.setItem("wa_wallpaper", valid);
    }
    applyWallpaperToDom(valid);
    set({ wallpaper: valid });
  },

  setEnterIsSend: (val) => {
    const enabled = Boolean(val);
    if (typeof window !== "undefined") {
      localStorage.setItem("pc_enter_is_send", String(enabled));
    }
    set({ enterIsSend: enabled });
  },

  toggleAutoDownload: (key) => {
    if (!Object.prototype.hasOwnProperty.call(DEFAULT_AUTO_DOWNLOAD, key)) return;
    const next = {
      ...get().mediaAutoDownload,
      [key]: !get().mediaAutoDownload[key],
    };
    if (typeof window !== "undefined") {
      localStorage.setItem("pc_media_autodownload", JSON.stringify(next));
    }
    set({ mediaAutoDownload: next });
  },

  hydrateChatSettings: () => {
    if (typeof window === "undefined") return;

    const savedTheme = localStorage.getItem("pc_theme") || localStorage.getItem("wa_theme");
    const theme = VALID_THEMES.has(savedTheme) ? savedTheme : "dark";

    const savedWallpaper =
      localStorage.getItem("pc_wallpaper") || localStorage.getItem("wa_wallpaper");
    const wallpaper = VALID_WALLPAPERS.has(savedWallpaper) ? savedWallpaper : "spider-rain";

    const savedEnter = localStorage.getItem("pc_enter_is_send");
    const enterIsSend = savedEnter === null ? true : savedEnter === "true";

    let mediaAutoDownload = DEFAULT_AUTO_DOWNLOAD;
    try {
      const savedMedia = localStorage.getItem("pc_media_autodownload");
      if (savedMedia) {
        mediaAutoDownload = { ...DEFAULT_AUTO_DOWNLOAD, ...JSON.parse(savedMedia) };
      }
    } catch {
      mediaAutoDownload = DEFAULT_AUTO_DOWNLOAD;
    }

    applyThemeToDom(theme);
    applyWallpaperToDom(wallpaper);
    set({ theme, wallpaper, enterIsSend, mediaAutoDownload });
  },
}));

export default useChatSettingsStore;
