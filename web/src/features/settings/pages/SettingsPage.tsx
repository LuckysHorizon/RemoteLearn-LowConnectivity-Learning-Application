import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import {
  User, Globe, Eye, Wifi, Info, Moon, Type, Zap,
  Monitor, Loader2, ChevronRight, LogOut, Trash2, Check, Bot,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/store/i18nStore';
import { useAccessibilityStore } from '@/store/accessibilityStore';
import { useDownloadStore, type DownloadQuality, formatBytes } from '@/store/downloadStore';

// ── Types ──────────────────────────────────────────────────────

interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: string;
  grade: string | null;
  preferredLanguage: string;
  aiLanguage: string;
}

const LANGUAGES = [
  { code: 'hi', name: 'हिन्दी', english: 'Hindi' },
  { code: 'en', name: 'English', english: 'English' },
  { code: 'bn', name: 'বাংলা', english: 'Bengali' },
  { code: 'ta', name: 'தமிழ்', english: 'Tamil' },
  { code: 'te', name: 'తెలుగు', english: 'Telugu' },
  { code: 'mr', name: 'मराठी', english: 'Marathi' },
  { code: 'gu', name: 'ગુજરાતી', english: 'Gujarati' },
  { code: 'kn', name: 'ಕನ್ನಡ', english: 'Kannada' },
  { code: 'ml', name: 'മലയാളം', english: 'Malayalam' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ', english: 'Punjabi' },
  { code: 'or', name: 'ଓଡ଼ିଆ', english: 'Odia' },
  { code: 'ur', name: 'اردو', english: 'Urdu' },
];

// ── Settings Page ─────────────────────────────────────────────

export function SettingsPage() {
  const queryClient = useQueryClient();
  const authLogout = useAuthStore((s) => s.logout);
  const tl = useTranslation();
  const { highContrast, largeText, reducedMotion, toggleHighContrast, toggleLargeText, toggleReducedMotion } = useAccessibilityStore();
  const [activeSection, setActiveSection] = useState<string>('account');
  const [interfaceSaved, setInterfaceSaved] = useState(false);
  const [aiLangSaved, setAiLangSaved] = useState(false);

  const SECTIONS = [
    { id: 'account', label: tl.settings_account, icon: User },
    { id: 'interface-lang', label: tl.settings_interface_lang, icon: Globe },
    { id: 'ai-lang', label: tl.settings_ai_lang, icon: Bot },
    { id: 'accessibility', label: tl.settings_accessibility, icon: Eye },
    { id: 'offline', label: tl.settings_offline, icon: Wifi },
    { id: 'about', label: tl.settings_about, icon: Info },
  ];

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data: res } = await api.get('/auth/me');
      return res.data;
    },
  });

  const updateProfile = useMutation({
    mutationFn: async (updates: Partial<UserProfile>) => {
      const { data: res } = await api.put('/auth/me', updates);
      return res.data;
    },
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      const authUser = useAuthStore.getState().user;
      if (authUser && updatedUser) {
        useAuthStore.getState().setUser({ ...authUser, ...updatedUser });
      }
    },
  });

  const handleInterfaceLanguage = (code: string) => {
    updateProfile.mutate(
      { preferredLanguage: code },
      {
        onSuccess: () => {
          setInterfaceSaved(true);
          setTimeout(() => setInterfaceSaved(false), 2500);
        },
      }
    );
  };

  const handleAiLanguage = (code: string) => {
    updateProfile.mutate(
      { aiLanguage: code },
      {
        onSuccess: () => {
          setAiLangSaved(true);
          setTimeout(() => setAiLangSaved(false), 2500);
        },
      }
    );
  };

  const handleLogout = () => {
    authLogout();
    window.location.href = '/login';
  };

  if (isLoading || !profile) {
    return (
      <>
        <TopBar />
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 size={24} className="text-jade-500 animate-spin" />
        </div>
      </>
    );
  }

  const currentInterfaceLang = LANGUAGES.find((l) => l.code === profile.preferredLanguage);
  const currentAiLang = LANGUAGES.find((l) => l.code === (profile.aiLanguage || 'en'));

  return (
    <>
      <TopBar />

      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold text-ink-900 tracking-tight">{tl.settings_title}</h1>
        <div className="flex items-center gap-2">
          {currentInterfaceLang && (
            <Badge variant="neutral" className="text-[10px] flex items-center gap-1">
              <Globe size={10} />
              {currentInterfaceLang.name}
            </Badge>
          )}
          {currentAiLang && (
            <Badge variant="jade" className="text-[10px] flex items-center gap-1">
              <Bot size={10} />
              AI: {currentAiLang.name}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex gap-6">
        {/* Left — Section Nav */}
        <div className="hidden lg:block w-[220px] flex-shrink-0">
          <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 sticky top-6">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-4 py-3 text-[12px] border-b border-ink-50 last:border-b-0 cursor-pointer transition-colors text-left',
                    activeSection === section.id ? 'bg-jade-50 text-jade-700 font-medium' : 'text-ink-600 hover:bg-ink-50'
                  )}
                >
                  <Icon size={14} />
                  {section.label}
                  {activeSection === section.id && <ChevronRight size={12} className="ml-auto text-jade-500" />}
                </button>
              );
            })}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-4 py-3 text-[12px] text-red-600 hover:bg-red-50 cursor-pointer transition-colors text-left"
            >
              <LogOut size={14} />
              {tl.settings_sign_out}
            </button>
          </div>
        </div>

        {/* Right — Active Panel */}
        <div className="flex-1 min-w-0">
          {/* Mobile section selector */}
          <div className="lg:hidden flex gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide">
            {SECTIONS.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-[11px] whitespace-nowrap cursor-pointer border',
                  activeSection === section.id
                    ? 'bg-jade-50 border-jade-200 text-jade-700'
                    : 'bg-ink-0 border-ink-200 text-ink-500'
                )}
              >
                {section.label}
              </button>
            ))}
          </div>

          {/* ── Account Section ──────────────────────────── */}
          {activeSection === 'account' && (
            <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-6">
              <h3 className="text-[14px] font-semibold text-ink-800 mb-5">{tl.settings_account}</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-jade-100 flex items-center justify-center">
                    <span className="font-display text-lg font-semibold text-jade-700">
                      {profile.firstName[0]}{profile.lastName[0]}
                    </span>
                  </div>
                  <div>
                    <div className="text-[14px] font-medium text-ink-900">{profile.firstName} {profile.lastName}</div>
                    <div className="text-[11px] text-ink-400 mt-0.5">{profile.phone}</div>
                  </div>
                  <Badge variant="jade" className="ml-auto text-[9px]">{profile.role}</Badge>
                </div>
                <div className="border-t border-ink-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] text-ink-500 font-medium block mb-1">{tl.settings_first_name}</label>
                    <input type="text" defaultValue={profile.firstName} className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3 py-2 text-[13px] text-ink-800 focus:border-jade-500 focus:outline-none"
                      onBlur={(e) => { if (e.target.value !== profile.firstName) updateProfile.mutate({ firstName: e.target.value }); }} />
                  </div>
                  <div>
                    <label className="text-[11px] text-ink-500 font-medium block mb-1">{tl.settings_last_name}</label>
                    <input type="text" defaultValue={profile.lastName} className="w-full border border-ink-200 rounded-[var(--radius-md)] px-3 py-2 text-[13px] text-ink-800 focus:border-jade-500 focus:outline-none"
                      onBlur={(e) => { if (e.target.value !== profile.lastName) updateProfile.mutate({ lastName: e.target.value }); }} />
                  </div>
                  <div>
                    <label className="text-[11px] text-ink-500 font-medium block mb-1">{tl.settings_phone}</label>
                    <input type="text" value={profile.phone} readOnly className="w-full border border-ink-100 bg-ink-50 rounded-[var(--radius-md)] px-3 py-2 text-[13px] text-ink-400" />
                  </div>
                  <div>
                    <label className="text-[11px] text-ink-500 font-medium block mb-1">{tl.settings_grade}</label>
                    <input type="text" value={profile.grade || 'Not set'} readOnly className="w-full border border-ink-100 bg-ink-50 rounded-[var(--radius-md)] px-3 py-2 text-[13px] text-ink-400" />
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-ink-100 lg:hidden">
                <button onClick={handleLogout} className="w-full py-2.5 text-[12px] text-red-600 border border-red-200 rounded-[var(--radius-md)] hover:bg-red-50 cursor-pointer">{tl.settings_sign_out}</button>
              </div>
            </div>
          )}

          {/* ── Interface Language Section ────────────────── */}
          {activeSection === 'interface-lang' && (
            <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-6">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-[14px] font-semibold text-ink-800 flex items-center gap-2">
                  <Globe size={15} className="text-jade-500" />
                  {tl.settings_interface_lang}
                </h3>
                {interfaceSaved && (
                  <span className="flex items-center gap-1 text-[11px] text-jade-600 font-medium">
                    <Check size={12} /> {tl.settings_lang_saved}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-ink-400 mb-4">{tl.settings_lang_desc}</p>

              {currentInterfaceLang && (
                <div className="bg-jade-50 border border-jade-100 rounded-[var(--radius-md)] p-3 mb-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-jade-100 flex items-center justify-center">
                    <Globe size={16} className="text-jade-600" />
                  </div>
                  <div>
                    <div className="text-[13px] font-medium text-jade-800">{tl.settings_current}: {currentInterfaceLang.name}</div>
                    <div className="text-[10px] text-jade-600">{currentInterfaceLang.english} · The entire app will display in this language</div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {LANGUAGES.map((lang) => {
                  const isActive = profile.preferredLanguage === lang.code;
                  return (
                    <button key={lang.code} onClick={() => handleInterfaceLanguage(lang.code)}
                      disabled={updateProfile.isPending}
                      className={cn(
                        'p-3 rounded-[var(--radius-md)] border text-left cursor-pointer transition-all relative',
                        isActive ? 'bg-jade-50 border-jade-300 shadow-sm ring-2 ring-jade-200' : 'bg-ink-0 border-ink-200 hover:border-jade-200 hover:bg-jade-50/30'
                      )}>
                      {isActive && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-jade-500 flex items-center justify-center">
                          <Check size={10} className="text-white" />
                        </div>
                      )}
                      <div className={cn('text-[14px] font-medium', isActive ? 'text-jade-800' : 'text-ink-800')}>{lang.name}</div>
                      <div className="text-[10px] text-ink-400 mt-0.5">{lang.english} · {lang.code.toUpperCase()}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── AI Tutor Language Section ─────────────────── */}
          {activeSection === 'ai-lang' && (
            <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-6">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-[14px] font-semibold text-ink-800 flex items-center gap-2">
                  <Bot size={15} className="text-jade-500" />
                  {tl.settings_ai_lang}
                </h3>
                {aiLangSaved && (
                  <span className="flex items-center gap-1 text-[11px] text-jade-600 font-medium">
                    <Check size={12} /> {tl.settings_lang_saved}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-ink-400 mb-4">{tl.settings_ai_lang_desc}</p>

              {currentAiLang && (
                <div className="bg-blue-50 border border-blue-100 rounded-[var(--radius-md)] p-3 mb-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
                    <Bot size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <div className="text-[13px] font-medium text-blue-800">{tl.settings_current}: {currentAiLang.name}</div>
                    <div className="text-[10px] text-blue-600">{currentAiLang.english} · Vidya AI will respond in this language</div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {LANGUAGES.map((lang) => {
                  const isActive = (profile.aiLanguage || 'en') === lang.code;
                  return (
                    <button key={lang.code} onClick={() => handleAiLanguage(lang.code)}
                      disabled={updateProfile.isPending}
                      className={cn(
                        'p-3 rounded-[var(--radius-md)] border text-left cursor-pointer transition-all relative',
                        isActive ? 'bg-blue-50 border-blue-300 shadow-sm ring-2 ring-blue-200' : 'bg-ink-0 border-ink-200 hover:border-blue-200 hover:bg-blue-50/30'
                      )}>
                      {isActive && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center">
                          <Check size={10} className="text-white" />
                        </div>
                      )}
                      <div className={cn('text-[14px] font-medium', isActive ? 'text-blue-800' : 'text-ink-800')}>{lang.name}</div>
                      <div className="text-[10px] text-ink-400 mt-0.5">{lang.english} · {lang.code.toUpperCase()}</div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 p-3 bg-ink-50 rounded-[var(--radius-md)] border border-ink-100">
                <p className="text-[10px] text-ink-500">
                  <strong>Note:</strong> This is independent from the interface language. You can browse the app in English while getting AI responses in Hindi, for example.
                </p>
              </div>
            </div>
          )}

          {/* ── Accessibility Section ────────────────────── */}
          {activeSection === 'accessibility' && (
            <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-6">
              <h3 className="text-[14px] font-semibold text-ink-800 mb-1">{tl.settings_accessibility}</h3>
              <p className="text-[11px] text-ink-400 mb-5">Configure display and motion preferences. Changes apply instantly.</p>
              <div className="space-y-4">
                {[
                  { label: 'High Contrast', desc: 'Increase contrast for better readability', icon: Moon, state: highContrast, toggle: toggleHighContrast },
                  { label: 'Large Text (120%)', desc: 'Increase font size throughout the app', icon: Type, state: largeText, toggle: toggleLargeText },
                  { label: 'Reduce Motion', desc: 'Minimize animations and transitions', icon: Zap, state: reducedMotion, toggle: toggleReducedMotion },
                ].map((item) => (
                  <div key={item.label} className={cn(
                    'flex items-center gap-4 p-3 rounded-[var(--radius-md)] border transition-colors',
                    item.state ? 'border-jade-200 bg-jade-50/30' : 'border-ink-100 hover:bg-ink-50'
                  )}>
                    <div className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center',
                      item.state ? 'bg-jade-100' : 'bg-ink-50'
                    )}>
                      <item.icon size={16} className={item.state ? 'text-jade-600' : 'text-ink-500'} />
                    </div>
                    <div className="flex-1">
                      <div className="text-[12px] font-medium text-ink-800">{item.label}</div>
                      <div className="text-[10px] text-ink-400">{item.desc}</div>
                    </div>
                    <button onClick={item.toggle}
                      className={cn('w-10 h-[22px] rounded-full cursor-pointer relative', item.state ? 'bg-jade-500' : 'bg-ink-200')}>
                      <div className={cn('w-4 h-4 rounded-full bg-white shadow absolute top-[3px]', item.state ? 'translate-x-[22px]' : 'translate-x-[3px]')} />
                    </button>
                  </div>
                ))}
              </div>

              {(highContrast || largeText || reducedMotion) && (
                <div className="mt-4 p-3 bg-jade-50 rounded-[var(--radius-md)] border border-jade-100">
                  <p className="text-[10px] text-jade-700 font-medium">
                    ✓ Active: {[highContrast && 'High Contrast', largeText && 'Large Text', reducedMotion && 'Reduced Motion'].filter(Boolean).join(', ')}
                  </p>
                  <p className="text-[10px] text-jade-600 mt-0.5">Preferences are saved and will persist across sessions.</p>
                </div>
              )}
            </div>
          )}

          {/* ── Offline & Sync Section ───────────────────── */}
          {activeSection === 'offline' && (
            <OfflineSyncSection tl={tl} />
          )}

          {/* ── About Section ────────────────────────────── */}
          {activeSection === 'about' && (
            <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-6">
              <h3 className="text-[14px] font-semibold text-ink-800 mb-1">{tl.settings_about}</h3>
              <p className="text-[11px] text-ink-400 mb-5">Offline-first education for everyone.</p>
              <div className="space-y-3">
                {[
                  { label: 'Version', value: '1.0.0' },
                  { label: 'Platform', value: 'Progressive Web App' },
                  { label: 'License', value: 'MIT (Open Source)' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between py-2 border-b border-ink-50 last:border-0">
                    <span className="text-[12px] text-ink-500">{item.label}</span>
                    <span className="text-[12px] text-ink-800 font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 p-4 bg-jade-50 rounded-[var(--radius-md)] border border-jade-100">
                <div className="flex items-center gap-2 mb-1">
                  <Monitor size={14} className="text-jade-600" />
                  <span className="text-[12px] font-medium text-jade-800">Install as App</span>
                </div>
                <p className="text-[10px] text-jade-600">
                  Add Vidyapath to your home screen for a native app experience.
                  Open your browser menu and tap "Add to Home Screen".
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ── Offline Sync Section ───────────────────────────────────────

function OfflineSyncSection({ tl }: { tl: ReturnType<typeof useTranslation> }) {
  const { quality, setQuality, downloads, totalDownloadedSize, storage, clearAll, initialize, refreshStorage } = useDownloadStore();
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => { initialize(); refreshStorage(); }, [initialize, refreshStorage]);

  const qualityOptions: { key: DownloadQuality; label: string }[] = [
    { key: 'low', label: 'Low (240p)' },
    { key: 'medium', label: 'Medium (360p)' },
    { key: 'high', label: 'High (720p)' },
  ];

  return (
    <div className="bg-ink-0 rounded-[var(--radius-lg)] border border-ink-100 p-6">
      <h3 className="text-[14px] font-semibold text-ink-800 mb-1">{tl.settings_offline}</h3>
      <p className="text-[11px] text-ink-400 mb-5">Manage cached content and sync settings.</p>
      <div className="space-y-4">
        {/* Quality selector */}
        <div className="p-4 rounded-[var(--radius-md)] border border-ink-100 bg-ink-50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-medium text-ink-700">Download Quality</span>
          </div>
          <div className="flex gap-2">
            {qualityOptions.map((q) => (
              <button
                key={q.key}
                onClick={() => setQuality(q.key)}
                className={cn('px-3 py-1.5 rounded-[var(--radius-sm)] text-[11px] border cursor-pointer transition-colors',
                  quality === q.key ? 'bg-jade-50 border-jade-300 text-jade-700' : 'bg-ink-0 border-ink-200 text-ink-500 hover:border-jade-200')}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* Storage info */}
        <div className="p-4 rounded-[var(--radius-md)] border border-ink-100 bg-ink-50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] font-medium text-ink-700">Storage Used</span>
            <span className="text-[11px] text-ink-400">
              {formatBytes(totalDownloadedSize)} downloaded · {storage?.usedFormatted || '—'} / {storage?.totalFormatted || '—'}
            </span>
          </div>
          <div className="h-2 bg-ink-200 rounded-full overflow-hidden">
            <div className={cn('h-full rounded-full transition-all', (storage?.percentage || 0) > 80 ? 'bg-red-500' : 'bg-jade-500')}
              style={{ width: `${storage?.percentage || 0}%` }} />
          </div>
          <span className="text-[10px] text-ink-400 mt-1 block">
            {downloads.length} lessons downloaded · {storage?.percentage || 0}% of available storage
          </span>
        </div>

        {/* Clear all */}
        {!showConfirm ? (
          <button
            onClick={() => downloads.length > 0 ? setShowConfirm(true) : undefined}
            disabled={downloads.length === 0}
            className={cn(
              'w-full flex items-center gap-2 py-3 px-4 border rounded-[var(--radius-md)] text-[12px] transition-colors',
              downloads.length > 0
                ? 'border-red-200 text-red-600 hover:bg-red-50 cursor-pointer'
                : 'border-ink-100 text-ink-300 cursor-not-allowed'
            )}
          >
            <Trash2 size={14} /> {tl.downloads_clear_all}
          </button>
        ) : (
          <div className="p-4 border border-red-200 rounded-[var(--radius-md)] bg-red-50">
            <p className="text-[11px] text-red-700 mb-3">
              Remove {downloads.length} downloaded lessons ({formatBytes(totalDownloadedSize)})?
            </p>
            <div className="flex gap-2">
              <button onClick={() => setShowConfirm(false)} className="flex-1 py-2 px-3 text-[11px] text-ink-600 border border-ink-200 rounded-[var(--radius-sm)] cursor-pointer hover:bg-ink-0">Cancel</button>
              <button onClick={async () => { await clearAll(); setShowConfirm(false); }} className="flex-1 py-2 px-3 text-[11px] text-white bg-red-600 rounded-[var(--radius-sm)] cursor-pointer hover:bg-red-700">
                <Trash2 size={11} className="inline mr-1 -mt-0.5" /> Clear All
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
