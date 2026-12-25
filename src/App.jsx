import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  Feather,
  Settings,
  Plus,
  FolderPlus,
  Folder,
  ChevronRight,
  Trash2,
  Bold,
  Heading,
  List,
  Quote,
  AlignRight,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Mic,
  FileDown,
  BookOpen,
  Palette,
  Archive,
  Lock,
  Unlock,
  X,
  Check,
  Download,
  Upload,
  Minus,
  Camera,
  Video,
  RefreshCw,
} from 'lucide-react';

// ============================================================================
// 1. تهيئة Firebase (تعمل تلقائيًا عند توفر إعدادات حقيقية أو محليًا بأمان)
// ============================================================================
const rawFirebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? (() => {
        try {
          return JSON.parse(__firebase_config);
        } catch {
          return null;
        }
      })()
    : null;

const isFirebaseConfigured = Boolean(
  rawFirebaseConfig &&
    rawFirebaseConfig.apiKey &&
    rawFirebaseConfig.apiKey !== 'demo'
);

const app = isFirebaseConfigured ? initializeApp(rawFirebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'yawmiyat-khawatir-app';

const LOCAL_STORAGE_KEYS = {
  notes: `${appId}_notes`,
  folders: `${appId}_folders`,
  settings: `${appId}_settings`,
};

// ============================================================================
// 2. الثوابت والتصميمات
// ============================================================================
const FONTS = [
  { id: 'ruqaa', label: 'رقعة', family: "'Aref Ruqaa', 'DecoType Naskh', cursive", letterSpacing: '0.4px', lineHeightFactor: 2.55 },
  { id: 'amiri', label: 'أميري', family: "'Amiri', 'Traditional Arabic', serif", letterSpacing: '0px', lineHeightFactor: 2.15 },
  { id: 'reem_kufi', label: 'ريم كوفي', family: "'Reem Kufi', 'Cairo', sans-serif", letterSpacing: '0.2px', lineHeightFactor: 2.1 },
  { id: 'plex_arabic', label: 'بلكس عربي', family: "'IBM Plex Sans Arabic', 'Tahoma', sans-serif", letterSpacing: '0px', lineHeightFactor: 1.95 },
  { id: 'latin_serif', label: 'لاتيني سيريف', family: "'Lora', 'Amiri', Georgia, serif", letterSpacing: '0.2px', lineHeightFactor: 1.9 },
  { id: 'latin_sans', label: 'لاتيني سانس', family: "'Inter', 'IBM Plex Sans Arabic', sans-serif", letterSpacing: '0.3px', lineHeightFactor: 1.85 },
];

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Aref+Ruqaa:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Lora:wght@400;600;700&family=Reem+Kufi:wght@400;600;700&display=swap';

const THEMES = [
  { id: 'light', label: 'فاتح', bg: '#F7F6F2', surface: '#FFFFFF', surface2: '#EFECE6', text: '#1E1D1B', muted: '#6E6A63', border: '#E5E1D8', accent: '#232220', isDark: false },
  { id: 'warm', label: 'دافئ', bg: '#F7F2E7', surface: '#FFFDF8', surface2: '#EDE4D3', text: '#2A221B', muted: '#75675A', border: '#E3D7C3', accent: '#5A3E28', isDark: false },
  { id: 'gray', label: 'رمادي', bg: '#EFEFEF', surface: '#FAFAFA', surface2: '#E1E1E1', text: '#222222', muted: '#666666', border: '#D4D4D4', accent: '#333333', isDark: false },
  { id: 'green', label: 'أخضر', bg: '#EFF5F0', surface: '#FAFDFB', surface2: '#DCE9DF', text: '#1B2D22', muted: '#556E5E', border: '#C9DBD0', accent: '#24523A', isDark: false },
  { id: 'olive', label: 'زيتوني', bg: '#F2F3EA', surface: '#FCFCF7', surface2: '#E2E4D1', text: '#2B2E1E', muted: '#666B50', border: '#D2D5BD', accent: '#4E572C', isDark: false },
  { id: 'pink', label: 'وردي', bg: '#FAF0F3', surface: '#FFFBFD', surface2: '#F0DCE3', text: '#331E26', muted: '#7A5463', border: '#E6CCD5', accent: '#7A2E4D', isDark: false },
  { id: 'purple', label: 'بنفسجي', bg: '#F3F0FA', surface: '#FCFBFD', surface2: '#E2DAF2', text: '#251D36', muted: '#61547A', border: '#D3C9E8', accent: '#4C337A', isDark: false },
  { id: 'slate', label: 'رمادي داكن', bg: '#1D2026', surface: '#262A32', surface2: '#323742', text: '#ECEEF2', muted: '#9BA2B0', border: '#383E4A', accent: '#D6DBE5', isDark: true },
  { id: 'night', label: 'ليلي', bg: '#121214', surface: '#1A1A1E', surface2: '#25252B', text: '#F2F2F5', muted: '#9A9AA3', border: '#2D2D35', accent: '#FFFFFF', isDark: true },
];

const PAPER_STYLES = [
  { id: 'ruled', label: 'مسطّر' },
  { id: 'wide', label: 'واسع' },
  { id: 'margins', label: 'هوامش' },
  { id: 'grid', label: 'مربعات' },
  { id: 'grid_large', label: 'كبير' },
  { id: 'dotted', label: 'نقاط' },
  { id: 'literary', label: 'أدبي' },
  { id: 'artist', label: 'فني' },
  { id: 'realistic', label: 'واقعي' },
  { id: 'blank', label: 'سادة' },
];

const PAPER_COLORS = [null, '#FFFDF7', '#FAF3E3', '#F5EFE6', '#EEF3EF', '#E8E4DC'];
const INK_COLORS = [null, '#1E1D1B', '#3B261C', '#1A2E4C', '#1E3A2F', '#5C1D24', '#3D3D3D'];

const DEFAULT_NOTE_STYLE = {
  layoutMode: 'infinite',
  paperStyle: 'ruled',
  paperColor: null,
  inkColor: null,
  fontId: 'ruqaa',
  fontSize: 16,
};

const TEMPLATES = [
  { id: 'daily_journal', label: 'يوميات', content: 'النهارده\n\n\nاللي شغل بالي\n\n\nشاكر له\n\n' },
  { id: 'video_ideas', label: 'أفكار فيديو', content: 'الفكرة\n\n\nمثال\n\n\nسؤال\n\n' },
];

function getPaperBackground(paperStyle, isDark, fontSize = 16, lineHeightFactor = 2.0) {
  const lineColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(30,29,27,0.09)';
  const marginColor = isDark ? 'rgba(220,120,120,0.22)' : 'rgba(195,90,90,0.25)';
  const computedLineHeight = Math.max(34, Math.round(fontSize * lineHeightFactor));

  switch (paperStyle) {
    case 'ruled':
      return { backgroundImage: `linear-gradient(transparent calc(100% - 1px), ${lineColor} 1px)`, backgroundSize: `100% ${computedLineHeight}px`, lineHeight: `${computedLineHeight}px` };
    case 'wide':
      return { backgroundImage: `linear-gradient(transparent calc(100% - 1px), ${lineColor} 1px)`, backgroundSize: `100% ${Math.max(46, computedLineHeight + 12)}px`, lineHeight: `${Math.max(46, computedLineHeight + 12)}px` };
    case 'margins':
      return { backgroundImage: `linear-gradient(to left, transparent 52px, ${marginColor} 52px, ${marginColor} 53px, transparent 53px), linear-gradient(transparent calc(100% - 1px), ${lineColor} 1px)`, backgroundSize: `100% 100%, 100% ${computedLineHeight}px`, lineHeight: `${computedLineHeight}px`, paddingRight: '68px' };
    case 'grid':
      return { backgroundImage: `linear-gradient(${lineColor} 1px, transparent 1px), linear-gradient(90deg, ${lineColor} 1px, transparent 1px)`, backgroundSize: '22px 22px', lineHeight: `${computedLineHeight}px` };
    case 'grid_large':
      return { backgroundImage: `linear-gradient(${lineColor} 1px, transparent 1px), linear-gradient(90deg, ${lineColor} 1px, transparent 1px)`, backgroundSize: '36px 36px', lineHeight: `${Math.max(38, computedLineHeight)}px` };
    case 'dotted':
      return { backgroundImage: `radial-gradient(${isDark ? 'rgba(255,255,255,0.18)' : 'rgba(30,29,27,0.2)'} 1.2px, transparent 1.2px)`, backgroundSize: '24px 24px', lineHeight: `${computedLineHeight}px` };
    case 'literary':
      return { border: `1.5px double ${isDark ? 'rgba(255,255,255,0.18)' : 'rgba(60,50,40,0.25)'}`, lineHeight: `${computedLineHeight}px` };
    case 'artist':
      return { backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 10px, ${isDark ? 'rgba(255,255,255,0.015)' : 'rgba(0,0,0,0.015)'} 10px, ${isDark ? 'rgba(255,255,255,0.015)' : 'rgba(0,0,0,0.015)'} 20px)`, lineHeight: `${computedLineHeight}px` };
    case 'realistic':
      return { backgroundImage: `linear-gradient(to left, rgba(0,0,0,0.04), transparent 18px), linear-gradient(transparent calc(100% - 1px), ${lineColor} 1px)`, backgroundSize: `100% 100%, 100% ${computedLineHeight}px`, lineHeight: `${computedLineHeight}px` };
    case 'blank':
    default:
      return { lineHeight: `${computedLineHeight}px` };
  }
}

function getArabicDates(date = new Date()) {
  const greg = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  let hijri = '';
  try {
    hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  } catch {
    hijri = '';
  }
  const shortGreg = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(date);
  const weekday = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(date);
  return { greg, hijri, shortGreg, weekday };
}

function countWords(text = '') {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

async function hashPin(pin) {
  const enc = new TextEncoder().encode(`yawmiyat_khawatir_${pin}_salt`);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ============================================================================
// 3. المكوّن الرئيسي App
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState('syncing');

  const [notes, setNotes] = useState([]);
  const [folders, setFolders] = useState([]);
  const [settings, setSettings] = useState({ themeId: 'light', listLayout: 'cards', pinHash: null });

  const [isUnlocked, setIsUnlocked] = useState(true);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeView, setActiveView] = useState('home');
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [activeFolderId, setActiveFolderId] = useState('all');
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [toolsExpanded, setToolsExpanded] = useState(false);

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showStyleSheet, setShowStyleSheet] = useState(false);
  const [showFontPicker, setShowFontPicker] = useState(false);
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [showPinSetupModal, setShowPinSetupModal] = useState(false);
  const [pinSetupValue, setPinSetupValue] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [isSyncingNow, setIsSyncingNow] = useState(false);

  const fileInputRef = useRef(null);
  const cameraPhotoInputRef = useRef(null);
  const cameraVideoInputRef = useRef(null);
  const audioFileInputRef = useRef(null);
  const importInputRef = useRef(null);
  const textareaRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.getElementById('sawanih-google-fonts')) return;
    const link = document.createElement('link');
    link.id = 'sawanih-google-fonts';
    link.rel = 'stylesheet';
    link.href = GOOGLE_FONTS_HREF;
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      try {
        const savedNotes = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.notes) || '[]');
        const savedFolders = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.folders) || '[]');
        const savedSettings = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.settings) || 'null');
        if (Array.isArray(savedNotes)) setNotes(savedNotes);
        if (Array.isArray(savedFolders)) setFolders(savedFolders);
        if (savedSettings && typeof savedSettings === 'object') {
          setSettings((prev) => ({ ...prev, ...savedSettings }));
          if (savedSettings.pinHash) setIsUnlocked(false);
        }
      } catch (err) {
        console.error('Local load error:', err);
      }
      setSyncStatus('offline');
      setAuthReady(true);
      return;
    }

    let active = true;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth init error:', err);
        if (active) setSyncStatus('offline');
      }
    };
    initAuth();

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      if (!active) return;
      setUser(currentUser);
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubAuth();
    };
  }, []);

  useEffect(() => {
    if (!authReady || !isFirebaseConfigured || !db || !user) return;
    setSyncStatus('syncing');

    const notesRef = collection(db, 'artifacts', appId, 'users', user.uid, 'notes');
    const foldersRef = collection(db, 'artifacts', appId, 'users', user.uid, 'folders');
    const settingsDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'meta', 'settings');

    const unsubNotes = onSnapshot(notesRef, (snap) => {
      setNotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setSyncStatus('synced');
    }, () => setSyncStatus('offline'));

    const unsubFolders = onSnapshot(foldersRef, (snap) => {
      setFolders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubSettings = onSnapshot(settingsDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setSettings((prev) => ({ ...prev, ...data }));
        if (data.pinHash) setIsUnlocked(false);
      }
    });

    return () => {
      unsubNotes();
      unsubFolders();
      unsubSettings();
    };
  }, [authReady, user]);

  const saveNote = async (note) => {
    setNotes((prev) => {
      const idx = prev.findIndex((n) => n.id === note.id);
      const next = idx >= 0 ? prev.map((n, i) => (i === idx ? note : n)) : [note, ...prev];
      if (!isFirebaseConfigured) {
        try { localStorage.setItem(LOCAL_STORAGE_KEYS.notes, JSON.stringify(next)); } catch {}
      }
      return next;
    });
    if (!isFirebaseConfigured || !db || !user) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'notes', note.id), note);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('offline');
    }
  };

  const deleteNotePermanently = async (noteId) => {
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== noteId);
      if (!isFirebaseConfigured) {
        try { localStorage.setItem(LOCAL_STORAGE_KEYS.notes, JSON.stringify(next)); } catch {}
      }
      return next;
    });
    if (!isFirebaseConfigured || !db || !user) {
      showToast('تم حذف الخاطرة نهائيًا');
      return;
    }
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'notes', noteId));
      showToast('تم حذف الخاطرة نهائيًا');
    } catch {}
  };

  const saveFolder = async (folder) => {
    setFolders((prev) => {
      const next = [...prev, folder];
      if (!isFirebaseConfigured) {
        try { localStorage.setItem(LOCAL_STORAGE_KEYS.folders, JSON.stringify(next)); } catch {}
      }
      return next;
    });
    if (!isFirebaseConfigured || !db || !user) {
      showToast('تم إنشاء المجلد');
      return;
    }
    try {
      await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'folders', folder.id), folder);
      showToast('تم إنشاء المجلد');
    } catch {}
  };

  const updateSettings = async (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    if (!isFirebaseConfigured || !db || !user) {
      try { localStorage.setItem(LOCAL_STORAGE_KEYS.settings, JSON.stringify(next)); } catch {}
      return;
    }
    try {
      await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'meta', 'settings'), next);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('offline');
    }
  };

  const handleManualSync = async () => {
    setIsSyncingNow(true);
    setSyncStatus('syncing');
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.notes, JSON.stringify(notes));
      localStorage.setItem(LOCAL_STORAGE_KEYS.folders, JSON.stringify(folders));
      localStorage.setItem(LOCAL_STORAGE_KEYS.settings, JSON.stringify(settings));

      if (isFirebaseConfigured && db && user) {
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'meta', 'settings'), settings);
        for (const f of folders) {
          await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'folders', f.id), f);
        }
        for (const n of notes) {
          await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'notes', n.id), n);
        }
        setSyncStatus('synced');
        showToast('تمت المزامنة السحابية والمحلية');
      } else {
        setSyncStatus('offline');
        showToast('تم الحفظ محليًا (لا يوجد ربط سحابي)');
      }
    } catch {
      setSyncStatus('offline');
      showToast('تعذرت المزامنة السحابية — تم الحفظ محليًا');
    } finally {
      setIsSyncingNow(false);
    }
  };

  const theme = useMemo(() => THEMES.find((t) => t.id === settings.themeId) || THEMES[0], [settings.themeId]);
  const today = useMemo(() => getArabicDates(new Date()), []);
  const activeNote = useMemo(() => notes.find((n) => n.id === activeNoteId) || null, [notes, activeNoteId]);

  const createNewNote = (initialTemplate = null) => {
    const now = Date.now();
    const id = `note_${now}_${Math.random().toString(36).slice(2, 7)}`;
    const newNote = {
      id,
      title: '',
      content: initialTemplate ? initialTemplate.content : '',
      folderId: activeFolderId !== 'all' ? activeFolderId : null,
      images: [],
      hasImage: false,
      audios: [],
      hasAudio: false,
      cardColor: null,
      isPinned: false,
      isArchived: false,
      isTrashed: false,
      createdAt: now,
      updatedAt: now,
      style: { ...DEFAULT_NOTE_STYLE },
    };
    saveNote(newNote);
    setActiveNoteId(id);
    setIsReadingMode(false);
    setToolsExpanded(false);
    setActiveView('editor');
  };

  const updateActiveNote = (patch) => {
    if (!activeNote) return;
    saveNote({ ...activeNote, ...patch, updatedAt: Date.now() });
  };

  const updateActiveNoteStyle = (stylePatch) => {
    if (!activeNote) return;
    updateActiveNote({ style: { ...(activeNote.style || DEFAULT_NOTE_STYLE), ...stylePatch } });
  };

  const adjustFontSize = (delta) => {
    if (!activeNote) return;
    const current = activeNote.style?.fontSize || DEFAULT_NOTE_STYLE.fontSize;
    updateActiveNoteStyle({ fontSize: Math.min(36, Math.max(12, current + delta)) });
  };

  const insertSnippet = (prefix, suffix = '') => {
    if (!activeNote) return;
    const el = textareaRef.current;
    const content = activeNote.content || '';
    if (!el) {
      updateActiveNote({ content: content + prefix + suffix });
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end);
    updateActiveNote({ content: content.slice(0, start) + prefix + selected + suffix + content.slice(end) });
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 10);
  };

  const handleMediaUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeNote) return;
    const sizeMb = file.size / (1024 * 1024);
    if (file.type.startsWith('video/') && sizeMb > 25) {
      showToast('حجم الفيديو كبير جدًا — اختر فيديو أقل من 25 ميجا');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const images = [...(activeNote.images || []), { id: Date.now(), name: file.name, dataUrl: reader.result }];
      updateActiveNote({ images, hasImage: true });
      showToast(file.type.startsWith('video/') ? 'تم إرفاق الفيديو' : 'تم إرفاق الصورة');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAudioFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeNote) return;
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > 12) {
      showToast('حجم الملف الصوتي كبير جدًا — اختر ملفًا أقل من 12 ميجا');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const audios = [
        ...(activeNote.audios || []),
        { id: Date.now(), name: file.name, type: file.type || 'audio/mpeg', dataUrl: reader.result },
      ];
      updateActiveNote({ audios, hasAudio: true });
      showToast('تم إرفاق التسجيل الصوتي');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ app: 'يوميات وخواطر', notes, folders }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yawmiyat-khawatir-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير النسخة الاحتياطية');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result);
        if (Array.isArray(data.folders)) {
          for (const f of data.folders) if (!folders.some((ex) => ex.id === f.id)) await saveFolder(f);
        }
        if (Array.isArray(data.notes)) {
          for (const n of data.notes) await saveNote(n);
        }
        showToast('تم استيراد النسخة الاحتياطية');
      } catch {
        showToast('ملف غير صالح');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const displayedNotes = useMemo(() => {
    const list = notes.filter((n) => {
      if (activeView === 'trash') return n.isTrashed;
      if (activeView === 'archive') return !n.isTrashed && n.isArchived;
      if (n.isTrashed || n.isArchived) return false;
      if (activeFolderId !== 'all' && n.folderId !== activeFolderId) return false;
      return true;
    });
    list.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    return list;
  }, [notes, activeView, activeFolderId]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!settings.pinHash) return setIsUnlocked(true);
    const hashed = await hashPin(pinInput);
    if (hashed === settings.pinHash) {
      setIsUnlocked(true);
      setPinInput('');
      setPinError('');
    } else {
      setPinError('رمز PIN غير صحيح');
    }
  };

  if (settings.pinHash && !isUnlocked) {
    return (
      <div dir="rtl" className="min-h-screen flex flex-col items-center justify-center p-6" style={{ backgroundColor: theme.bg, color: theme.text }}>
        <div className="w-full max-w-sm text-center">
          <Feather className="w-10 h-10 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: "'Aref Ruqaa', serif" }}>يوميات وخواطر مقفولة</h1>
          <form onSubmit={handleUnlock} className="space-y-4 mt-6">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              className="w-full px-4 py-3.5 rounded-2xl text-center text-lg tracking-widest outline-none border"
              style={{ backgroundColor: theme.surface, borderColor: pinError ? '#DC2626' : theme.border, color: theme.text }}
              autoFocus
            />
            {pinError && <p className="text-xs text-red-500">{pinError}</p>}
            <button type="submit" className="w-full py-3.5 rounded-2xl font-medium" style={{ backgroundColor: theme.accent, color: theme.isDark ? '#121214' : '#FFF' }}>
              افتح السوانح
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (activeView === 'editor' && activeNote) {
    const noteStyle = { ...DEFAULT_NOTE_STYLE, ...(activeNote.style || {}) };
    const fontObj = FONTS.find((f) => f.id === noteStyle.fontId) || FONTS[0];
    const paperCss = getPaperBackground(noteStyle.paperStyle, theme.isDark && !noteStyle.paperColor, noteStyle.fontSize, fontObj.lineHeightFactor || 2.0);
    const noteDates = getArabicDates(new Date(activeNote.createdAt));

    return (
      <div dir="rtl" className="min-h-screen flex flex-col" style={{ backgroundColor: theme.bg, color: theme.text, fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
        <header className="sticky top-0 z-20 px-4 py-3 flex items-center justify-between border-b" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
          <button onClick={() => { setActiveView('home'); setIsReadingMode(false); }} className="flex items-center gap-1 text-sm font-medium">
            <ChevronRight className="w-4 h-4" />
            <span>رجوع</span>
          </button>
          <div className="text-xs" style={{ color: theme.muted }}>{noteDates.shortGreg} • {noteDates.weekday}</div>
          <div className="flex items-center gap-1.5">
            {isReadingMode ? (
              <button onClick={() => setIsReadingMode(false)} className="px-3 py-1.5 rounded-xl text-xs border" style={{ borderColor: theme.border, backgroundColor: theme.surface2 }}>تعديل</button>
            ) : (
              <button onClick={() => { updateActiveNote({ isTrashed: true }); setActiveView('home'); showToast('تم النقل للسلة'); }} className="p-2 rounded-xl text-red-500">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </header>

        {!isReadingMode && (
          <div className="border-b" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
            <div className="max-w-3xl mx-auto px-4 pt-3 pb-2">
              <input
                type="text"
                value={activeNote.title || ''}
                onChange={(e) => updateActiveNote({ title: e.target.value })}
                placeholder="العنوان (اختياري)"
                className="w-full text-xl font-bold bg-transparent outline-none"
                style={{ fontFamily: fontObj.family, color: theme.text }}
              />
            </div>

            <div className="max-w-3xl mx-auto px-4 pb-2.5 flex items-center justify-between gap-2 overflow-x-auto">
              <div className="flex items-center gap-1">
                <button onClick={() => insertSnippet('# ', '')} className="p-2 rounded-xl" style={{ backgroundColor: theme.surface2 }}><Heading className="w-4 h-4" /></button>
                <button onClick={() => insertSnippet('**', '**')} className="p-2 rounded-xl" style={{ backgroundColor: theme.surface2 }}><Bold className="w-4 h-4" /></button>
                <button onClick={() => insertSnippet('• ', '')} className="p-2 rounded-xl" style={{ backgroundColor: theme.surface2 }}><List className="w-4 h-4" /></button>
                <button onClick={() => insertSnippet('«', '»')} className="p-2 rounded-xl" style={{ backgroundColor: theme.surface2 }}><Quote className="w-4 h-4" /></button>
                <button onClick={() => insertSnippet('— ', '')} className="p-2 rounded-xl" style={{ backgroundColor: theme.surface2 }}><AlignRight className="w-4 h-4" /></button>

                <div className="flex items-center gap-0.5 mr-1 px-1 py-0.5 rounded-xl border" style={{ borderColor: theme.border, backgroundColor: theme.bg }}>
                  <button onClick={() => adjustFontSize(-2)} className="p-1.5 rounded-lg"><Minus className="w-3.5 h-3.5" /></button>
                  <span className="text-[11px] font-semibold px-1.5">{noteStyle.fontSize}</span>
                  <button onClick={() => adjustFontSize(2)} className="p-1.5 rounded-lg"><Plus className="w-3.5 h-3.5" /></button>
                </div>
              </div>

              <button onClick={() => setToolsExpanded((v) => !v)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border shrink-0" style={{ borderColor: theme.border, backgroundColor: toolsExpanded ? theme.surface2 : 'transparent' }}>
                <span>أدوات</span>
                {toolsExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {toolsExpanded && (
              <div className="max-w-3xl mx-auto px-4 py-3 border-t grid grid-cols-3 sm:grid-cols-6 gap-2" style={{ borderColor: theme.border, backgroundColor: theme.bg }}>
                <button onClick={() => cameraPhotoInputRef.current?.click()} className="flex flex-col items-center gap-1 py-2.5 rounded-2xl text-xs border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}><Camera className="w-4 h-4" /><span>التقاط صورة</span></button>
                <input ref={cameraPhotoInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleMediaUpload} />

                <button onClick={() => cameraVideoInputRef.current?.click()} className="flex flex-col items-center gap-1 py-2.5 rounded-2xl text-xs border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}><Video className="w-4 h-4" /><span>تصوير فيديو</span></button>
                <input ref={cameraVideoInputRef} type="file" accept="video/*" capture="environment" className="hidden" onChange={handleMediaUpload} />

                <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-1 py-2.5 rounded-2xl text-xs border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}><ImageIcon className="w-4 h-4" /><span>من المعرض</span></button>
                <input ref={fileInputRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleMediaUpload} />

                <button onClick={() => audioFileInputRef.current?.click()} className="flex flex-col items-center gap-1 py-2.5 rounded-2xl text-xs border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}><Mic className="w-4 h-4" /><span>ملف صوتي</span></button>
                <input ref={audioFileInputRef} type="file" accept="audio/*" className="hidden" onChange={handleAudioFileUpload} />

                <button onClick={() => setShowFontPicker(true)} className="flex flex-col items-center gap-1 py-2.5 rounded-2xl text-xs border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}><span className="font-bold">أ</span><span>{fontObj.label}</span></button>
                <button onClick={() => setShowStyleSheet(true)} className="flex flex-col items-center gap-1 py-2.5 rounded-2xl text-xs border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}><Palette className="w-4 h-4" /><span>الصفحة</span></button>
                <button onClick={() => setIsReadingMode(true)} className="flex flex-col items-center gap-1 py-2.5 rounded-2xl text-xs border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}><BookOpen className="w-4 h-4" /><span>قراءة</span></button>
                <button onClick={() => window.print()} className="flex flex-col items-center gap-1 py-2.5 rounded-2xl text-xs border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}><FileDown className="w-4 h-4" /><span>PDF</span></button>
              </div>
            )}
          </div>
        )}

        <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-5 flex flex-col">
          {!isReadingMode && !(activeNote.content || '').trim() && (
            <div className="mb-4 flex items-center gap-2 flex-wrap">
              <span className="text-xs" style={{ color: theme.muted }}>ابدأ من قالب</span>
              {TEMPLATES.map((tpl) => (
                <button key={tpl.id} onClick={() => updateActiveNote({ content: tpl.content })} className="px-3.5 py-1.5 rounded-full text-xs border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>{tpl.label}</button>
              ))}
            </div>
          )}

          <div
            className="flex-1 rounded-3xl p-5 sm:p-8 border"
            style={{
              backgroundColor: noteStyle.paperColor || theme.surface,
              borderColor: theme.border,
              color: noteStyle.inkColor || theme.text,
              fontFamily: fontObj.family,
              letterSpacing: fontObj.letterSpacing,
              fontSize: `${noteStyle.fontSize}px`,
              ...paperCss,
              minHeight: '60vh',
            }}
          >
            {isReadingMode ? (
              <div className="whitespace-pre-wrap">{activeNote.content || 'لا يوجد نص بعد.'}</div>
            ) : (
              <textarea
                ref={textareaRef}
                value={activeNote.content || ''}
                onChange={(e) => updateActiveNote({ content: e.target.value })}
                placeholder="اكتب اللي في بالك..."
                className="w-full h-full min-h-[55vh] bg-transparent outline-none resize-none"
                style={{ fontFamily: fontObj.family, letterSpacing: fontObj.letterSpacing, fontSize: `${noteStyle.fontSize}px`, lineHeight: paperCss.lineHeight, color: noteStyle.inkColor || theme.text }}
              />
            )}

            {activeNote.images?.length > 0 && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeNote.images.map((img) =>
                  img.dataUrl?.startsWith('data:video/') ? (
                    <div key={img.id} className="relative">
                      <video src={img.dataUrl} controls className="w-full h-48 object-cover rounded-2xl border bg-black" style={{ borderColor: theme.border }} />
                      {!isReadingMode && (
                        <button onClick={() => { const next = activeNote.images.filter((i) => i.id !== img.id); updateActiveNote({ images: next, hasImage: next.length > 0 }); }} className="absolute top-2 left-2 p-1.5 rounded-full bg-black/60 text-white"><X className="w-3.5 h-3.5" /></button>
                      )}
                    </div>
                  ) : (
                    <div key={img.id} className="relative">
                      <img src={img.dataUrl} alt="مرفق" className="w-full h-48 object-cover rounded-2xl border" style={{ borderColor: theme.border }} />
                      {!isReadingMode && (
                        <button onClick={() => { const next = activeNote.images.filter((i) => i.id !== img.id); updateActiveNote({ images: next, hasImage: next.length > 0 }); }} className="absolute top-2 left-2 p-1.5 rounded-full bg-black/60 text-white"><X className="w-3.5 h-3.5" /></button>
                      )}
                    </div>
                  )
                )}
              </div>
            )}

            {activeNote.audios?.length > 0 && (
              <div className="mt-4 space-y-2">
                {activeNote.audios.map((aud) => (
                  <div key={aud.id} className="p-3 rounded-2xl border space-y-1.5" style={{ borderColor: theme.border, backgroundColor: theme.bg }}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-medium">{aud.name}</span>
                      {!isReadingMode && (
                        <button onClick={() => { const next = activeNote.audios.filter((a) => a.id !== aud.id); updateActiveNote({ audios: next, hasAudio: next.length > 0 }); showToast('تم حذف التسجيل'); }} className="text-red-500 text-[11px]">حذف</button>
                      )}
                    </div>
                    <audio src={aud.dataUrl} controls className="w-full h-9" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-3 flex justify-between text-xs" style={{ color: theme.muted }}>
            <span>{countWords(activeNote.content)} كلمة • خط {noteStyle.fontSize}</span>
            <span>{syncStatus === 'synced' ? 'محفوظ ومتزامن' : 'محلي'}</span>
          </div>
        </main>

        {showFontPicker && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setShowFontPicker(false)}>
            <div className="w-full max-w-xs rounded-3xl p-3 shadow-2xl border space-y-1" style={{ backgroundColor: '#23262F', borderColor: '#353A47', color: '#F3F4F6' }} onClick={(e) => e.stopPropagation()}>
              {FONTS.map((f) => (
                <button key={f.id} onClick={() => { updateActiveNoteStyle({ fontId: f.id }); setShowFontPicker(false); }} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/5">
                  <span className="text-xl" style={{ fontFamily: f.family }}>{f.label} — سوانح</span>
                  <span className={`w-4 h-4 rounded-full border-2 ${noteStyle.fontId === f.id ? 'border-sky-400 bg-sky-400' : 'border-white/60'}`} />
                </button>
              ))}
            </div>
          </div>
        )}

        {showStyleSheet && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center" onClick={() => setShowStyleSheet(false)}>
            <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[88vh] overflow-y-auto" style={{ backgroundColor: theme.surface, color: theme.text }} onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-center mb-4">شكل الخاطرة</h3>
              <div className="grid grid-cols-5 gap-2 mb-4">
                {PAPER_STYLES.map((p) => (
                  <button key={p.id} onClick={() => updateActiveNoteStyle({ paperStyle: p.id })} className="flex flex-col items-center gap-1">
                    <div className="w-full aspect-square rounded-xl border-2" style={{ backgroundColor: theme.bg, borderColor: noteStyle.paperStyle === p.id ? theme.accent : theme.border }} />
                    <span className="text-[10px]">{p.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-2 mb-4 overflow-x-auto">
                {PAPER_COLORS.map((c, i) => (
                  <button key={i} onClick={() => updateActiveNoteStyle({ paperColor: c })} className="w-8 h-8 rounded-full border-2 shrink-0" style={{ backgroundColor: c || theme.surface, borderColor: noteStyle.paperColor === c ? theme.accent : theme.border }} />
                ))}
              </div>
              <div className="flex gap-2 mb-4 overflow-x-auto">
                {INK_COLORS.map((c, i) => (
                  <button key={i} onClick={() => updateActiveNoteStyle({ inkColor: c })} className="w-8 h-8 rounded-full border-2 shrink-0" style={{ backgroundColor: c || theme.surface, borderColor: noteStyle.inkColor === c ? theme.accent : theme.border }} />
                ))}
              </div>
              <button onClick={() => setShowStyleSheet(false)} className="w-full py-3 rounded-2xl text-sm font-medium" style={{ backgroundColor: theme.surface2 }}>تم</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen" style={{ backgroundColor: theme.bg, color: theme.text, fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
      <div className="max-w-2xl mx-auto px-4 pt-5 pb-16">
        <header className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Feather className="w-4 h-4" />
              <span className="text-sm font-semibold">يوميات وخواطر</span>
            </div>
            <h1 className="text-4xl font-bold mb-1.5" style={{ fontFamily: "'Aref Ruqaa', serif" }}>
              {activeView === 'archive' ? 'الأرشيف' : activeView === 'trash' ? 'السلة' : 'خواطري'}
            </h1>
            <p className="text-xs" style={{ color: theme.muted }}>{today.greg} {today.hijri && `• ${today.hijri}`}</p>
          </div>
          <div className="flex items-center gap-2">
            {activeView !== 'home' && (
              <button onClick={() => setActiveView('home')} className="px-3 py-2 rounded-full text-xs border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>رجوع</button>
            )}
            <button onClick={() => setShowSettingsModal(true)} className="w-10 h-10 rounded-full border flex items-center justify-center" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {activeView === 'home' && (
          <div className="mb-6 space-y-3">
            <button onClick={() => createNewNote()} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-medium" style={{ backgroundColor: theme.accent, color: theme.isDark ? '#121214' : '#FFF' }}>
              <Plus className="w-4 h-4" />
              <span>خاطرة جديدة</span>
            </button>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button onClick={() => setShowNewFolderModal(true)} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs border shrink-0" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                <FolderPlus className="w-3.5 h-3.5" />
                <span>+ مجلد جديد</span>
              </button>
              <button onClick={() => setActiveFolderId('all')} className="px-3.5 py-1.5 rounded-full text-xs border shrink-0" style={{ backgroundColor: activeFolderId === 'all' ? theme.accent : theme.surface, color: activeFolderId === 'all' ? (theme.isDark ? '#121214' : '#FFF') : theme.text, borderColor: theme.border }}>الخواطر العامة</button>
              {folders.map((f) => (
                <button key={f.id} onClick={() => setActiveFolderId(f.id)} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs border shrink-0" style={{ backgroundColor: activeFolderId === f.id ? theme.accent : theme.surface, color: activeFolderId === f.id ? (theme.isDark ? '#121214' : '#FFF') : theme.text, borderColor: theme.border }}>
                  <Folder className="w-3 h-3" />
                  <span>{f.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          {displayedNotes.map((note) => (
            <div
              key={note.id}
              onClick={() => { if (activeView === 'trash') return; setActiveNoteId(note.id); setIsReadingMode(false); setActiveView('editor'); }}
              className="rounded-3xl border p-4 cursor-pointer"
              style={{ backgroundColor: note.cardColor || theme.surface, borderColor: theme.border }}
            >
              <div className="flex items-center justify-between text-[11px] mb-1" style={{ color: theme.muted }}>
                <span>{getArabicDates(new Date(note.createdAt)).shortGreg} • {countWords(note.content)} كلمة</span>
                {activeView === 'trash' && (
                  <div className="flex gap-2">
                    <button onClick={(e) => { e.stopPropagation(); saveNote({ ...note, isTrashed: false }); showToast('تمت الاستعادة'); }} className="text-emerald-600">استعادة</button>
                    <button onClick={(e) => { e.stopPropagation(); deleteNotePermanently(note.id); }} className="text-red-500">حذف</button>
                  </div>
                )}
              </div>
              {note.title && <h3 className="text-lg font-bold mb-1" style={{ fontFamily: "'Aref Ruqaa', serif" }}>{note.title}</h3>}
              <p className="text-xs line-clamp-2 opacity-75">{note.content || 'خاطرة فارغة...'}</p>
            </div>
          ))}
        </div>
      </div>

      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center" onClick={() => setShowSettingsModal(false)}>
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[88vh] overflow-y-auto" style={{ backgroundColor: theme.surface, color: theme.text }} onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">الإعدادات</h3>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {THEMES.map((t) => (
                <button key={t.id} onClick={() => updateSettings({ themeId: t.id })} className="rounded-2xl p-3 border-2 text-xs" style={{ backgroundColor: t.bg, color: t.text, borderColor: settings.themeId === t.id ? t.accent : t.border }}>{t.label}</button>
              ))}
            </div>
            <div className="divide-y text-sm" style={{ borderColor: theme.border }}>
              <button
                onClick={handleManualSync}
                disabled={isSyncingNow}
                className="w-full py-3 flex items-center justify-between disabled:opacity-60"
              >
                <span className="flex items-center gap-2">
                  <span>مزامنة الآن</span>
                  <span className="text-xs" style={{ color: theme.muted }}>
                    ({syncStatus === 'synced' ? 'متزامن' : syncStatus === 'syncing' ? 'جاري...' : 'محلي'})
                  </span>
                </span>
                <RefreshCw className={`w-4 h-4 ${isSyncingNow ? 'animate-spin' : ''}`} />
              </button>
              <button onClick={handleExportJson} className="w-full py-3 flex justify-between"><span>تصدير نسخة احتياطية</span><Download className="w-4 h-4" /></button>
              <button onClick={() => importInputRef.current?.click()} className="w-full py-3 flex justify-between"><span>استيراد نسخة احتياطية</span><Upload className="w-4 h-4" /></button>
              <input ref={importInputRef} type="file" accept=".json" className="hidden" onChange={handleImportJson} />
              <button onClick={() => { setShowSettingsModal(false); setActiveView('archive'); }} className="w-full py-3 flex justify-between"><span>الأرشيف</span><Archive className="w-4 h-4" /></button>
              <button onClick={() => { setShowSettingsModal(false); setActiveView('trash'); }} className="w-full py-3 flex justify-between"><span>السلة</span><Trash2 className="w-4 h-4" /></button>
              <button onClick={() => { setShowSettingsModal(false); setShowPinSetupModal(true); }} className="w-full py-3 flex justify-between"><span>حماية PIN</span>{settings.pinHash ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}</button>
            </div>
            <button onClick={() => setShowSettingsModal(false)} className="w-full mt-4 py-3 rounded-2xl text-sm border" style={{ borderColor: theme.border, backgroundColor: theme.surface2 }}>إغلاق</button>
          </div>
        </div>
      )}

      {showNewFolderModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setShowNewFolderModal(false)}>
          <div className="w-full max-w-xs rounded-3xl p-5 shadow-2xl" style={{ backgroundColor: theme.surface, color: theme.text }} onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-bold mb-3">مجلد جديد</h3>
            <input type="text" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} placeholder="اسم المجلد..." className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none mb-4" style={{ backgroundColor: theme.bg, borderColor: theme.border }} autoFocus />
            <button onClick={() => { if (!newFolderName.trim()) return; saveFolder({ id: `fld_${Date.now()}`, name: newFolderName.trim(), createdAt: Date.now() }); setNewFolderName(''); setShowNewFolderModal(false); }} className="w-full py-2.5 rounded-xl text-xs font-medium" style={{ backgroundColor: theme.accent, color: theme.isDark ? '#121214' : '#FFF' }}>إنشاء</button>
          </div>
        </div>
      )}

      {showPinSetupModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setShowPinSetupModal(false)}>
          <div className="w-full max-w-xs rounded-3xl p-5 shadow-2xl" style={{ backgroundColor: theme.surface, color: theme.text }} onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-bold mb-3">تعيين PIN</h3>
            <input type="password" inputMode="numeric" value={pinSetupValue} onChange={(e) => setPinSetupValue(e.target.value)} placeholder="1234" className="w-full px-4 py-2.5 rounded-xl border text-center outline-none mb-3" style={{ backgroundColor: theme.bg, borderColor: theme.border }} />
            <button onClick={async () => { if (!pinSetupValue.trim()) return; await updateSettings({ pinHash: await hashPin(pinSetupValue.trim()) }); setPinSetupValue(''); setShowPinSetupModal(false); showToast('تم تفعيل القفل'); }} className="w-full py-2.5 rounded-xl text-xs font-medium" style={{ backgroundColor: theme.accent, color: theme.isDark ? '#121214' : '#FFF' }}>حفظ</button>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full text-xs font-medium shadow-lg flex items-center gap-2 bg-neutral-900 text-white">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}