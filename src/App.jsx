import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  Feather,
  Settings,
  Plus,
  ChevronRight,
  Minus,
} from 'lucide-react';

// إعدادات Firebase الخاصة بمشروع يوميات وخواطر
const firebaseConfig = {
  apiKey: 'AIzaSyBQg4d6wtfWRwBvh2B6LmgsREjjVf20Tyc',
  authDomain: 'yawmiyat-khawatir.firebaseapp.com',
  projectId: 'yawmiyat-khawatir',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'yawmiyat-khawatir-app';

const FONTS = [
  { id: 'ruqaa', label: 'رقعة', family: "'Aref Ruqaa', cursive", letterSpacing: '0.4px', lineHeightFactor: 2.55 },
  { id: 'amiri', label: 'أميري', family: "'Amiri', serif", letterSpacing: '0px', lineHeightFactor: 2.15 },
  { id: 'reem_kufi', label: 'ريم كوفي', family: "'Reem Kufi', sans-serif", letterSpacing: '0.2px', lineHeightFactor: 2.1 },
  { id: 'plex_arabic', label: 'بلكس عربي', family: "'IBM Plex Sans Arabic', sans-serif", letterSpacing: '0px', lineHeightFactor: 1.95 },
];

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Aref+Ruqaa:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Reem+Kufi:wght@400;600;700&display=swap';

const THEMES = [
  { id: 'light', label: 'فاتح', bg: '#F7F6F2', surface: '#FFFFFF', surface2: '#EFECE6', text: '#1E1D1B', muted: '#6E6A63', border: '#E5E1D8', accent: '#232220', isDark: false },
  { id: 'warm', label: 'دافئ', bg: '#F7F2E7', surface: '#FFFDF8', surface2: '#EDE4D3', text: '#2A221B', muted: '#75675A', border: '#E3D7C3', accent: '#5A3E28', isDark: false },
  { id: 'night', label: 'ليلي', bg: '#121214', surface: '#1A1A1E', surface2: '#25252B', text: '#F2F2F5', muted: '#9A9AA3', border: '#2D2D35', accent: '#FFFFFF', isDark: true },
];

const DEFAULT_NOTE_STYLE = {
  paperColor: null,
  inkColor: null,
  fontId: 'ruqaa',
  fontSize: 18,
};

function getArabicDates(date = new Date()) {
  const greg = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  return { greg };
}

function countWords(text = '') {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [settings, setSettings] = useState({ themeId: 'light' });
  const [activeView, setActiveView] = useState('home');
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  useEffect(() => {
    if (typeof document === 'undefined' || document.getElementById('sawanih-fonts')) return;
    const link = document.createElement('link');
    link.id = 'sawanih-fonts';
    link.rel = 'stylesheet';
    link.href = GOOGLE_FONTS_HREF;
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    signInAnonymously(auth).catch(() => {});
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  useEffect(() => {
    if (!user) return;
    const notesRef = collection(db, 'artifacts', appId, 'users', user.uid, 'notes');
    const unsub = onSnapshot(
      notesRef,
      (snap) => {
        setNotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );
    return unsub;
  }, [user]);

  const theme = useMemo(() => THEMES.find((t) => t.id === settings.themeId) || THEMES[0], [settings.themeId]);
  const today = useMemo(() => getArabicDates(new Date()), []);
  const activeNote = useMemo(() => notes.find((n) => n.id === activeNoteId) || null, [notes, activeNoteId]);

  const saveNote = async (note) => {
    setNotes((prev) => {
      const i = prev.findIndex((n) => n.id === note.id);
      return i >= 0 ? prev.map((x, idx) => (idx === i ? note : x)) : [note, ...prev];
    });
    if (!user) return;
    try {
      await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'notes', note.id), note);
    } catch {
      showToast('تم الحفظ محليًا');
    }
  };

  const createNote = () => {
    const now = Date.now();
    const note = {
      id: `note_${now}`,
      title: '',
      content: '',
      createdAt: now,
      updatedAt: now,
      style: { ...DEFAULT_NOTE_STYLE },
    };
    saveNote(note);
    setActiveNoteId(note.id);
    setActiveView('editor');
  };

  if (activeView === 'editor' && activeNote) {
    const style = { ...DEFAULT_NOTE_STYLE, ...(activeNote.style || {}) };
    const fontObj = FONTS.find((f) => f.id === style.fontId) || FONTS[0];
    return (
      <div dir="rtl" className="min-h-screen p-4" style={{ backgroundColor: theme.bg, color: theme.text }}>
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setActiveView('home')} className="flex items-center gap-1 text-sm font-medium">
              <ChevronRight className="w-4 h-4" />
              <span>رجوع</span>
            </button>
            <div className="flex items-center gap-2">
              <button onClick={() => saveNote({ ...activeNote, style: { ...style, fontSize: Math.max(14, style.fontSize - 2) } })} className="p-2 rounded-xl border" style={{ borderColor: theme.border }}>
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xs">{style.fontSize}</span>
              <button onClick={() => saveNote({ ...activeNote, style: { ...style, fontSize: Math.min(34, style.fontSize + 2) } })} className="p-2 rounded-xl border" style={{ borderColor: theme.border }}>
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <input
            value={activeNote.title || ''}
            onChange={(e) => saveNote({ ...activeNote, title: e.target.value, updatedAt: Date.now() })}
            placeholder="العنوان..."
            className="w-full text-2xl font-bold bg-transparent outline-none mb-3"
            style={{ fontFamily: fontObj.family }}
          />

          <textarea
            value={activeNote.content || ''}
            onChange={(e) => saveNote({ ...activeNote, content: e.target.value, updatedAt: Date.now() })}
            placeholder="اكتب اللي في بالك..."
            className="w-full min-h-[65vh] rounded-3xl p-6 outline-none border resize-none"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              fontFamily: fontObj.family,
              fontSize: `${style.fontSize}px`,
              lineHeight: `${Math.round(style.fontSize * fontObj.lineHeightFactor)}px`,
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen p-4" style={{ backgroundColor: theme.bg, color: theme.text }}>
      <div className="max-w-2xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-semibold mb-1">
              <Feather className="w-4 h-4" />
              <span>يوميات وخواطر</span>
            </div>
            <h1 className="text-4xl font-bold" style={{ fontFamily: "'Aref Ruqaa', serif" }}>خواطري</h1>
            <p className="text-xs mt-1" style={{ color: theme.muted }}>{today.greg}</p>
          </div>
          <button onClick={() => setShowSettingsModal(true)} className="w-10 h-10 rounded-full border flex items-center justify-center" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
            <Settings className="w-4 h-4" />
          </button>
        </header>

        <button
          onClick={createNote}
          className="w-full py-3.5 rounded-full text-sm font-medium mb-5 flex items-center justify-center gap-2"
          style={{ backgroundColor: theme.accent, color: theme.isDark ? '#121214' : '#FFF' }}
        >
          <Plus className="w-4 h-4" />
          <span>خاطرة جديدة</span>
        </button>

        <div className="space-y-3">
          {notes.map((n) => (
            <div
              key={n.id}
              onClick={() => { setActiveNoteId(n.id); setActiveView('editor'); }}
              className="rounded-3xl border p-4 cursor-pointer"
              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
            >
              <div className="text-xs mb-1" style={{ color: theme.muted }}>{countWords(n.content)} كلمة</div>
              <div className="font-bold text-lg">{n.title || 'بدون عنوان'}</div>
              <p className="text-xs opacity-75 line-clamp-2 mt-1">{n.content || 'خاطرة فارغة...'}</p>
            </div>
          ))}
        </div>

        {showSettingsModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4" onClick={() => setShowSettingsModal(false)}>
            <div className="w-full max-w-sm rounded-3xl p-5" style={{ backgroundColor: theme.surface }} onClick={(e) => e.stopPropagation()}>
              <h3 className="font-bold mb-3">السمة</h3>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSettings({ themeId: t.id })}
                    className="py-2.5 rounded-2xl border text-xs font-medium"
                    style={{ backgroundColor: t.bg, color: t.text, borderColor: settings.themeId === t.id ? t.accent : t.border }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowSettingsModal(false)} className="w-full py-2.5 rounded-2xl text-xs border" style={{ borderColor: theme.border }}>إغلاق</button>
            </div>
          </div>
        )}

        {toastMsg && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-xs bg-black text-white">
            {toastMsg}
          </div>
        )}
      </div>
    </div>
  );
}
