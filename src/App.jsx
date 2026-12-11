import React from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import {
  BarChart3,
  BookOpen,
  Check,
  CloudRain,
  Coffee,
  Droplets,
  EyeOff,
  LoaderCircle,
  Lock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Send,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  StickyNote,
  Sun,
  Target,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { translations } from "./data/translations";
import { themes } from "./data/themes";
import { catalog } from "./data/catalog";
import { Artwork } from "./components/Artwork";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { localDay } from "./utils/date";
import ApiSettings from "./components/ApiSettings";
import { requestCoach } from "./utils/llm";
import {
  QUICK_PROMPTS,
  generateOfflineCoachReply,
  getSmartCatMessage,
} from "./utils/coach";
import { playCompleteChime, playSoftTap, playWaterDrop, setAmbientSound, stopAllAmbientSounds } from "./utils/sound";
import WaterModal, { DRINK_TYPES } from "./components/WaterModal";
import {
  cancelTimerNotification,
  hapticMedium,
  hapticSuccess,
  hapticTap,
  notifyAppLeft,
  scheduleTimerNotification,
} from "./utils/native";
export default function App() {
  const [apiConfig, setApiConfig] = React.useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('catFocus_api') || '{}'); return { enabled: saved.enabled === true, baseUrl: typeof saved.baseUrl === 'string' ? saved.baseUrl : '', model: typeof saved.model === 'string' ? saved.model : '', apiKey: typeof saved.apiKey === 'string' ? saved.apiKey : '' }; }
    catch { return { enabled: false, baseUrl: '', model: '', apiKey: '' }; }
  });
  const [rememberKey, setRememberKey] = React.useState(() => Boolean(apiConfig.apiKey));
  const coachRequest = React.useRef(null);
  React.useEffect(() => {
    try { localStorage.setItem('catFocus_api', JSON.stringify({ ...apiConfig, apiKey: rememberKey ? apiConfig.apiKey : '' })); }
    catch { showToast('无法保存 API 设置 / Could not save API settings', 'error'); }
  }, [apiConfig, rememberKey]);
  React.useEffect(() => () => coachRequest.current?.abort(), []);
  const [language, setLanguage] = useLocalStorage("catFocus_lang", "zh");
  const text = translations[language];
  const [duration, setDuration] = useLocalStorage("catFocus_initialTime", 25);
  const [mode, setMode] = React.useState("focus");
  const [remaining, setRemaining] = React.useState(() => duration * 60);
  const [running, setRunning] = React.useState(false);
  const [soundEnabled, setSoundEnabled] = useLocalStorage("catFocus_sound", true);
  const [keepAwake, setKeepAwake] = useLocalStorage("catFocus_keepAwake", true);
  const [strictMode, setStrictMode] = useLocalStorage("catFocus_strictMode", true);
  const [lowStimMode, setLowStimMode] = useLocalStorage("catFocus_lowStim", false);
  const [focusGoal, setFocusGoal] = useLocalStorage("catFocus_goal", "");
  const [goalDraft, setGoalDraft] = React.useState("");
  const [brainDump, setBrainDump] = useLocalStorage("catFocus_brainDump", []);
  const [dumpInput, setDumpInput] = React.useState("");
  const [ambientSounds, setAmbientSounds] = React.useState({
    rain: false,
    purr: false,
    wind: false,
    fire: false,
  });
  const [ambientVolume, setAmbientVolume] = useLocalStorage("catFocus_ambientVol", 0.7);
  const rainOn = ambientSounds.rain;
  const anyAmbientOn = Object.values(ambientSounds).some(Boolean);
  const toggleAmbient = (key) => {
    hapticTap();
    setAmbientSounds((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const [lampLit, setLampLit] = React.useState(true);
  const [lampPulling, setLampPulling] = React.useState(false);
  const [plantRustling, setPlantRustling] = React.useState(false);
  const [steamBoost, setSteamBoost] = React.useState(false);
  const [lastReward, setLastReward] = React.useState(0);
  const [waterGoal, setWaterGoal] = useLocalStorage("catFocus_waterGoal", 1800);
  const [waterHistory, setWaterHistory] = useLocalStorage("catFocus_waterHistory", {});
  const [themeId, setThemeId] = useLocalStorage("catFocus_theme", "retro");
  const [fish, setFish] = useLocalStorage("catFocus_currency", 100);
  const [totalMinutes, setTotalMinutes] = useLocalStorage(
    "catFocus_totalMinutes",
    0,
  );
  const [history, setHistory] = useLocalStorage("catFocus_history", {});
  const [modal, setModal] = React.useState(null);
  const [inventory, setInventory] = useLocalStorage("catFocus_inventory", {
    cats: ["black"],
    chairs: ["green"],
    hats: ["none"],
    rugs: ["purple"],
  });
  const owned = {
    cats: Array.isArray(inventory?.cats) ? inventory.cats : ["black"],
    chairs: Array.isArray(inventory?.chairs) ? inventory.chairs : ["green"],
    hats: Array.isArray(inventory?.hats) && inventory.hats.length ? inventory.hats : ["none"],
    rugs: Array.isArray(inventory?.rugs) && inventory.rugs.length ? inventory.rugs : ["purple"],
  };
  const [catId, setCatId] = useLocalStorage("catFocus_cat", "black");
  const [chairId, setChairId] = useLocalStorage("catFocus_chair", "green");
  const [hatId, setHatId] = useLocalStorage("catFocus_hat", "none");
  const [rugId, setRugId] = useLocalStorage("catFocus_rug", "purple");
  const [shopTab, setShopTab] = React.useState("cats");
  const [collectTab, setCollectTab] = React.useState("cats");
  const [settingsTab, setSettingsTab] = React.useState("general");
  const [customDuration, setCustomDuration] = React.useState("");
  const [task, setTask] = React.useState("");
  const [chatHistory, setChatHistory] = useLocalStorage("catFocus_chatHistory", []);
  const [tipLoading, setTipLoading] = React.useState(false);
  const chatEndRef = React.useRef(null);
  const [bubbles, setBubbles] = React.useState([]);
  const [petHappy, setPetHappy] = React.useState(false);
  const [petRippleKey, setPetRippleKey] = React.useState(0);
  const [catAction, setCatAction] = React.useState(null);
  const [flyingFish, setFlyingFish] = React.useState([]);
  const [fishPopKey, setFishPopKey] = React.useState(0);
  const petTimer = React.useRef(null);
  const [scale, setScale] = React.useState(1);
  const [purchase, setPurchase] = React.useState(null);
  const [toast, setToast] = React.useState(null);
  const showToast = (msg, type = "info") => setToast({ msg, type });
  const fileInput = React.useRef(null);
  const theme = themes[themeId];
  React.useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    StatusBar.setBackgroundColor({ color: theme.bg }).catch(() => {});
    StatusBar.setStyle({
      style: themeId === "light" ? Style.Light : Style.Dark,
    }).catch(() => {});
  }, [themeId, theme.bg]);
  React.useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let listener;
    CapApp.addListener("backButton", () => {
      if (purchase) {
        setPurchase(null);
      } else if (modal) {
        setModal(null);
      } else {
        CapApp.minimizeApp().catch(() => {});
      }
    }).then((handle) => {
      listener = handle;
    });
    return () => {
      listener?.remove();
    };
  }, [modal, purchase]);
  React.useEffect(() => {
    const onAppLeft = () => {
      if (!strictMode || !running || mode !== "focus") return;
      setRunning(false);
      try {
        localStorage.removeItem("catFocus_activeSession");
      } catch {}
      cancelTimerNotification();
      notifyAppLeft(language);
      showToast(
        language === "zh"
          ? "🐾 分心一下没关系！已先帮你按暂停，随时点继续~"
          : "🐾 No worries! Paused gently—tap Start whenever you're ready~",
        "warn",
      );
    };
    const onCallPause = () => {
      if (!running || mode !== "focus") return;
      setRunning(false);
      try {
        localStorage.removeItem("catFocus_activeSession");
      } catch {}
      cancelTimerNotification();
      showToast(
        language === "zh"
          ? "📞 检测到接听来电，已贴心为你暂存进度，回来点继续即可~"
          : "📞 Phone call detected — timer gently paused until you return!",
        "success",
      );
    };
    window.addEventListener("catfocus-app-left", onAppLeft);
    window.addEventListener("catfocus-call-pause", onCallPause);
    return () => {
      window.removeEventListener("catfocus-app-left", onAppLeft);
      window.removeEventListener("catfocus-call-pause", onCallPause);
    };
  }, [strictMode, running, mode, language]);
  React.useEffect(() => {
    const ctx = document.modelContext;
    if (!ctx?.registerTool) return;
    const lifecycle = new AbortController();
    try {
      Promise.resolve(
        ctx.registerTool(
          {
            name: "configure_focus_duration",
            description:
              "Set focus minutes while the timer is paused. Updates the visible timer.",
            inputSchema: {
              type: "object",
              properties: {
                minutes: {
                  type: "integer",
                  minimum: 1,
                  maximum: 999,
                },
              },
              required: ["minutes"],
              additionalProperties: false,
            },
            annotations: {
              readOnlyHint: false,
            },
            execute: async (input) => {
              if (running) throw Error("Pause the timer first");
              if (
                !input ||
                !Number.isInteger(input.minutes) ||
                input.minutes < 1 ||
                input.minutes > 999
              )
                throw Error("Minutes must be an integer from 1 to 999");
              setDuration(input.minutes);
              setRemaining(input.minutes * 60);
              await new Promise((r) =>
                requestAnimationFrame(() => requestAnimationFrame(r)),
              );
              return {
                minutes: input.minutes,
                status: "paused",
              };
            },
          },
          {
            signal: lifecycle.signal,
          },
        ),
      ).catch(() => {});
    } catch {}
    return () => lifecycle.abort();
  }, [running]);
  React.useEffect(() => {
    const A = () => {
      const Q = Math.min(window.innerHeight / 850, 1.2);
      const V = Math.min(window.innerWidth / 450, 1.2);
      let ll = Math.min(Q, V);
      ll = Math.max(0.6, ll);
      setScale(ll);
    };
    window.addEventListener("resize", A);
    A();
    return () => window.removeEventListener("resize", A);
  }, []);
  const durationInit = React.useRef(true);
  React.useEffect(() => {
    if (durationInit.current) {
      durationInit.current = false;
      try {
        const raw = localStorage.getItem("catFocus_activeSession");
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved && typeof saved.end === "number") {
            const left = Math.ceil((saved.end - Date.now()) / 1000);
            const savedMode = saved.mode === "break" ? "break" : "focus";
            const savedDur = Number.isInteger(saved.duration) && saved.duration > 0 ? saved.duration : duration;
            if (left > 0) {
              setMode(savedMode);
              setRemaining(left);
              setRunning(true);
            } else {
              localStorage.removeItem("catFocus_activeSession");
              cancelTimerNotification();
              if (savedMode === "focus") {
                const reward = Math.max(5, Math.floor(savedDur / 2));
                setFish((ll) => ll + reward);
                setTotalMinutes((ll) => ll + savedDur);
                const todayKey = localDay(new Date());
                setHistory((ll) => ({
                  ...ll,
                  [todayKey]: (ll[todayKey] || 0) + savedDur,
                }));
                setLastReward(reward);
                setModal("finish");
              }
            }
          }
        }
      } catch {}
      return;
    }
    if (!running && mode === "focus") {
      setRemaining(duration * 60);
    }
  }, [duration]);
  React.useEffect(() => {
    Object.entries(ambientSounds).forEach(([k, on]) => {
      setAmbientSound(k, on, ambientVolume);
    });
  }, [ambientSounds, ambientVolume]);
  React.useEffect(() => () => stopAllAmbientSounds(), []);
  React.useEffect(() => {
    if (!running || !keepAwake || !navigator.wakeLock?.request) return;
    let lock = null;
    const acquire = async () => {
      try {
        lock = await navigator.wakeLock.request("screen");
      } catch {}
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") acquire();
    };
    acquire();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      lock?.release?.().catch(() => {});
    };
  }, [running, keepAwake]);
  React.useEffect(() => {
    let A = null;
    if (running && remaining > 0) {
      const end = Date.now() + remaining * 1000;
      const sessionDur = mode === "break" ? 5 : duration;
      try {
        localStorage.setItem(
          "catFocus_activeSession",
          JSON.stringify({ end, duration: sessionDur, mode }),
        );
      } catch {}
      scheduleTimerNotification({
        endTimeMs: end,
        isBreak: mode === "break",
        rewardFish: Math.max(5, Math.floor(duration / 2)),
        language,
      });
      A = setInterval(
        () => setRemaining(Math.max(0, Math.ceil((end - Date.now()) / 1000))),
        250,
      );
    } else if (remaining === 0 && running) {
      setRunning(false);
      try {
        localStorage.removeItem("catFocus_activeSession");
      } catch {}
      cancelTimerNotification();
      if (soundEnabled) playCompleteChime();
      hapticSuccess();
      if (mode === "break") {
        setMode("focus");
        setRemaining(duration * 60);
        showToast(
          language === "zh" ? "休息结束，继续加油！" : "Break over — ready to focus!",
          "success",
        );
      } else {
        const Q = Math.max(5, Math.floor(duration / 2));
        setFish((ll) => ll + Q);
        setTotalMinutes((ll) => ll + duration);
        const V = localDay(new Date());
        setHistory((ll) => ({
          ...ll,
          [V]: (ll[V] || 0) + duration,
        }));
        setLastReward(Q);
        triggerFishRewardFlight();
        setModal("finish");
      }
    }
    return () => clearInterval(A);
  }, [running, remaining === 0, duration, mode]);
  React.useEffect(() => {
    if (lowStimMode && running) return;
    let alive = true;
    let timeoutId;
    const scheduleNext = () => {
      const delay = 5500 + Math.random() * 5000;
      timeoutId = setTimeout(() => {
        if (!alive) return;
        const actions = ["curious", "stretch", "purr"];
        const chosen = actions[Math.floor(Math.random() * actions.length)];
        setCatAction(chosen);
        if (chosen === "purr") {
          const id = Date.now() + Math.random();
          setBubbles((prev) => [
            ...prev,
            {
              id,
              text: Math.random() > 0.5 ? "♪" : "💕",
              dx: `${Math.round(Math.random() * 28 - 14)}px`,
              dy: "-58px",
              rot: `${Math.round(Math.random() * 24 - 12)}deg`,
              burst: true,
            },
          ]);
          setTimeout(() => {
            setBubbles((prev) => prev.filter((b) => b.id !== id));
          }, 1300);
        }
        setTimeout(() => {
          if (alive) setCatAction(null);
        }, 2100);
        scheduleNext();
      }, delay);
    };
    scheduleNext();
    return () => {
      alive = false;
      clearTimeout(timeoutId);
    };
  }, [lowStimMode, running]);
  const triggerFishRewardFlight = () => {
    const base = Date.now();
    const items = [0, 1, 2, 3, 4].map((i) => ({
      id: base + i,
      fx: `${(i - 2) * 26}px`,
      delay: `${i * 0.11}s`,
    }));
    setFlyingFish(items);
    setTimeout(() => setFishPopKey((k) => k + 1), 750);
    setTimeout(() => setFlyingFish([]), 1900);
  };
  React.useEffect(() => {
    if (toast) {
      const A = setTimeout(() => setToast(null), 2e3);
      return () => clearTimeout(A);
    }
  }, [toast]);
  const toggleTimer = () => {
    hapticMedium();
    if (soundEnabled) playSoftTap();
    if (running) {
      try {
        localStorage.removeItem("catFocus_activeSession");
      } catch {}
      cancelTimerNotification();
    } else if (remaining === 0) {
      setRemaining((mode === "break" ? 5 : duration) * 60);
    }
    setRunning(!running);
  };
  const resetTimer = () => {
    hapticTap();
    setRunning(false);
    setMode("focus");
    setRemaining(duration * 60);
    try {
      localStorage.removeItem("catFocus_activeSession");
    } catch {}
    cancelTimerNotification();
  };
  const startBreak = () => {
    hapticMedium();
    setModal(null);
    setMode("break");
    setRemaining(5 * 60);
    setRunning(true);
  };
  const startMicroFocus = () => {
    hapticMedium();
    if (soundEnabled) playSoftTap();
    setModal(null);
    setMode("focus");
    setDuration(5);
    setRemaining(5 * 60);
    setRunning(true);
    showToast(
      language === "zh" ? "⚡ 先轻松试 5 分钟，迈出第一步就赢啦！" : "⚡ Just 5 min—starting is half the win!",
      "success",
    );
  };
  const addBrainDump = () => {
    const t = dumpInput.trim();
    if (!t) return;
    hapticTap();
    setBrainDump((prev) => [{ id: Date.now(), text: t, done: false }, ...prev].slice(0, 30));
    setDumpInput("");
  };
  const undoneDumpCount = brainDump.filter((item) => !item.done).length;
  const totalSessionSecs = (mode === "break" ? 5 : duration) * 60;
  const focusProgress =
    totalSessionSecs > 0
      ? Math.min(100, Math.max(0, ((totalSessionSecs - remaining) / totalSessionSecs) * 100))
      : 0;
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const secondsPart = (seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${secondsPart}`;
  };
  const exportBackup = async () => {
    const backup = {
      currency: fish,
      totalMinutes: totalMinutes,
      focusHistory: history,
      inventory: owned,
      catId: catId,
      chairId: chairId,
      hatId: hatId,
      rugId: rugId,
      lang: language,
      initialTime: duration,
      currentThemeId: themeId,
      timestamp: new Date().toISOString(),
    };
    const json = JSON.stringify(backup, null, 2);
    const fileName = `catfocus_backup_${localDay(new Date())}.json`;
    if (Capacitor.isNativePlatform()) {
      try {
        const written = await Filesystem.writeFile({
          path: fileName,
          data: json,
          directory: Directory.Cache,
          encoding: Encoding.UTF8,
        });
        await Share.share({
          title: fileName,
          text: language === "zh" ? "Cat Focus 进度备份文件" : "Cat Focus backup file",
          url: written.uri,
          dialogTitle: language === "zh" ? "保存或分享备份文件" : "Save or share backup",
        });
        showToast(
          language === "zh" ? "已准备好备份文件" : "Backup file ready",
          "success",
        );
      } catch (err) {
        const msg = String(err?.message || "").toLowerCase();
        if (!msg.includes("cancel")) {
          showToast(
            language === "zh" ? "导出失败，请重试" : "Export failed, please retry",
            "error",
          );
        }
      }
      return;
    }
    const blob = new Blob([json], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(
      language === "zh" ? "已导出 JSON 备份" : "Backup JSON exported",
      "success",
    );
  };
  const importBackup = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ll) => {
      try {
        const vl = JSON.parse(ll.target.result);
        if (
          !vl ||
          !Number.isFinite(vl.currency) ||
          vl.currency < 0 ||
          !Number.isFinite(vl.totalMinutes) ||
          vl.totalMinutes < 0 ||
          !vl.inventory ||
          !["cats", "chairs"].every(
            (k) =>
              Array.isArray(vl.inventory[k]) &&
              vl.inventory[k].length &&
              vl.inventory[k].every((id) =>
                catalog[k].some((x) => x.id === id),
              ),
          ) ||
          !vl.inventory.cats.includes(vl.catId) ||
          !vl.inventory.chairs.includes(vl.chairId) ||
          !translations[vl.lang] ||
          !themes[vl.currentThemeId] ||
          !Number.isInteger(vl.initialTime) ||
          vl.initialTime < 1 ||
          vl.initialTime > 999 ||
          !vl.focusHistory ||
          typeof vl.focusHistory !== "object" ||
          !Object.values(vl.focusHistory).every(
            (v) => Number.isFinite(v) && v >= 0,
          )
        )
          throw Error("Invalid backup");
        setRunning(false);
        setRemaining(vl.initialTime * 60);
        vl.currency !== void 0 && setFish(vl.currency);
        vl.totalMinutes !== void 0 && setTotalMinutes(vl.totalMinutes);
        vl.focusHistory && setHistory(vl.focusHistory);
        vl.inventory &&
          setInventory({
            cats: vl.inventory.cats || ["black"],
            chairs: vl.inventory.chairs || ["green"],
            hats: Array.isArray(vl.inventory.hats) ? vl.inventory.hats : ["none"],
            rugs: Array.isArray(vl.inventory.rugs) ? vl.inventory.rugs : ["purple"],
          });
        vl.catId && setCatId(vl.catId);
        vl.chairId && setChairId(vl.chairId);
        vl.hatId && setHatId(vl.hatId);
        vl.rugId && setRugId(vl.rugId);
        vl.lang && setLanguage(vl.lang);
        vl.initialTime && setDuration(vl.initialTime);
        vl.currentThemeId && setThemeId(vl.currentThemeId);
        showToast(text.importSuccess, "success");
      } catch {
        showToast(text.importError, "error");
      }
    };
    reader.readAsText(file);
    fileInput.current && (fileInput.current.value = "");
  };
  React.useEffect(() => {
    if (modal === "ai") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory, modal, tipLoading]);
  const activeCatObj = catalog.cats.find((c) => c.id === catId) || catalog.cats[0];
  const coachName =
    language === "zh"
      ? `${activeCatObj.nameZh}教练`
      : `Coach ${activeCatObj.nameEn}`;
  const executeCoachAction = (action) => {
    hapticMedium();
    if (soundEnabled) playSoftTap();
    if (action.type === "break") {
      startBreak();
      return;
    }
    if (action.type === "micro") {
      startMicroFocus();
      return;
    }
    if (action.type === "dump") {
      setModal("dump");
      return;
    }
    if (action.type === "rain") {
      setRainOn(true);
      showToast(
        language === "zh" ? "🌧️ 已为你打开窗外雨声白噪音~" : "🌧️ Cozy rain sound turned on!",
        "success",
      );
      return;
    }
    if (action.type === "startTask") {
      const mins = action.minutes || duration;
      if (action.goal) setFocusGoal(action.goal);
      setModal(null);
      setMode("focus");
      setDuration(mins);
      setRemaining(mins * 60);
      setRunning(true);
      showToast(
        language === "zh"
          ? `🎯 已定好目标，开始 ${mins} 分钟专注喵！`
          : `🎯 Goal pinned—starting ${mins}m focus, meow!`,
        "success",
      );
    }
  };
  const suggestFocus = async (overrideText) => {
    const input = (typeof overrideText === "string" ? overrideText : task).trim();
    if (!input || coachRequest.current || tipLoading) return;
    hapticTap();
    const userMsg = { id: Date.now(), role: "user", text: input };
    const nextHistory = [...chatHistory, userMsg].slice(-20);
    setChatHistory(nextHistory);
    setTask("");
    const offlinePack = generateOfflineCoachReply({
      task: input,
      duration,
      todayMinutes,
      streakDays,
      language,
    });
    if (apiConfig.enabled) {
      const controller = new AbortController();
      coachRequest.current = controller;
      setTipLoading(true);
      try {
        const reply = await requestCoach(
          apiConfig,
          input,
          duration,
          language,
          controller.signal,
          { history: chatHistory, todayMinutes, streakDays },
        );
        setChatHistory((prev) =>
          [
            ...prev,
            {
              id: Date.now() + 1,
              role: "cat",
              text: reply,
              actions: offlinePack.actions,
            },
          ].slice(-20),
        );
      } catch (error) {
        setChatHistory((prev) =>
          [...prev, { id: Date.now() + 1, role: "cat", text: error.message }].slice(-20),
        );
      } finally {
        coachRequest.current = null;
        setTipLoading(false);
      }
      return;
    }
    setTipLoading(true);
    setTimeout(() => {
      setChatHistory((prev) =>
        [
          ...prev,
          {
            id: Date.now() + 1,
            role: "cat",
            text: offlinePack.text,
            actions: offlinePack.actions,
          },
        ].slice(-20),
      );
      setTipLoading(false);
    }, 260);
  };
  const petCat = (event) => {
    event.stopPropagation();
    hapticTap();
    if (soundEnabled) playSoftTap();
    setCatAction(null);
    setPetHappy(false);
    setPetRippleKey((k) => k + 1);
    requestAnimationFrame(() => setPetHappy(true));
    clearTimeout(petTimer.current);
    petTimer.current = setTimeout(() => setPetHappy(false), 850);
    const message = getSmartCatMessage({
      running,
      mode,
      streakDays,
      todayMinutes,
      focusProgress,
      language,
    });
    const accents = ["❤️", "✨", "🎵", "🐾", "⭐", "💕", "🐟"];
    const baseId = Date.now();
    const burstParticles = Array.from({ length: 7 }, (_, i) => {
      const angle = (-150 + i * 20) * (Math.PI / 180);
      const dist = 48 + Math.random() * 34;
      return {
        id: baseId + i + 1,
        text: accents[Math.floor(Math.random() * accents.length)],
        dx: `${Math.round(Math.cos(angle) * dist)}px`,
        dy: `${Math.round(Math.sin(angle) * dist - 18)}px`,
        rot: `${Math.round(Math.random() * 50 - 25)}deg`,
        burst: true,
      };
    });
    const nextBubbles = [
      {
        id: baseId,
        text: message,
        x: Math.random() * 26 - 13,
        main: true,
      },
      ...burstParticles,
    ];
    setBubbles((ll) => [...ll, ...nextBubbles]);
    const idSet = new Set(nextBubbles.map((b) => b.id));
    setTimeout(() => {
      setBubbles((ll) => ll.filter((vl) => !idSet.has(vl.id)));
    }, 2200);
  };
  const equipItem = (category, id) => {
    hapticTap();
    if (category === "cats") setCatId(id);
    if (category === "chairs") setChairId(id);
    if (category === "hats") setHatId(id);
    if (category === "rugs") setRugId(id);
  };
  const selectItem = (category, item) => {
    owned[category].includes(item.id)
      ? equipItem(category, item.id)
      : setPurchase({
          type: category,
          item: item,
        });
  };
  const confirmPurchase = () => {
    if (!purchase) return;
    const { type: category, item: item } = purchase;
    fish >= item.price
      ? (setFish((V) => V - item.price),
        setInventory((V) => ({
          cats: Array.isArray(V?.cats) ? V.cats : ["black"],
          chairs: Array.isArray(V?.chairs) ? V.chairs : ["green"],
          hats: Array.isArray(V?.hats) && V.hats.length ? V.hats : ["none"],
          rugs: Array.isArray(V?.rugs) && V.rugs.length ? V.rugs : ["purple"],
          [category]: [...owned[category], item.id],
        })),
        equipItem(category, item.id),
        hapticSuccess(),
        setPurchase(null))
      : (setPurchase(null), showToast(text.alertMoney, "error"));
  };
  const totalOwnedCount =
    owned.cats.length + owned.hats.length + owned.chairs.length + owned.rugs.length;
  const totalCatalogCount =
    catalog.cats.length +
    catalog.hats.length +
    catalog.chairs.length +
    catalog.rugs.length;
  const shopCategories = [
    { key: "cats", labelZh: "🐱 猫咪", labelEn: "🐱 Cats" },
    { key: "hats", labelZh: "🎀 配饰", labelEn: "🎀 Hats" },
    { key: "chairs", labelZh: "🛋️ 沙发", labelEn: "🛋️ Chairs" },
    { key: "rugs", labelZh: "🧶 地毯", labelEn: "🧶 Rugs" },
  ];
  const renderItemPreview = (category, item) => {
    if (category === "cats") {
      return Artwork.cat(theme.stroke, item.color, { catId: item.id, preview: true });
    }
    if (category === "chairs") {
      return Artwork.chair(theme.stroke, item.color);
    }
    if (category === "hats") {
      return item.id === "none" ? (
        <span className={"text-xl opacity-50"}>{"∅"}</span>
      ) : (
        Artwork.hat(item.id)
      );
    }
    if (category === "rugs") {
      return Artwork.rug(themeId, item);
    }
    return null;
  };
  const activeIdFor = (category) =>
    category === "cats"
      ? catId
      : category === "chairs"
        ? chairId
        : category === "hats"
          ? hatId
          : rugId;
  const todayKey = localDay(new Date());
  const todayMinutes = history[todayKey] || 0;
  const todayWaterEntry = waterHistory[todayKey] || { total: 0, logs: [], goalRewarded: false };
  const todayWater = todayWaterEntry.total || 0;
  const waterLogs = Array.isArray(todayWaterEntry.logs) ? todayWaterEntry.logs : [];
  const waterPct = Math.min(100, Math.round((todayWater / Math.max(waterGoal, 1)) * 100));

  const addWater = (ml, drink = DRINK_TYPES[0]) => {
    const effectiveMl = Math.round(ml * (drink?.ratio ?? 1));
    if (effectiveMl <= 0) return;
    hapticTap();
    if (soundEnabled) playWaterDrop();
    setSteamBoost(true);
    setTimeout(() => setSteamBoost(false), 1200);
    const key = localDay(new Date());
    setWaterHistory((prev) => {
      const cur = prev[key] || { total: 0, logs: [], goalRewarded: false };
      const nextTotal = (cur.total || 0) + effectiveMl;
      const reachedNow = nextTotal >= waterGoal && !cur.goalRewarded;
      if (reachedNow) {
        hapticSuccess();
        setFish((f) => f + 15);
        setFishPopKey((k) => k + 1);
        showToast(
          language === "zh"
            ? "🎉 今日满水达成！猫猫奖励 +15 🐟"
            : "🎉 Daily water goal reached! +15 🐟",
          "success",
        );
      } else {
        showToast(
          language === "zh"
            ? `${drink?.emoji || "💧"} 咕咚 +${effectiveMl}ml，猫猫陪你一起补水~`
            : `${drink?.emoji || "💧"} +${effectiveMl}ml logged! Purr-fect hydration~`,
          "success",
        );
      }
      return {
        ...prev,
        [key]: {
          total: nextTotal,
          goalRewarded: cur.goalRewarded || reachedNow,
          logs: [
            ...(Array.isArray(cur.logs) ? cur.logs : []),
            {
              id: Date.now(),
              ml: effectiveMl,
              emoji: drink?.emoji || "💧",
              type: drink?.id || "water",
            },
          ].slice(-24),
        },
      };
    });
  };

  const undoLastWater = () => {
    hapticTap();
    const key = localDay(new Date());
    setWaterHistory((prev) => {
      const cur = prev[key];
      if (!cur || !Array.isArray(cur.logs) || cur.logs.length === 0) return prev;
      const last = cur.logs[cur.logs.length - 1];
      return {
        ...prev,
        [key]: {
          ...cur,
          total: Math.max(0, (cur.total || 0) - (last.ml || 0)),
          logs: cur.logs.slice(0, -1),
        },
      };
    });
  };

  // Keep Android Home Screen Widget synced with today's water & focus stats
  React.useEffect(() => {
    try {
      window.CatWidgetBridge?.syncWidget?.(todayKey, todayWater, waterGoal, todayMinutes);
    } catch {}
  }, [todayKey, todayWater, waterGoal, todayMinutes]);

  // Pull any +200ml sips tapped directly on the Android Home Screen Widget
  React.useEffect(() => {
    const pullWidgetSips = () => {
      try {
        const pending = Number(window.CatWidgetBridge?.consumePendingWater?.(todayKey) || 0);
        if (pending > 0) {
          addWater(pending, DRINK_TYPES[0]);
        }
      } catch {}
    };
    pullWidgetSips();
    const onVis = () => {
      if (document.visibilityState === "visible") pullWidgetSips();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [todayKey]);
  const streakDays = (() => {
    let count = 0;
    const cursor = new Date();
    if ((history[localDay(cursor)] || 0) <= 0) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while ((history[localDay(cursor)] || 0) > 0 && count < 3650) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  })();
  const weekStats = (() => {
    const A = [];
    for (let V = 6; V >= 0; V--) {
      const ll = new Date();
      ll.setDate(ll.getDate() - V);
      const vl = localDay(ll);
      const Pn = ll.toLocaleDateString(language === "zh" ? "zh-CN" : "en-US", {
        weekday: "narrow",
      });
      const li = history[vl] || 0;
      A.push({
        day: Pn,
        minutes: li,
      });
    }
    const Q = Math.max(...A.map((V) => V.minutes), 60);
    return A.map((V) => ({
      ...V,
      percent: (V.minutes / Q) * 100,
    }));
  })();
  return (
    <div
      className={
        "min-h-[100dvh] w-full flex items-center justify-center font-sans select-none overflow-hidden transition-colors duration-500 relative"
      }
      style={{
        background: theme.bgWall || theme.bg,
        color: theme.text,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&family=LXGW+WenKai+TC:wght@400;700&display=swap');
        
        .font-hand { 
          font-family: 'Gaegu', 'LXGW WenKai TC', 'LXGW WenKai', 'HarmonyOS Sans SC', 'PingFang SC', 'MiSans', 'Noto Sans SC', 'Microsoft YaHei UI', sans-serif;
          letter-spacing: 0.02em;
        }
        
        .bg-noise {
          position: absolute; top: 0; left: 0; right: 0; bottom: 0;
          opacity: 0.15;
          pointer-events: none; z-index: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
        }

        .text-timer {
          color: ${themeId === "light" ? theme.numColor : "transparent"};
          -webkit-text-stroke: ${themeId === "light" ? "0px" : `2.2px ${theme.numStroke}`};
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.04em;
          text-shadow: ${themeId === "light" ? "0 2px 12px rgba(18, 20, 24, 0.06)" : "0 4px 18px rgba(0, 0, 0, 0.14)"};
        }
        
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: ${theme.stroke}; border-radius: 4px; opacity: 0.5; }

        @keyframes float-up {
          0% { transform: translateY(0) scale(0.8); opacity: 0; }
          20% { transform: translateY(-20px) scale(1.1); opacity: 1; }
          100% { transform: translateY(-60px) scale(1); opacity: 0; }
        }
        
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(10px) translateX(-50%); }
          100% { opacity: 1; transform: translateY(0) translateX(-50%); }
        }
      `}</style>
      <div className={"bg-noise"} />
      {flyingFish.map((f) => (
        <div
          key={f.id}
          className={"cf-fish-fly"}
          style={{ "--fx": f.fx, animationDelay: f.delay }}
        >
          {"🐟"}
        </div>
      ))}
      {toast && (
        <div
          className={`fixed top-20 left-1/2 px-5 py-3 rounded-full border-2 shadow-lg z-[70] font-hand text-base max-w-[90vw] text-center ${
            toast.type === "success"
              ? "bg-green-100 text-green-800 border-green-600"
              : toast.type === "warn"
                ? "bg-[#FFF8E1] text-[#5D4037] border-[#FFB74D]"
                : "bg-red-100 text-red-800 border-red-300"
          }`}
          style={{
            animation: "fade-in-up 0.3s ease-out forwards",
            transform: "translateX(-50%)",
          }}
        >
          {toast.msg}
        </div>
      )}
      {purchase && (
        <div
          onClick={() => setPurchase(null)}
          className={
            "fixed inset-0 bg-black/40 z-[60] flex items-center justify-center p-4 backdrop-blur-sm"
          }
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={"cf-modal-card p-6 rounded-3xl max-w-xs w-full shadow-2xl text-center"}
            style={{
              backgroundColor: themeId === "dark" ? "#262832" : "#FAF6EE",
              color: themeId === "dark" ? "#F4F2EC" : "#221E1A",
              border: "1px solid rgba(255,255,255,0.18)",
            }}
          >
            <div
              className={"mx-auto mb-3 flex items-center justify-center rounded-2xl"}
              style={{
                width: "76px",
                height: "76px",
                backgroundColor: purchase.item.frame || "#FFF0A6",
                boxShadow: "0 8px 18px rgba(0,0,0,0.12)",
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {renderItemPreview(purchase.type, purchase.item)}
              </div>
            </div>
            <h3 className={"text-xl font-hand font-bold mb-1.5"}>
              {text.buyConfirm}
            </h3>
            <p className={"font-hand text-base opacity-75 mb-5"}>
              {language === "zh"
                ? `花费 ${purchase.item.price} 🐟 带 ${purchase.item.nameZh} 回家？`
                : `Spend ${purchase.item.price} 🐟 for ${purchase.item.nameEn}?`}
            </p>
            <div className={"flex gap-3 justify-center"}>
              <button
                onClick={() => setPurchase(null)}
                className={"flex-1 py-2.5 rounded-full font-hand text-base active:scale-95 transition-transform"}
                style={{
                  backgroundColor: themeId === "dark" ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
                }}
              >
                {text.no}
              </button>
              <button
                onClick={confirmPurchase}
                className={"flex-1 py-2.5 rounded-full font-hand text-base font-bold active:scale-95 transition-transform"}
                style={{
                  backgroundColor: "#7CB342",
                  color: "#FFFFFF",
                }}
              >
                {text.yes}
              </button>
            </div>
          </div>
        </div>
      )}
      <div
        className={
          "relative w-full h-[100dvh] max-w-md mx-auto flex flex-col z-10"
        }
      >
        {/* Calm, Airy Top Bar (only 4 spaced items — zero crowding) */}
        <div
          className={`flex-none flex justify-between items-center z-20 transition-opacity duration-500 ${
            lowStimMode && running ? "cf-low-stim-dim" : ""
          }`}
          style={{ padding: "20px 20px 6px 20px" }}
        >
          <div className={"flex items-center"} style={{ gap: "12px" }}>
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                setModal("collect");
              }}
              className={"cf-pill group"}
              style={{ borderColor: "transparent" }}
              aria-label={text.collect}
            >
              <span className={"font-hand text-lg tracking-wide"}>{text.collect}</span>
              <span
                className={"inline-block rounded-full"}
                style={{ width: "7px", height: "7px", backgroundColor: "#9CCC65" }}
              />
            </button>
            <button
              key={fishPopKey}
              type={"button"}
              onClick={() => {
                hapticTap();
                setModal("shop");
              }}
              className={`font-hand text-sm flex items-center rounded-full active:scale-90 transition-transform ${
                fishPopKey > 0 ? "cf-badge-pop" : ""
              }`}
              style={{
                gap: "5px",
                padding: "6px 6px",
                color: theme.text,
                opacity: 0.92,
              }}
              aria-label={text.shop}
            >
              <span>{"🐟"}</span>
              <span className={"font-bold"}>{fish}</span>
            </button>
          </div>
          <div className={"flex items-center"} style={{ gap: "14px" }}>
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                setModal("settings");
              }}
              className={"cf-pill group"}
              style={{ borderColor: "transparent" }}
              aria-label={text.settings}
            >
              <span className={"font-hand text-lg tracking-wide"}>{text.settings}</span>
            </button>
          </div>
        </div>

        {/* Main Cozy Storybook Stage */}
        <div className={"flex-1 flex flex-col items-center justify-between w-full relative z-10 px-4 pb-4 pt-1"}>
          {/* Hollow-Stroke Timer Hero + 4-Segment Progress + Anchor + Hand-Drawn Start Loop */}
          <div className={"flex flex-col items-center justify-center w-full"} style={{ marginTop: "22px" }}>
            <div
              role={"button"}
              tabIndex={0}
              aria-label={text.setDuration}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !running) setModal("timer");
              }}
              onClick={() => !running && setModal("timer")}
              className={`font-hand leading-none text-timer cursor-pointer transition-transform hover:scale-105 select-none ${
                running && mode === "focus" && remaining <= 60 && remaining > 0
                  ? "cf-final-pulse"
                  : ""
              }`}
              style={{ fontSize: "4.6rem" }}
            >
              {formatTime(remaining)}
            </div>

            <div
              className={"font-hand text-base"}
              style={{ color: theme.mutedText, marginTop: "8px" }}
            >
              {mode === "break"
                ? language === "zh"
                  ? "休息放松中"
                  : "Break"
                : running
                  ? text.concentrating
                  : text.focusTime}
            </div>

            {/* 4-Segment Milestone Progress Bar */}
            <div
              className={"relative overflow-hidden rounded-full"}
              style={{
                width: "196px",
                height: "6px",
                marginTop: "12px",
                backgroundColor: themeId === "light" ? "rgba(34,30,26,0.1)" : "rgba(255,255,255,0.14)",
              }}
            >
              <div
                style={{
                  width: `${focusProgress}%`,
                  height: "100%",
                  borderRadius: "9999px",
                  background: "linear-gradient(90deg, #9CCC65 0%, #DCE775 100%)",
                  transition: "width 0.5s ease",
                }}
              />
              {[25, 50, 75].map((tick) => (
                <span
                  key={tick}
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: `${tick}%`,
                    top: 0,
                    bottom: 0,
                    width: "1px",
                    backgroundColor: themeId === "light" ? "rgba(34,30,26,0.16)" : "rgba(255,255,255,0.28)",
                  }}
                />
              ))}
            </div>

            {/* Dashed Single-Task Anchor */}
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                setGoalDraft(focusGoal);
                setModal("goal");
              }}
              className={"font-hand rounded-full active:scale-95 transition-transform"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                whiteSpace: "nowrap",
                maxWidth: "230px",
                marginTop: "14px",
                padding: "6px 18px",
                fontSize: "13.5px",
                background:
                  themeId === "light"
                    ? "rgba(255, 253, 248, 0.45)"
                    : "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)",
                border:
                  themeId === "light"
                    ? "1.2px dashed rgba(58, 48, 38, 0.25)"
                    : "1.2px dashed rgba(244, 248, 232, 0.34)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                color: theme.text,
              }}
            >
              <Target size={13} style={{ color: theme.mutedText, flexShrink: 0 }} />
              <span className={"truncate"}>
                {focusGoal
                  ? focusGoal
                  : language === "zh"
                    ? "此刻只做一件事..."
                    : "One tiny task..."}
              </span>
            </button>

            {/* Iconic Hand-Drawn Double-Loop Start/Pause Button (single calm focal CTA) */}
            <div className={"flex items-center justify-center"} style={{ marginTop: "18px", gap: "12px" }}>
              <button
                type={"button"}
                aria-label={running ? text.pause : text.start}
                onClick={toggleTimer}
                className={`relative flex items-center justify-center cursor-pointer active:scale-95 transition-transform font-hand font-bold ${
                  running ? "cf-btn-live" : ""
                }`}
                style={{
                  width: "156px",
                  height: "54px",
                  color: theme.text,
                  fontSize: "1.45rem",
                  letterSpacing: "0.06em",
                }}
              >
                <div className={"absolute inset-0"}>
                  {Artwork.startLoop(theme.startBtn)}
                </div>
                <span className={"relative z-10"}>{running ? text.pause : text.start}</span>
              </button>
              {((!running && remaining < totalSessionSecs && remaining > 0) ||
                mode === "break") && (
                <button
                  type={"button"}
                  onClick={resetTimer}
                  aria-label={language === "zh" ? "重置计时" : "Reset timer"}
                  className={"cf-frosted-pill flex items-center justify-center rounded-full"}
                  style={{
                    width: "40px",
                    height: "40px",
                  }}
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Wall Group: Warm Sunset Window (tap for ambient white noise) + Taped Cat Sticky Note */}
          <div className={"relative flex items-center justify-center"} style={{ marginTop: "2px" }}>
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                if (soundEnabled) playSoftTap();
                setModal("sound");
              }}
              aria-label={language === "zh" ? "点击窗户打开白噪音" : "Tap window for ambient sounds"}
              className={"cursor-pointer active:scale-[0.98] transition-transform"}
              style={{
                width: "178px",
                height: "136px",
              }}
            >
              {Artwork.window(themeId, rainOn, anyAmbientOn)}
            </button>
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                setModal("dump");
              }}
              aria-label={language === "zh" ? "杂念暂存纸条" : "Thought parking lot"}
              className={`cursor-pointer z-20 active:scale-95 transition-transform ${
                lowStimMode && running ? "cf-low-stim-dim" : ""
              }`}
              style={{
                position: "absolute",
                top: "26px",
                right: "-68px",
                width: "52px",
                height: "52px",
              }}
            >
              {Artwork.stickyNote(undoneDumpCount)}
            </button>
          </div>

          {/* Cozy Storybook Room + Classic Illustrated Corner Actions */}
          <div className={"relative w-full"} style={{ height: "256px" }}>
            {/* Braided Oval Rug */}
            <div
              className={"pointer-events-none"}
              style={{
                position: "absolute",
                bottom: "34px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "286px",
                height: "102px",
                zIndex: 5,
              }}
            >
              {Artwork.rug(themeId, catalog.rugs.find((r) => r.id === rugId))}
            </div>

            {/* Wooden Side Table with Books & Steaming Cat Mug (tap mug or floating water tag to log water!) */}
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                if (soundEnabled) playSoftTap();
                setSteamBoost(true);
                setTimeout(() => setSteamBoost(false), 1800);
                setModal("water");
              }}
              aria-label={language === "zh" ? "点击热茶杯记录喝水" : "Tap steaming mug to log water"}
              className={`cf-pill font-hand overflow-hidden cursor-pointer ${
                lowStimMode && running ? "cf-low-stim-dim" : ""
              }`}
              style={{
                position: "absolute",
                left: "34px",
                bottom: "160px",
                zIndex: 22,
                gap: "4px",
                padding: "4px 10px",
                fontSize: "12px",
                borderColor: "transparent",
                boxShadow: "0 2px 0 rgba(0, 0, 0, 0.18)",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: `${waterPct}%`,
                  backgroundColor: "rgba(96, 178, 255, 0.36)",
                  transition: "height 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
                  pointerEvents: "none",
                }}
              />
              <Droplets size={12} className={"relative z-10"} style={{ color: "#7CC6FF" }} />
              <span className={"font-bold relative z-10"}>{`${waterPct}%`}</span>
            </button>
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                if (soundEnabled) playSoftTap();
                setSteamBoost(true);
                setTimeout(() => setSteamBoost(false), 1800);
                setModal("water");
              }}
              aria-label={language === "zh" ? "点击热茶杯记录喝水" : "Tap steaming mug to log water"}
              className={"cursor-pointer active:scale-95 transition-transform"}
              style={{
                position: "absolute",
                left: "24px",
                bottom: "74px",
                width: "90px",
                height: "84px",
                zIndex: 12,
              }}
            >
              {Artwork.table(theme.stroke, running, steamBoost)}
            </button>

            {/* Pleated Brass Floor Lamp (tap to pull chain & toggle light!) */}
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                if (soundEnabled) playSoftTap();
                setLampPulling(true);
                setLampLit((prev) => !prev);
                setTimeout(() => setLampPulling(false), 600);
              }}
              aria-label={language === "zh" ? "点击落地灯开关暖光" : "Tap lamp to toggle light"}
              className={"cursor-pointer active:scale-95 transition-transform"}
              style={{
                position: "absolute",
                right: "18px",
                bottom: "74px",
                width: "88px",
                height: "156px",
                zIndex: 10,
              }}
            >
              {Artwork.lamp(theme.stroke, lampLit, lampPulling)}
            </button>

            {/* Plush Armchair with Knit Throw Blanket */}
            <div
              className={"pointer-events-none"}
              style={{
                position: "absolute",
                bottom: "48px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "168px",
                height: "160px",
                zIndex: 14,
              }}
            >
              {Artwork.chair(
                theme.stroke,
                catalog.chairs.find((item) => item.id === chairId)?.color,
              )}
            </div>

            {/* Golden Sparkle Cat Coach trigger floating naturally right beside the kitten */}
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                setModal("ai");
              }}
              aria-label={language === "zh" ? "和猫猫教练聊聊" : "Chat with Cat Coach"}
              className={`cursor-pointer flex items-center justify-center rounded-full active:scale-90 transition-transform ${
                lowStimMode && running ? "cf-low-stim-dim" : ""
              }`}
              style={{
                position: "absolute",
                bottom: "172px",
                left: "calc(50% + 44px)",
                width: "34px",
                height: "34px",
                zIndex: 24,
                color: "#F7C948",
                filter: "drop-shadow(0 0 8px rgba(247, 201, 72, 0.55))",
                animation: "cf-coach-float 3.6s ease-in-out infinite",
              }}
            >
              <Sparkles size={22} />
            </button>

            {/* Kawaii Companion Cat Seated Snugly in the Armchair */}
            <div
              key={catId}
              className={"cursor-pointer pointer-events-auto cf-cat-swap"}
              style={{
                position: "absolute",
                bottom: "86px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "106px",
                height: "98px",
                zIndex: 20,
              }}
              onClick={petCat}
            >
              {petRippleKey > 0 && <div key={petRippleKey} className={"cf-pet-ripple"} />}
              {Artwork.cat(theme.stroke, activeCatObj.color, {
                catId,
                hatId,
                action: catAction,
                mood: petHappy ? "happy" : mode === "break" ? "break" : running ? "focus" : "idle",
              })}
              {bubbles.map((item) =>
                item.burst ? (
                  <div key={item.id} className={"cf-particle-burst text-base z-50"} style={{ "--dx": item.dx, "--dy": item.dy, "--rot": item.rot }}>
                    {item.text}
                  </div>
                ) : (
                  <div
                    key={item.id}
                    className={"absolute -top-6 left-1/2 px-3 py-1 rounded-full shadow-md font-hand text-xs whitespace-nowrap z-50 pointer-events-none"}
                    style={{
                      backgroundColor: theme.surfaceStrong,
                      border: `1px solid ${theme.surfaceBorder}`,
                      backdropFilter: "blur(16px)",
                      color: theme.text,
                      transform: `translateX(calc(-50% + ${item.x}px))`,
                      animation: "float-up 1.45s cubic-bezier(0.22, 1, 0.36, 1) forwards",
                    }}
                  >
                    {item.text}
                  </div>
                ),
              )}
            </div>

            {/* Smiling Terracotta Plant (tap to rustle!) */}
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                if (soundEnabled) playSoftTap();
                setPlantRustling(true);
                setTimeout(() => setPlantRustling(false), 750);
              }}
              aria-label={language === "zh" ? "点击盆栽轻摇叶子" : "Tap plant"}
              className={"cursor-pointer active:scale-95 transition-transform"}
              style={{
                position: "absolute",
                right: "34px",
                bottom: "66px",
                width: "54px",
                height: "66px",
                zIndex: 18,
              }}
            >
              {Artwork.plant(theme.stroke, plantRustling)}
            </button>

            {/* Bottom-Left: Illustrated Cat Tote Bag (Stats) */}
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                setModal("stats");
              }}
              aria-label={text.stats}
              className={`flex flex-col items-center active:scale-90 transition-transform ${
                lowStimMode && running ? "cf-low-stim-dim" : ""
              }`}
              style={{
                position: "absolute",
                left: "12px",
                bottom: "4px",
                zIndex: 30,
                color: theme.text,
              }}
            >
              <div style={{ width: "58px", height: "58px" }}>
                {Artwork.bag(theme.stroke)}
              </div>
              <span className={"font-hand text-sm"} style={{ color: theme.text, marginTop: "2px" }}>
                {text.stats}
              </span>
            </button>

            {/* Bottom-Right: Illustrated Fish Stall (Shop) */}
            <button
              type={"button"}
              onClick={() => {
                hapticTap();
                setModal("shop");
              }}
              aria-label={text.shop}
              className={`flex flex-col items-center active:scale-90 transition-transform ${
                lowStimMode && running ? "cf-low-stim-dim" : ""
              }`}
              style={{
                position: "absolute",
                right: "12px",
                bottom: "4px",
                zIndex: 30,
                color: theme.text,
              }}
            >
              <div style={{ width: "60px", height: "60px" }}>
                {Artwork.shop(theme.stroke)}
              </div>
              <span className={"font-hand text-sm"} style={{ color: theme.text, marginTop: "2px" }}>
                {text.shop}
              </span>
            </button>
          </div>
        </div>
        {modal && (
          <div
            onClick={() => setModal(null)}
            className={"fixed inset-0 bg-black/55 z-50 flex items-center justify-center backdrop-blur-md"}
            style={{ padding: "20px" }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={"cf-modal-card w-full max-w-sm relative flex flex-col"}
              style={{
                padding: "22px 18px 20px",
                borderRadius: "28px",
                background:
                  themeId === "light"
                    ? "rgba(240, 240, 235, 0.96)"
                    : themeId === "dark"
                      ? "rgba(22, 23, 28, 0.95)"
                      : "rgba(85, 107, 47, 0.95)",
                color: theme.text,
                border:
                  themeId === "light"
                    ? "1px solid rgba(58, 48, 38, 0.1)"
                    : "1px solid rgba(255, 255, 255, 0.14)",
                boxShadow:
                  "0 24px 56px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                maxHeight: "82vh",
                overflow: "hidden",
              }}
            >
              <button
                aria-label={language === "zh" ? "关闭" : "Close"}
                onClick={() => setModal(null)}
                className={"absolute top-4 right-4 flex items-center justify-center rounded-full active:scale-90 transition-transform z-10"}
                style={{
                  width: "32px",
                  height: "32px",
                  backgroundColor: themeId === "light" ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.1)",
                }}
              >
                <X size={18} />
              </button>
              <h2
                className={"text-xl font-hand font-bold mb-4 text-center flex-none"}
                style={{ paddingLeft: "32px", paddingRight: "32px" }}
              >
                {modal === "collect"
                  ? text.collectionTitle
                  : modal === "water"
                    ? language === "zh"
                      ? "💧 猫猫喝水仪式"
                      : "💧 PurrSip Hydration"
                    : modal === "sound"
                      ? language === "zh"
                        ? "🌧️ 白噪音与环境音"
                        : "🌧️ Ambient Sounds"
                      : modal === "stats"
                    ? text.stats
                    : modal === "ai"
                      ? coachName
                      : modal === "dump"
                        ? language === "zh"
                          ? "📝 杂念暂存纸条"
                          : "📝 Thought Parking Lot"
                        : modal === "goal"
                          ? language === "zh"
                            ? "🎯 此刻只做这一件事"
                            : "🎯 Single-Task Anchor"
                          : modal === "finish"
                        ? language === "zh"
                          ? "专注完成"
                          : "Session complete"
                        : text[modal === "timer" ? "setDuration" : modal]}
              </h2>
              <div
                className={"flex-1 overflow-y-auto custom-scrollbar p-2"}
                style={{ minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch" }}
              >
                {modal === "sound" && (
                  <div className={"font-hand"} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <p className={"text-sm opacity-75 text-center"}>
                      {language === "zh"
                        ? "离线合成的温柔环境音，可自由叠加混音，陪你静心专注~"
                        : "Cozy offline ambient sounds — mix & match to stay calm:"}
                    </p>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                        gap: "10px",
                      }}
                    >
                      {[
                        {
                          key: "rain",
                          icon: "🌧️",
                          zh: "窗外小雨",
                          en: "Soft Rain",
                          descZh: "窗景同步下雨",
                          descEn: "Animated window rain",
                        },
                        {
                          key: "purr",
                          icon: "🐱",
                          zh: "猫咪呼噜",
                          en: "Cat Purr",
                          descZh: "低频疗愈呼噜声",
                          descEn: "Warm rhythmic purr",
                        },
                        {
                          key: "wind",
                          icon: "🍃",
                          zh: "林间微风",
                          en: "Forest Breeze",
                          descZh: "轻柔自然风声",
                          descEn: "Gentle rustling air",
                        },
                        {
                          key: "fire",
                          icon: "🔥",
                          zh: "暖炉白噪",
                          en: "Cozy Hearth",
                          descZh: "温暖低频褐噪",
                          descEn: "Warm brown noise",
                        },
                      ].map((item) => {
                        const on = Boolean(ambientSounds[item.key]);
                        return (
                          <button
                            key={item.key}
                            type={"button"}
                            onClick={() => toggleAmbient(item.key)}
                            className={"rounded-2xl p-3 text-left transition-transform active:scale-95"}
                            style={{
                              backgroundColor: on
                                ? "rgba(144, 202, 249, 0.2)"
                                : theme.surface,
                              border: `1.5px solid ${on ? "rgba(144, 202, 249, 0.7)" : theme.surfaceBorder}`,
                            }}
                          >
                            <div className={"flex items-center justify-between mb-1"}>
                              <span className={"text-2xl"}>{item.icon}</span>
                              <span
                                className={"text-xs font-bold px-2 py-0.5 rounded-full"}
                                style={{
                                  backgroundColor: on ? "#64B5F6" : "rgba(128,128,128,0.2)",
                                  color: on ? "#102027" : theme.mutedText,
                                }}
                              >
                                {on
                                  ? language === "zh"
                                    ? "开启"
                                    : "ON"
                                  : language === "zh"
                                    ? "关闭"
                                    : "OFF"}
                              </span>
                            </div>
                            <div className={"font-bold text-base"}>
                              {language === "zh" ? item.zh : item.en}
                            </div>
                            <div className={"text-xs opacity-65 mt-0.5"}>
                              {language === "zh" ? item.descZh : item.descEn}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <div
                      className={"rounded-2xl"}
                      style={{
                        padding: "14px 16px",
                        marginTop: "12px",
                        backgroundColor: theme.surface,
                        border: `1px solid ${theme.surfaceBorder}`,
                      }}
                    >
                      <div className={"flex items-center justify-between text-sm mb-2"}>
                        <span className={"opacity-80"}>
                          {language === "zh" ? "环境音量" : "Volume"}
                        </span>
                        <span className={"font-bold"}>{`${Math.round(ambientVolume * 100)}%`}</span>
                      </div>
                      <input
                        type={"range"}
                        min={"0.1"}
                        max={"1"}
                        step={"0.05"}
                        value={ambientVolume}
                        onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                        className={"w-full cursor-pointer"}
                        style={{ accentColor: "#7CC6FF" }}
                      />
                    </div>
                    {anyAmbientOn && (
                      <button
                        type={"button"}
                        onClick={() => {
                          hapticTap();
                          setAmbientSounds({ rain: false, purr: false, wind: false, fire: false });
                        }}
                        className={"w-full py-2.5 rounded-full text-sm font-bold active:scale-95 transition-transform"}
                        style={{
                          backgroundColor: theme.surface,
                          border: `1px solid ${theme.surfaceBorder}`,
                        }}
                      >
                        {language === "zh" ? "一键静音全部白噪音" : "Mute all ambient sounds"}
                      </button>
                    )}
                  </div>
                )}
                {modal === "water" && (
                  <WaterModal
                    theme={theme}
                    themeId={themeId}
                    language={language}
                    todayWater={todayWater}
                    waterGoal={waterGoal}
                    waterLogs={waterLogs}
                    onAddWater={addWater}
                    onUndoLast={undoLastWater}
                    onChangeGoal={setWaterGoal}
                  />
                )}
                {modal === "goal" && (
                  <div className={"space-y-4 font-hand"}>
                    <p className={"text-sm opacity-75"}>
                      {language === "zh"
                        ? "把目标缩到具体的一小步，专注时它会安静停在倒计时下方，帮你稳住注意力："
                        : "Keep one tiny, concrete step visible below the timer so your brain never loses the thread:"}
                    </p>
                    <input
                      type={"text"}
                      maxLength={40}
                      value={goalDraft}
                      onChange={(e) => setGoalDraft(e.target.value)}
                      placeholder={language === "zh" ? "例如：只写完第一段 / 看完 5 页书" : "e.g. Write just the first paragraph"}
                      className={"w-full p-3 rounded-xl border-2 bg-transparent outline-none text-lg"}
                      style={{ borderColor: theme.stroke }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setFocusGoal(goalDraft.trim());
                          setModal(null);
                        }
                      }}
                    />
                    <div className={"flex gap-2"}>
                      {focusGoal && (
                        <button
                          onClick={() => {
                            hapticTap();
                            setFocusGoal("");
                            setGoalDraft("");
                            setModal(null);
                          }}
                          className={"px-4 py-2.5 rounded-xl border-2 opacity-75"}
                          style={{ borderColor: theme.stroke }}
                        >
                          {language === "zh" ? "清空" : "Clear"}
                        </button>
                      )}
                      <button
                        onClick={() => {
                          hapticTap();
                          setFocusGoal(goalDraft.trim());
                          setModal(null);
                        }}
                        className={"flex-1 py-2.5 rounded-xl border-2 font-bold"}
                        style={{
                          borderColor: theme.stroke,
                          backgroundColor: "rgba(128,128,128,0.14)",
                        }}
                      >
                        {language === "zh" ? "定好这个小目标" : "Pin this task"}
                      </button>
                    </div>
                  </div>
                )}
                {modal === "dump" && (
                  <div className={"space-y-3 font-hand"}>
                    <p className={"text-sm opacity-75"}>
                      {language === "zh"
                        ? "专注时突然冒出的念头先扔进这里，不切出、不打断计时，等结束再处理喵~"
                        : "Park sudden thoughts here without breaking focus—handle them after your timer!"}
                    </p>
                    <div className={"flex gap-2"}>
                      <input
                        type={"text"}
                        maxLength={80}
                        value={dumpInput}
                        onChange={(e) => setDumpInput(e.target.value)}
                        placeholder={language === "zh" ? "记下一闪而过的杂念或灵感..." : "Quick brain dump..."}
                        className={"flex-1 p-2.5 rounded-xl border-2 bg-transparent outline-none text-base"}
                        style={{ borderColor: theme.stroke }}
                        onKeyDown={(e) => e.key === "Enter" && addBrainDump()}
                      />
                      <button
                        onClick={addBrainDump}
                        className={"p-2.5 rounded-xl border-2"}
                        style={{ borderColor: theme.stroke }}
                        aria-label={language === "zh" ? "添加" : "Add"}
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                    <div className={"space-y-2 max-h-56 overflow-y-auto custom-scrollbar pr-1"}>
                      {brainDump.length === 0 ? (
                        <div className={"text-center opacity-50 py-6 text-base"}>
                          {language === "zh" ? "脑袋清清爽爽，还没有暂存杂念 ✨" : "Clear mind—no parked thoughts yet ✨"}
                        </div>
                      ) : (
                        brainDump.map((item) => (
                          <div
                            key={item.id}
                            className={"flex items-center justify-between gap-2 p-2.5 rounded-xl border bg-black/5"}
                            style={{ borderColor: theme.stroke, opacity: item.done ? 0.5 : 1 }}
                          >
                            <button
                              onClick={() => {
                                hapticTap();
                                setBrainDump((prev) =>
                                  prev.map((x) =>
                                    x.id === item.id ? { ...x, done: !x.done } : x,
                                  ),
                                );
                              }}
                              className={`flex-1 text-left text-base ${item.done ? "line-through" : ""}`}
                            >
                              {item.done ? "☑ " : "☐ "}
                              {item.text}
                            </button>
                            <button
                              onClick={() => {
                                hapticTap();
                                setBrainDump((prev) => prev.filter((x) => x.id !== item.id));
                              }}
                              className={"opacity-60 hover:opacity-100 p-1"}
                              aria-label={language === "zh" ? "删除" : "Delete"}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
                {modal === "ai" && (
                  <div className={"flex flex-col"} style={{ minHeight: "360px", maxHeight: "58vh" }}>
                    <div className={"flex items-center justify-between mb-3"}>
                      <button
                        type={"button"}
                        className={"cf-chip font-hand text-xs"}
                        style={{
                          padding: "4px 10px",
                          backgroundColor: apiConfig.enabled
                            ? "rgba(156, 204, 101, 0.2)"
                            : theme.surface,
                          borderColor: apiConfig.enabled
                            ? "rgba(156, 204, 101, 0.45)"
                            : theme.surfaceBorder,
                        }}
                        onClick={() => {
                          setSettingsTab("ai");
                          setModal("settings");
                        }}
                      >
                        {language === "zh"
                          ? apiConfig.enabled
                            ? "✨ 大模型模式 · 设置"
                            : "🐾 本地猫语 · 配置 API"
                          : apiConfig.enabled
                            ? "✨ AI Mode · Settings"
                            : "🐾 Local · Setup API"}
                      </button>
                      {chatHistory.length > 0 && (
                        <button
                          type={"button"}
                          onClick={() => {
                            hapticTap();
                            setChatHistory([]);
                          }}
                          className={"flex items-center gap-1 font-hand text-xs opacity-65 hover:opacity-100 px-2 py-1 rounded-full"}
                        >
                          <Trash2 size={13} />
                          {language === "zh" ? "清空" : "Clear"}
                        </button>
                      )}
                    </div>
                    <div
                      className={
                        "flex-1 rounded-2xl p-3 mb-3 overflow-y-auto custom-scrollbar flex flex-col gap-3 font-hand text-base"
                      }
                      style={{
                        minHeight: "180px",
                        backgroundColor: themeId === "light" ? "rgba(0,0,0,0.035)" : "rgba(0,0,0,0.16)",
                        border: `1px solid ${theme.surfaceBorder}`,
                      }}
                    >
                      {chatHistory.length > 0 ? (
                        <>
                          {chatHistory.map((m) => (
                            <div
                              key={m.id}
                              className={
                                m.role === "user"
                                  ? "cf-chat-bubble-user"
                                  : "cf-chat-bubble-cat"
                              }
                              style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                            >
                              {m.role === "cat" ? (
                                <div className={"flex items-start gap-2"}>
                                  <div
                                    className={"w-8 h-8 rounded-full flex-none mt-0.5 p-0.5"}
                                    style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
                                  >
                                    {Artwork.cat(theme.stroke, activeCatObj.color, {
                                      catId,
                                      preview: true,
                                    })}
                                  </div>
                                  <div className={"flex-1 min-w-0"}>
                                    <div>{m.text}</div>
                                    {Array.isArray(m.actions) && m.actions.length > 0 && (
                                      <div
                                        className={"mt-2.5"}
                                        style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}
                                      >
                                        {m.actions.map((act, idx) => (
                                          <button
                                            key={idx}
                                            onClick={() => executeCoachAction(act)}
                                            className={"cf-chip font-hand font-bold"}
                                            style={{
                                              borderColor: "#FFE082",
                                              backgroundColor: "rgba(255, 224, 130, 0.2)",
                                              fontSize: "12px",
                                            }}
                                          >
                                            {act.label}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                m.text
                              )}
                            </div>
                          ))}
                          {tipLoading && (
                            <div className={"cf-chat-bubble-cat flex items-center gap-2 opacity-85"}>
                              <div className={"w-7 h-7 rounded-full flex-none"}>
                                {Artwork.cat(theme.stroke, activeCatObj.color, {
                                  catId,
                                  preview: true,
                                })}
                              </div>
                              <LoaderCircle size={15} className={"animate-spin"} />
                              <span>{language === "zh" ? `${activeCatObj.nameZh}正在组织猫语...` : `${activeCatObj.nameEn} is purring up a tip...`}</span>
                            </div>
                          )}
                          <div ref={chatEndRef} />
                        </>
                      ) : (
                        <div className={"text-center my-auto px-2 py-3 flex flex-col items-center"}>
                          <div className={"w-16 h-16 mb-2 cf-cat-idle"}>
                            {Artwork.cat(theme.stroke, activeCatObj.color, {
                              catId,
                              preview: true,
                            })}
                          </div>
                          <div className={"font-bold text-base mb-1"}>
                            {language === "zh"
                              ? `嗨！我是${coachName} 🐾`
                              : `Meow! I'm ${coachName} 🐾`}
                          </div>
                          <div className={"text-sm opacity-75"}>
                            {language === "zh"
                              ? "累了、拖延了或想拆解任务？告诉我，我直接帮你安排好~"
                              : "Tired, stuck, or need a focus plan? Tell me and I'll set it up in 1 tap!"}
                          </div>
                        </div>
                      )}
                    </div>
                    <div
                      className={"mb-3"}
                      style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}
                    >
                      {(QUICK_PROMPTS[language] || QUICK_PROMPTS.zh).map((q) => (
                        <button
                          key={q}
                          onClick={() => suggestFocus(q)}
                          disabled={tipLoading}
                          className={"cf-chip font-hand"}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                    <div
                      className={"flex items-center gap-2 rounded-full"}
                      style={{
                        padding: "4px 5px 4px 14px",
                        backgroundColor: themeId === "light" ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.09)",
                        border: `1px solid ${theme.surfaceBorder}`,
                      }}
                    >
                      <input
                        type={"text"}
                        value={task}
                        onChange={(A) => setTask(A.target.value)}
                        placeholder={text.aiPlaceholder}
                        className={"flex-1 py-2 font-hand bg-transparent outline-none text-base"}
                        onKeyDown={(A) => A.key === "Enter" && suggestFocus()}
                      />
                      <button
                        type={"button"}
                        onClick={() => suggestFocus()}
                        disabled={tipLoading}
                        className={"flex items-center justify-center rounded-full active:scale-90 transition-transform disabled:opacity-40"}
                        style={{
                          width: "36px",
                          height: "36px",
                          backgroundColor: "#F7C948",
                          color: "#2A2416",
                        }}
                      >
                        {tipLoading ? (
                          <LoaderCircle size={18} className={"animate-spin"} />
                        ) : (
                          <Send size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                )}
                {modal === "stats" && (
                  <div className={"text-center"} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className={"cf-glass-card"} style={{ padding: "18px" }}>
                      <div className={"text-xs opacity-70 mb-1 font-hand"}>
                        {text.totalFocus}
                      </div>
                      <div className={"text-4xl font-bold font-hand"}>
                        {totalMinutes}{" "}
                        <span className={"text-base font-normal opacity-75"}>{text.minutes}</span>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px" }}>
                      <div className={"cf-glass-card"} style={{ padding: "14px" }}>
                        <div className={"text-2xl font-bold font-hand"}>
                          {todayMinutes}{" "}
                          <span className={"text-sm font-normal opacity-75"}>{text.minutes}</span>
                        </div>
                        <div className={"text-xs opacity-70 font-hand mt-1"}>
                          {language === "zh" ? "今日专注" : "Today"}
                        </div>
                      </div>
                      <div className={"cf-glass-card"} style={{ padding: "14px" }}>
                        <div className={"text-2xl font-bold font-hand"}>
                          {`🔥 ${streakDays}`}
                        </div>
                        <div className={"text-xs opacity-70 font-hand mt-1"}>
                          {language === "zh" ? "连续打卡天数" : "Day streak"}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px" }}>
                      <div className={"cf-glass-card"} style={{ padding: "14px" }}>
                        <div className={"text-2xl font-bold font-hand"}>
                          {`💧 ${todayWater}ml`}
                        </div>
                        <div className={"text-xs opacity-70 font-hand mt-1"}>
                          {language === "zh" ? `今日喝水 (${waterPct}%)` : `Water (${waterPct}%)`}
                        </div>
                      </div>
                      <div className={"cf-glass-card"} style={{ padding: "14px" }}>
                        <div className={"text-2xl font-bold font-hand"}>
                          {`🐈 ${owned.cats.length}/${catalog.cats.length}`}
                        </div>
                        <div className={"text-xs opacity-70 font-hand mt-1"}>
                          {language === "zh" ? "已解锁猫咪" : "Cats"}
                        </div>
                      </div>
                    </div>
                    <div className={"cf-glass-card"} style={{ padding: "16px" }}>
                      <div
                        className={
                          "text-sm opacity-70 mb-3 font-hand text-left"
                        }
                      >
                        {text.weekStats}
                      </div>
                      <div
                        className={"flex items-end justify-between gap-1.5"}
                        style={{ height: "136px" }}
                      >
                        {weekStats.map((item, index) => (
                          <div
                            className={"flex flex-col items-center flex-1"}
                            style={{ height: "100%", justifyContent: "flex-end" }}
                            key={index}
                          >
                            <div
                              className={"font-hand opacity-85 mb-1 whitespace-nowrap"}
                              style={{ fontSize: "10px", minHeight: "14px" }}
                            >
                              {item.minutes > 0 ? `${item.minutes}m` : ""}
                            </div>
                            <div
                              className={"w-full flex items-end justify-center"}
                              style={{ height: "86px" }}
                            >
                              <div
                                className={"w-full rounded-t-sm transition-all duration-500"}
                                style={{
                                  height: `${Math.max(item.percent, 8)}%`,
                                  backgroundColor:
                                    item.minutes > 0 ? theme.numColor : "currentColor",
                                  opacity: item.minutes > 0 ? 0.88 : 0.2,
                                  borderRadius: "6px 6px 2px 2px",
                                }}
                              />
                            </div>
                            <div
                              className={
                                "text-[10px] mt-1.5 font-hand opacity-75"
                              }
                            >
                              {item.day}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {modal === "collect" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <div
                      className={"cf-glass-card flex items-center justify-between font-hand text-base"}
                      style={{ padding: "11px 16px" }}
                    >
                      <span className={"opacity-80"}>
                        {language === "zh" ? "总收集进度" : "Collection"}
                      </span>
                      <span className={"font-bold text-lg"}>
                        {`${totalOwnedCount} / ${totalCatalogCount}`}
                      </span>
                    </div>
                    <div className={"cf-segmented"}>
                      {shopCategories.map((cat) => (
                        <button
                          key={cat.key}
                          type={"button"}
                          onClick={() => {
                            hapticTap();
                            setCollectTab(cat.key);
                          }}
                          className={"font-hand text-xs py-1.5 rounded-full transition-all"}
                          style={{
                            backgroundColor:
                              collectTab === cat.key
                                ? theme.accent
                                : "transparent",
                            color:
                              collectTab === cat.key
                                ? theme.accentText
                                : theme.mutedText,
                            fontWeight: collectTab === cat.key ? 700 : 400,
                          }}
                        >
                          {language === "zh" ? cat.labelZh : cat.labelEn}
                        </button>
                      ))}
                    </div>
                    <div className={"cf-shop-grid pt-1"}>
                      {catalog[collectTab].map((item) => {
                        const isOwned = owned[collectTab].includes(item.id);
                        const active = activeIdFor(collectTab) === item.id;
                        return (
                          <div
                            onClick={() => isOwned && equipItem(collectTab, item.id)}
                            className={"cf-shop-card"}
                            style={{
                              backgroundColor: isOwned
                                ? item.frame || "#FFF0A6"
                                : themeId === "dark"
                                  ? "rgba(255,255,255,0.08)"
                                  : "#DDD9D2",
                              border: active
                                ? `2.5px solid ${theme.coral || "#F4502A"}`
                                : "none",
                              borderRadius: "18px",
                              padding: "6px 6px 8px",
                              boxShadow: isOwned
                                ? "0 6px 14px rgba(20,20,20,0.12)"
                                : "none",
                              opacity: isOwned ? 1 : 0.65,
                              cursor: isOwned ? "pointer" : "default",
                            }}
                            key={item.id}
                          >
                            <div
                              style={{
                                width: "100%",
                                height: "64px",
                                borderRadius: "12px",
                                backgroundColor: isOwned ? "#FAF7F2" : "rgba(255,255,255,0.5)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                overflow: "hidden",
                                marginBottom: "6px",
                                filter: isOwned ? "none" : "grayscale(1)",
                              }}
                            >
                              <div
                                style={{
                                  width: "52px",
                                  height: "52px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                {isOwned ? (
                                  renderItemPreview(collectTab, item)
                                ) : (
                                  <Lock size={20} style={{ color: "#151515", opacity: 0.5 }} />
                                )}
                              </div>
                            </div>
                            <span
                              className={"font-hand text-xs font-bold text-center"}
                              style={{ color: isOwned ? "#151515" : theme.text }}
                            >
                              {language === "zh" ? item.nameZh : item.nameEn}
                            </span>
                            {active && (
                              <div
                                className={"absolute -top-2 -right-2 text-white rounded-full p-0.5 shadow"}
                                style={{ backgroundColor: theme.coral || "#F4502A" }}
                              >
                                <Check size={12} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {modal === "settings" && (
                  <div className={"font-hand"} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    {/* Clean 3-tab native segmented control */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                        gap: "4px",
                        padding: "4px",
                        borderRadius: "9999px",
                        background: "rgba(0, 0, 0, 0.16)",
                        border: "1px solid rgba(255, 255, 255, 0.08)",
                      }}
                    >
                      {[
                        { key: "general", zh: "🎨 外观", en: "🎨 Look" },
                        { key: "focus", zh: "⚙️ 专注", en: "⚙️ Focus" },
                        { key: "ai", zh: "🤖 AI与数据", en: "🤖 AI & Data" },
                      ].map((t) => (
                        <button
                          key={t.key}
                          type={"button"}
                          onClick={() => {
                            hapticTap();
                            setSettingsTab(t.key);
                          }}
                          className={"font-hand text-xs py-1.5 rounded-full transition-all"}
                          style={{
                            backgroundColor:
                              settingsTab === t.key ? theme.accent : "transparent",
                            color:
                              settingsTab === t.key ? theme.accentText : theme.mutedText,
                            fontWeight: settingsTab === t.key ? 700 : 400,
                          }}
                        >
                          {language === "zh" ? t.zh : t.en}
                        </button>
                      ))}
                    </div>

                    {settingsTab === "general" && (
                      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                        <div className={"cf-glass-card"} style={{ padding: "14px" }}>
                          <div className={"text-xs opacity-70 mb-3"}>
                            {text.theme}
                          </div>
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                              gap: "8px",
                            }}
                          >
                            {[
                              { id: "retro", zh: "橄榄纸", en: "Olive", bg: "#556B2F", dot: "#DCEDC8" },
                              { id: "dark", zh: "静谧夜", en: "Night", bg: "#121212", dot: "#D4E157" },
                              { id: "light", zh: "暖白纸", en: "Paper", bg: "#F0F0EB", dot: "#556B2F" },
                            ].map((item) => {
                              const active = themeId === item.id;
                              return (
                                <button
                                  key={item.id}
                                  type={"button"}
                                  onClick={() => {
                                    hapticTap();
                                    setThemeId(item.id);
                                  }}
                                  className={"flex flex-col items-center gap-1.5 rounded-2xl active:scale-95 transition-transform"}
                                  style={{
                                    padding: "10px 6px",
                                    backgroundColor: active
                                      ? "rgba(255, 255, 255, 0.14)"
                                      : "rgba(0, 0, 0, 0.08)",
                                    border: active
                                      ? "1.5px solid #9CCC65"
                                      : "1px solid transparent",
                                  }}
                                >
                                  <span
                                    className={"rounded-full flex items-center justify-center"}
                                    style={{
                                      width: "30px",
                                      height: "30px",
                                      backgroundColor: item.bg,
                                      border: "2px solid rgba(255,255,255,0.28)",
                                    }}
                                  >
                                    <span
                                      className={"rounded-full"}
                                      style={{
                                        width: "8px",
                                        height: "8px",
                                        backgroundColor: item.dot,
                                      }}
                                    />
                                  </span>
                                  <span className={"text-xs font-bold"}>
                                    {language === "zh" ? item.zh : item.en}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className={"cf-glass-card"} style={{ padding: "14px" }}>
                          <div className={"text-xs opacity-70 mb-2.5"}>
                            {text.language}
                          </div>
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                              gap: "8px",
                            }}
                          >
                            {[
                              { id: "zh", label: "简体中文" },
                              { id: "en", label: "English" },
                            ].map((lang) => (
                              <button
                                key={lang.id}
                                type={"button"}
                                onClick={() => {
                                  hapticTap();
                                  setLanguage(lang.id);
                                }}
                                className={"py-2 rounded-full text-sm font-bold active:scale-95 transition-transform"}
                                style={{
                                  backgroundColor:
                                    language === lang.id
                                      ? theme.accent
                                      : "rgba(0, 0, 0, 0.1)",
                                  color:
                                    language === lang.id
                                      ? theme.accentText
                                      : theme.text,
                                }}
                              >
                                {lang.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {settingsTab === "focus" && (
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {[
                          {
                            on: soundEnabled,
                            toggle: () => setSoundEnabled((v) => !v),
                            icon: soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />,
                            title: language === "zh" ? "完成提示音与音效" : "Completion chime & sounds",
                          },
                          {
                            on: strictMode,
                            toggle: () => setStrictMode((v) => !v),
                            icon: <Shield size={17} />,
                            title: language === "zh" ? "严格模式（切出暂停）" : "Strict mode",
                            desc:
                              language === "zh"
                                ? "锁屏继续、来电宽容暂停，切其他应用暂停"
                                : "Counts while locked; pauses on other apps",
                          },
                          {
                            on: lowStimMode,
                            toggle: () => setLowStimMode((v) => !v),
                            icon: <EyeOff size={17} />,
                            title: language === "zh" ? "低刺激专注（ADHD 友好）" : "Low-stim focus",
                            desc:
                              language === "zh"
                                ? "专注时柔化淡出周边元素，减少视觉干扰"
                                : "Softly dims peripheral elements while focusing",
                          },
                          {
                            on: keepAwake,
                            toggle: () => setKeepAwake((v) => !v),
                            icon: <Sun size={17} />,
                            title: language === "zh" ? "专注时保持屏幕常亮" : "Keep screen awake",
                          },
                        ].map((row, idx) => (
                          <button
                            key={idx}
                            type={"button"}
                            onClick={() => {
                              hapticTap();
                              row.toggle();
                            }}
                            className={"cf-glass-card flex items-center justify-between font-hand text-base text-left active:scale-[0.98] transition-transform"}
                            style={{ padding: "12px 14px" }}
                          >
                            <span className={"flex flex-col flex-1 pr-3"}>
                              <span className={"flex items-center gap-2 font-bold"}>
                                {row.icon}
                                {row.title}
                              </span>
                              {row.desc && (
                                <span className={"text-xs opacity-65 mt-0.5"}>
                                  {row.desc}
                                </span>
                              )}
                            </span>
                            <span
                              className={"flex-none rounded-full transition-colors relative"}
                              style={{
                                width: "42px",
                                height: "24px",
                                backgroundColor: row.on ? "#8BC34A" : "rgba(128,128,128,0.32)",
                              }}
                            >
                              <span
                                style={{
                                  position: "absolute",
                                  top: "3px",
                                  left: row.on ? "21px" : "3px",
                                  width: "18px",
                                  height: "18px",
                                  borderRadius: "9999px",
                                  backgroundColor: "#FFFFFF",
                                  boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
                                  transition: "left 0.18s ease",
                                }}
                              />
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {settingsTab === "ai" && (
                      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                        <ApiSettings
                          config={apiConfig}
                          setConfig={setApiConfig}
                          remember={rememberKey}
                          setRemember={setRememberKey}
                          language={language}
                        />
                        <div className={"cf-glass-card"} style={{ padding: "14px" }}>
                          <div className={"text-xs opacity-70 mb-2.5"}>
                            {language === "zh" ? "本机数据与备份" : text.backup}
                          </div>
                          <div className={"grid grid-cols-2 gap-2.5"}>
                            <button
                              type={"button"}
                              onClick={exportBackup}
                              className={"flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-bold active:scale-95 transition-transform"}
                              style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
                            >
                              <Save size={15} /> {text.export}
                            </button>
                            <div className={"relative"}>
                              <input
                                type={"file"}
                                accept={".json"}
                                onChange={importBackup}
                                ref={fileInput}
                                className={"absolute inset-0 w-full h-full opacity-0 cursor-pointer"}
                              />
                              <button
                                type={"button"}
                                className={"w-full flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-bold active:scale-95 transition-transform"}
                                style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
                              >
                                <Upload size={15} /> {text.import}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {modal === "timer" && (
                  <div className={"flex flex-col gap-4"}>
                    <div className={"grid grid-cols-2 gap-3"}>
                      {[5, 10, 25, 45, 60].map((item) => (
                        <button
                          type={"button"}
                          onClick={() => {
                            hapticTap();
                            setMode("focus");
                            setDuration(item);
                            setRemaining(item * 60);
                            setModal(null);
                          }}
                          className={"cf-glass-card py-3.5 px-3 font-hand text-lg font-bold active:scale-95 transition-transform"}
                          style={{
                            backgroundColor:
                              duration === item
                                ? "rgba(156, 204, 101, 0.28)"
                                : undefined,
                            borderColor:
                              duration === item
                                ? "rgba(156, 204, 101, 0.7)"
                                : undefined,
                          }}
                          key={item}
                        >
                          {item === 5
                            ? language === "zh"
                              ? "⚡ 5 分钟 · 起步"
                              : "⚡ 5m · Quick"
                            : `${item} ${text.minutes}`}
                        </button>
                      ))}
                    </div>
                    <div className={"cf-glass-card p-3.5"}>
                      <label className={"block font-hand text-sm mb-2 opacity-75"}>
                        {text.customTime} ({text.minutes})
                      </label>
                      <div className={"flex gap-2"}>
                        <input
                          type={"number"}
                          min={"1"}
                          max={"999"}
                          value={customDuration}
                          onChange={(A) => setCustomDuration(A.target.value)}
                          className={"flex-1 p-2 rounded-full font-hand bg-black/15 outline-none text-center text-lg"}
                        />
                        <button
                          type={"button"}
                          onClick={() => {
                            const A = parseInt(customDuration);
                            Number.isInteger(A) &&
                              A >= 1 &&
                              A <= 999 &&
                              (setDuration(A), setModal(null));
                          }}
                          className={"px-6 rounded-full font-hand font-bold active:scale-95 transition-transform"}
                          style={{
                            backgroundColor: theme.accent,
                            color: theme.accentText,
                          }}
                        >
                          {text.set}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {modal === "shop" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <div
                      className={"cf-glass-card flex items-center justify-between font-hand text-base"}
                      style={{ padding: "11px 16px" }}
                    >
                      <span className={"opacity-80"}>
                        {language === "zh" ? "鱼干余额" : "Fish balance"}
                      </span>
                      <div className={"flex items-center gap-3"}>
                        <span className={"font-bold text-xl"}>{`🐟 ${fish}`}</span>
                        <button
                          type={"button"}
                          onClick={() => {
                            hapticTap();
                            setModal("collect");
                          }}
                          className={"text-xs font-bold rounded-full active:scale-95 transition-transform"}
                          style={{
                            padding: "5px 11px",
                            backgroundColor: "rgba(255, 255, 255, 0.14)",
                            color: theme.text,
                          }}
                        >
                          {language === "zh" ? "📖 图鉴" : "📖 Album"}
                        </button>
                      </div>
                    </div>
                    <div className={"cf-segmented"}>
                      {shopCategories.map((cat) => (
                        <button
                          key={cat.key}
                          type={"button"}
                          onClick={() => {
                            hapticTap();
                            setShopTab(cat.key);
                          }}
                          className={"font-hand text-xs py-1.5 rounded-full transition-all"}
                          style={{
                            backgroundColor:
                              shopTab === cat.key
                                ? theme.accent
                                : "transparent",
                            color:
                              shopTab === cat.key
                                ? theme.accentText
                                : theme.mutedText,
                            fontWeight: shopTab === cat.key ? 700 : 400,
                          }}
                        >
                          {language === "zh" ? cat.labelZh : cat.labelEn}
                        </button>
                      ))}
                    </div>
                    <div className={"cf-shop-grid pt-1 pb-2"}>
                      {catalog[shopTab].map((item) => {
                        const isOwned = owned[shopTab].includes(item.id);
                        const active = activeIdFor(shopTab) === item.id;
                        return (
                          <div
                            onClick={() => selectItem(shopTab, item)}
                            className={"cf-shop-card"}
                            style={{
                              backgroundColor: item.frame || "#FFF0A6",
                              border: active
                                ? `2.5px solid ${theme.coral || "#F4502A"}`
                                : "none",
                              borderRadius: "18px",
                              padding: "6px 6px 8px",
                              boxShadow: "0 6px 14px rgba(20,20,20,0.12)",
                              opacity: isOwned ? 1 : 0.9,
                            }}
                            key={item.id}
                          >
                            <div
                              style={{
                                width: "100%",
                                height: "64px",
                                borderRadius: "12px",
                                backgroundColor: "#FAF7F2",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                overflow: "hidden",
                                marginBottom: "6px",
                              }}
                            >
                              <div
                                style={{
                                  width: "52px",
                                  height: "52px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                {renderItemPreview(shopTab, item)}
                              </div>
                            </div>
                            <span
                              className={"font-hand text-xs font-bold text-center"}
                              style={{ color: "#151515" }}
                            >
                              {language === "zh" ? item.nameZh : item.nameEn}
                            </span>
                            {!isOwned && (
                              <div
                                className={"cf-price-badge font-hand"}
                                style={{
                                  backgroundColor: "#141414",
                                  color: "#FFFFFF",
                                  border: "none",
                                }}
                              >
                                {text.price}
                                {item.price}
                              </div>
                            )}
                            {isOwned && active && (
                              <div
                                className={"absolute -top-2 -right-2 text-white rounded-full p-0.5 shadow"}
                                style={{ backgroundColor: theme.coral || "#F4502A" }}
                              >
                                <Check size={12} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {modal === "finish" && (
                  <div className={"text-center space-y-4 relative overflow-hidden py-2"}>
                    {/* Celebration confetti & fish shower */}
                    <div className={"absolute inset-0 pointer-events-none overflow-hidden"}>
                      {["🐟", "✨", "🎉", "🐾", "⭐", "🐟", "✨"].map((icon, i) => (
                        <span
                          key={i}
                          className={"cf-confetti-piece"}
                          style={{
                            left: `${10 + i * 13}%`,
                            animationDelay: `${i * 0.14}s`,
                          }}
                        >
                          {icon}
                        </span>
                      ))}
                    </div>
                    <div
                      className={"text-6xl mb-2 relative z-10"}
                    >{`🐟 +${lastReward || Math.max(5, Math.floor(duration / 2))}`}</div>
                    <p className={"font-hand text-lg opacity-80"}>
                      {language === "zh"
                        ? "太棒了！猫咪为你准备好了小鱼干，休息 5 分钟再继续吧~"
                        : "Awesome job! Your cat brought you fish. Take a 5-minute break?"}
                    </p>
                    <div className={"flex flex-col gap-3 pt-2 relative z-10"}>
                      <button
                        onClick={() => addWater(200, DRINK_TYPES[0])}
                        className={
                          "w-full flex items-center justify-center gap-2 px-6 py-3 rounded-full font-hand text-lg font-bold transition-transform active:scale-95"
                        }
                        style={{
                          backgroundColor: "rgba(91, 182, 250, 0.2)",
                          color: theme.text,
                          border: `1.5px solid rgba(91, 182, 250, 0.55)`,
                        }}
                      >
                        <Droplets size={18} style={{ color: "#3B9DF5" }} />
                        {language === "zh"
                          ? `趁休息喝一口水 (+200ml · ${waterPct}%)`
                          : `Take a sip (+200ml · ${waterPct}%)`}
                      </button>
                      <button
                        onClick={startMicroFocus}
                        className={
                          "w-full flex items-center justify-center gap-2 px-6 py-3 rounded-full border-2 font-hand text-xl font-bold hover:bg-black/10 transition-colors"
                        }
                        style={{
                          borderColor: theme.stroke,
                          backgroundColor: "rgba(212, 225, 87, 0.18)",
                        }}
                      >
                        <Zap size={18} className={"text-yellow-500"} />
                        {language === "zh"
                          ? "趁热打铁，再专注 5 分钟"
                          : "In flow? +5 min focus"}
                      </button>
                      <button
                        onClick={startBreak}
                        className={
                          "w-full flex items-center justify-center gap-2 px-6 py-3 rounded-full border-2 font-hand text-xl font-bold hover:bg-black/10 transition-colors"
                        }
                        style={{
                          borderColor: theme.stroke,
                          backgroundColor: "rgba(128,128,128,0.12)",
                        }}
                      >
                        <Coffee size={20} />
                        {language === "zh"
                          ? "开始 5 分钟休息"
                          : "Start 5m break"}
                      </button>
                      <button
                        onClick={() => {
                          setModal(null);
                          setMode("focus");
                          setRemaining(duration * 60);
                        }}
                        className={
                          "w-full px-6 py-2.5 rounded-full border-2 font-hand text-lg opacity-80 hover:opacity-100 transition-opacity"
                        }
                        style={{
                          borderColor: theme.stroke,
                        }}
                      >
                        {language === "zh"
                          ? "先不休息，回到专注"
                          : "Back to focus"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
