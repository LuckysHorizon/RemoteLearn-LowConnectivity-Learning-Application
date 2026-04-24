// ── Translation keys for Vidyapath UI ─────────────────────────
// Each language exports these same keys

export interface Translations {
  // Navigation
  nav_dashboard: string;
  nav_courses: string;
  nav_quizzes: string;
  nav_ai_tutor: string;
  nav_downloads: string;
  nav_progress: string;
  nav_settings: string;

  // Dashboard
  dash_welcome: string;
  dash_continue_learning: string;
  dash_your_courses: string;
  dash_recent_quizzes: string;
  dash_quick_actions: string;
  dash_no_courses: string;
  dash_browse_courses: string;

  // Courses
  courses_title: string;
  courses_search: string;
  courses_all_subjects: string;
  courses_all_grades: string;
  courses_no_results: string;
  courses_lessons: string;
  courses_chapters: string;
  courses_start_learning: string;
  courses_continue: string;

  // Lessons
  lesson_key_points: string;
  lesson_related_quiz: string;
  lesson_ask_ai: string;
  lesson_next: string;
  lesson_previous: string;
  lesson_complete: string;

  // Quiz
  quiz_start: string;
  quiz_submit: string;
  quiz_time_left: string;
  quiz_question: string;
  quiz_of: string;
  quiz_score: string;
  quiz_passed: string;
  quiz_failed: string;
  quiz_retry: string;
  quiz_back_to_lesson: string;

  // AI Tutor
  ai_title: string;
  ai_subtitle: string;
  ai_placeholder: string;
  ai_ask: string;
  ai_questions_left: string;
  ai_online: string;
  ai_offline: string;
  ai_disclaimer: string;
  ai_empty_title: string;
  ai_empty_desc: string;
  ai_new_chat: string;
  ai_history: string;

  // Progress
  progress_title: string;
  progress_hours_learned: string;
  progress_lessons_done: string;
  progress_quiz_avg: string;
  progress_achievements: string;
  progress_weekly_activity: string;
  progress_subject_progress: string;

  // Downloads
  downloads_title: string;
  downloads_cached: string;
  downloads_available: string;
  downloads_storage: string;
  downloads_clear_all: string;

  // Settings
  settings_title: string;
  settings_account: string;
  settings_interface_lang: string;
  settings_ai_lang: string;
  settings_accessibility: string;
  settings_offline: string;
  settings_about: string;
  settings_sign_out: string;
  settings_first_name: string;
  settings_last_name: string;
  settings_phone: string;
  settings_grade: string;
  settings_lang_saved: string;
  settings_lang_desc: string;
  settings_ai_lang_desc: string;
  settings_current: string;

  // Common
  common_loading: string;
  common_error: string;
  common_retry: string;
  common_save: string;
  common_cancel: string;
  common_delete: string;
  common_search: string;
  common_back: string;
  common_next: string;
  common_view_all: string;
}

// ── English (default) ─────────────────────────────────────────

export const en: Translations = {
  nav_dashboard: 'Dashboard',
  nav_courses: 'Courses',
  nav_quizzes: 'Quizzes',
  nav_ai_tutor: 'AI Tutor',
  nav_downloads: 'Downloads',
  nav_progress: 'Progress',
  nav_settings: 'Settings',

  dash_welcome: 'Welcome back',
  dash_continue_learning: 'Continue Learning',
  dash_your_courses: 'Your Courses',
  dash_recent_quizzes: 'Recent Quizzes',
  dash_quick_actions: 'Quick Actions',
  dash_no_courses: 'No courses yet',
  dash_browse_courses: 'Browse Courses',

  courses_title: 'Course Catalog',
  courses_search: 'Search courses...',
  courses_all_subjects: 'All Subjects',
  courses_all_grades: 'All Grades',
  courses_no_results: 'No courses found',
  courses_lessons: 'lessons',
  courses_chapters: 'chapters',
  courses_start_learning: 'Start Learning',
  courses_continue: 'Continue',

  lesson_key_points: 'Key Points',
  lesson_related_quiz: 'Related Quiz',
  lesson_ask_ai: 'Ask AI Tutor',
  lesson_next: 'Next Lesson',
  lesson_previous: 'Previous',
  lesson_complete: 'Complete',

  quiz_start: 'Start Quiz',
  quiz_submit: 'Submit',
  quiz_time_left: 'Time Left',
  quiz_question: 'Question',
  quiz_of: 'of',
  quiz_score: 'Your Score',
  quiz_passed: 'Passed! 🎉',
  quiz_failed: 'Keep Practicing',
  quiz_retry: 'Try Again',
  quiz_back_to_lesson: 'Back to Lesson',

  ai_title: 'Vidya AI',
  ai_subtitle: 'Your AI learning assistant',
  ai_placeholder: 'Ask anything about your lesson...',
  ai_ask: 'Ask',
  ai_questions_left: 'questions left',
  ai_online: 'Online',
  ai_offline: 'Offline',
  ai_disclaimer: 'AI responses may not always be accurate. Verify important information.',
  ai_empty_title: 'Ask Vidya AI',
  ai_empty_desc: 'I can help you understand lessons, explain difficult concepts, and answer questions about any subject.',
  ai_new_chat: 'New Chat',
  ai_history: 'Chat History',

  progress_title: 'Progress & Analytics',
  progress_hours_learned: 'Hours Learned',
  progress_lessons_done: 'Lessons Done',
  progress_quiz_avg: 'Quiz Average',
  progress_achievements: 'Achievements',
  progress_weekly_activity: 'Weekly Activity',
  progress_subject_progress: 'Subject Progress',

  downloads_title: 'Downloads',
  downloads_cached: 'Cached',
  downloads_available: 'Available',
  downloads_storage: 'Storage Used',
  downloads_clear_all: 'Clear All Cached Content',

  settings_title: 'Settings',
  settings_account: 'Account',
  settings_interface_lang: 'Interface Language',
  settings_ai_lang: 'AI Tutor Language',
  settings_accessibility: 'Accessibility',
  settings_offline: 'Offline & Sync',
  settings_about: 'About Vidyapath',
  settings_sign_out: 'Sign Out',
  settings_first_name: 'First Name',
  settings_last_name: 'Last Name',
  settings_phone: 'Phone',
  settings_grade: 'Grade',
  settings_lang_saved: 'Language saved',
  settings_lang_desc: 'Select your preferred language for the app interface.',
  settings_ai_lang_desc: 'Select the language for AI Tutor responses.',
  settings_current: 'Currently',

  common_loading: 'Loading...',
  common_error: 'Something went wrong',
  common_retry: 'Retry',
  common_save: 'Save',
  common_cancel: 'Cancel',
  common_delete: 'Delete',
  common_search: 'Search',
  common_back: 'Back',
  common_next: 'Next',
  common_view_all: 'View All',
};

// ── Hindi ─────────────────────────────────────────────────────

export const hi: Translations = {
  nav_dashboard: 'डैशबोर्ड',
  nav_courses: 'कोर्स',
  nav_quizzes: 'क्विज़',
  nav_ai_tutor: 'AI ट्यूटर',
  nav_downloads: 'डाउनलोड्स',
  nav_progress: 'प्रगति',
  nav_settings: 'सेटिंग्स',

  dash_welcome: 'वापस स्वागत है',
  dash_continue_learning: 'सीखना जारी रखें',
  dash_your_courses: 'आपके कोर्स',
  dash_recent_quizzes: 'हाल की क्विज़',
  dash_quick_actions: 'त्वरित कार्य',
  dash_no_courses: 'अभी तक कोई कोर्स नहीं',
  dash_browse_courses: 'कोर्स देखें',

  courses_title: 'कोर्स कैटलॉग',
  courses_search: 'कोर्स खोजें...',
  courses_all_subjects: 'सभी विषय',
  courses_all_grades: 'सभी कक्षाएं',
  courses_no_results: 'कोई कोर्स नहीं मिला',
  courses_lessons: 'पाठ',
  courses_chapters: 'अध्याय',
  courses_start_learning: 'सीखना शुरू करें',
  courses_continue: 'जारी रखें',

  lesson_key_points: 'मुख्य बिंदु',
  lesson_related_quiz: 'संबंधित क्विज़',
  lesson_ask_ai: 'AI से पूछें',
  lesson_next: 'अगला पाठ',
  lesson_previous: 'पिछला',
  lesson_complete: 'पूरा हुआ',

  quiz_start: 'क्विज़ शुरू करें',
  quiz_submit: 'जमा करें',
  quiz_time_left: 'शेष समय',
  quiz_question: 'प्रश्न',
  quiz_of: 'में से',
  quiz_score: 'आपका स्कोर',
  quiz_passed: 'उत्तीर्ण! 🎉',
  quiz_failed: 'अभ्यास जारी रखें',
  quiz_retry: 'फिर से प्रयास करें',
  quiz_back_to_lesson: 'पाठ पर वापस',

  ai_title: 'विद्या AI',
  ai_subtitle: 'आपका AI शिक्षण सहायक',
  ai_placeholder: 'अपने पाठ के बारे में कुछ भी पूछें...',
  ai_ask: 'पूछें',
  ai_questions_left: 'प्रश्न शेष',
  ai_online: 'ऑनलाइन',
  ai_offline: 'ऑफलाइन',
  ai_disclaimer: 'AI उत्तर हमेशा सही नहीं हो सकते। महत्वपूर्ण जानकारी सत्यापित करें।',
  ai_empty_title: 'विद्या AI से पूछें',
  ai_empty_desc: 'मैं आपको पाठ समझने, कठिन अवधारणाओं को समझाने और किसी भी विषय के बारे में प्रश्नों का उत्तर देने में मदद कर सकता हूं।',
  ai_new_chat: 'नई चैट',
  ai_history: 'चैट इतिहास',

  progress_title: 'प्रगति और विश्लेषण',
  progress_hours_learned: 'सीखने के घंटे',
  progress_lessons_done: 'पूर्ण पाठ',
  progress_quiz_avg: 'क्विज़ औसत',
  progress_achievements: 'उपलब्धियां',
  progress_weekly_activity: 'साप्ताहिक गतिविधि',
  progress_subject_progress: 'विषय प्रगति',

  downloads_title: 'डाउनलोड्स',
  downloads_cached: 'कैश्ड',
  downloads_available: 'उपलब्ध',
  downloads_storage: 'स्टोरेज उपयोग',
  downloads_clear_all: 'सभी कैश्ड कंटेंट साफ़ करें',

  settings_title: 'सेटिंग्स',
  settings_account: 'खाता',
  settings_interface_lang: 'इंटरफ़ेस भाषा',
  settings_ai_lang: 'AI ट्यूटर भाषा',
  settings_accessibility: 'सुगम्यता',
  settings_offline: 'ऑफ़लाइन और सिंक',
  settings_about: 'विद्यापथ के बारे में',
  settings_sign_out: 'साइन आउट',
  settings_first_name: 'पहला नाम',
  settings_last_name: 'अंतिम नाम',
  settings_phone: 'फ़ोन',
  settings_grade: 'कक्षा',
  settings_lang_saved: 'भाषा सहेजी गई',
  settings_lang_desc: 'ऐप इंटरफ़ेस के लिए अपनी पसंदीदा भाषा चुनें।',
  settings_ai_lang_desc: 'AI ट्यूटर उत्तरों के लिए भाषा चुनें।',
  settings_current: 'वर्तमान',

  common_loading: 'लोड हो रहा है...',
  common_error: 'कुछ गलत हो गया',
  common_retry: 'पुनः प्रयास',
  common_save: 'सहेजें',
  common_cancel: 'रद्द करें',
  common_delete: 'हटाएं',
  common_search: 'खोजें',
  common_back: 'वापस',
  common_next: 'अगला',
  common_view_all: 'सभी देखें',
};

// ── Bengali ───────────────────────────────────────────────────

export const bn: Translations = { ...en,
  nav_dashboard: 'ড্যাশবোর্ড', nav_courses: 'কোর্স', nav_quizzes: 'কুইজ',
  nav_ai_tutor: 'AI টিউটর', nav_downloads: 'ডাউনলোডস', nav_progress: 'অগ্রগতি',
  nav_settings: 'সেটিংস', dash_welcome: 'স্বাগতম', settings_title: 'সেটিংস',
  settings_sign_out: 'সাইন আউট', common_loading: 'লোড হচ্ছে...', common_back: 'পিছনে',
  ai_title: 'বিদ্যা AI', ai_placeholder: 'আপনার পাঠ সম্পর্কে যেকোনো কিছু জিজ্ঞাসা করুন...',
  settings_interface_lang: 'ইন্টারফেস ভাষা', settings_ai_lang: 'AI টিউটর ভাষা',
  courses_title: 'কোর্স ক্যাটালগ', quiz_start: 'কুইজ শুরু করুন',
};

export const ta: Translations = { ...en,
  nav_dashboard: 'டாஷ்போர்டு', nav_courses: 'படிப்புகள்', nav_quizzes: 'வினாடி வினா',
  nav_ai_tutor: 'AI ஆசிரியர்', nav_downloads: 'பதிவிறக்கங்கள்', nav_progress: 'முன்னேற்றம்',
  nav_settings: 'அமைப்புகள்', dash_welcome: 'மீண்டும் வரவேற்கிறோம்', settings_title: 'அமைப்புகள்',
  settings_sign_out: 'வெளியேறு', common_loading: 'ஏற்றுகிறது...', common_back: 'பின்',
  ai_title: 'வித்யா AI', settings_interface_lang: 'இடைமுக மொழி', settings_ai_lang: 'AI ஆசிரியர் மொழி',
};

export const te: Translations = { ...en,
  nav_dashboard: 'డాష్‌బోర్డ్', nav_courses: 'కోర్సులు', nav_quizzes: 'క్విజ్',
  nav_ai_tutor: 'AI ట్యూటర్', nav_settings: 'సెట్టింగ్‌లు', dash_welcome: 'తిరిగి స్వాగతం',
  settings_title: 'సెట్టింగ్‌లు', settings_sign_out: 'సైన్ అవుట్',
  settings_interface_lang: 'ఇంటర్‌ఫేస్ భాష', settings_ai_lang: 'AI ట్యూటర్ భాష',
};

export const mr: Translations = { ...en,
  nav_dashboard: 'डॅशबोर्ड', nav_courses: 'अभ्यासक्रम', nav_quizzes: 'प्रश्नमंजूषा',
  nav_ai_tutor: 'AI शिक्षक', nav_settings: 'सेटिंग्ज', dash_welcome: 'पुन्हा स्वागत',
  settings_title: 'सेटिंग्ज', settings_sign_out: 'साइन आउट',
  settings_interface_lang: 'इंटरफेस भाषा', settings_ai_lang: 'AI शिक्षक भाषा',
};

export const gu: Translations = { ...en,
  nav_dashboard: 'ડેશબોર્ડ', nav_courses: 'અભ્યાસક્રમ', nav_quizzes: 'ક્વિઝ',
  nav_ai_tutor: 'AI ટ્યુટર', nav_settings: 'સેટિંગ્સ', dash_welcome: 'પાછા આવકાર',
  settings_title: 'સેટિંગ્સ', settings_sign_out: 'સાઇન આઉટ',
  settings_interface_lang: 'ઇન્ટરફેસ ભાષા', settings_ai_lang: 'AI ટ્યુટર ભાષા',
};

export const kn: Translations = { ...en,
  nav_dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', nav_courses: 'ಕೋರ್ಸ್‌ಗಳು', nav_quizzes: 'ಕ್ವಿಜ್',
  nav_ai_tutor: 'AI ಬೋಧಕ', nav_settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು', dash_welcome: 'ಮರಳಿ ಸ್ವಾಗತ',
  settings_title: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು', settings_sign_out: 'ಸೈನ್ ಔಟ್',
  settings_interface_lang: 'ಇಂಟರ್ಫೇಸ್ ಭಾಷೆ', settings_ai_lang: 'AI ಬೋಧಕ ಭಾಷೆ',
};

export const ml: Translations = { ...en,
  nav_dashboard: 'ഡാഷ്‌ബോർഡ്', nav_courses: 'കോഴ്‌സുകൾ', nav_quizzes: 'ക്വിസ്',
  nav_ai_tutor: 'AI ട്യൂട്ടർ', nav_settings: 'ക്രമീകരണങ്ങൾ', dash_welcome: 'വീണ്ടും സ്വാഗതം',
  settings_title: 'ക്രമീകരണങ്ങൾ', settings_sign_out: 'സൈൻ ഔട്ട്',
  settings_interface_lang: 'ഇന്റർഫേസ് ഭാഷ', settings_ai_lang: 'AI ട്യൂട്ടർ ഭാഷ',
};

export const pa: Translations = { ...en,
  nav_dashboard: 'ਡੈਸ਼ਬੋਰਡ', nav_courses: 'ਕੋਰਸ', nav_quizzes: 'ਕੁਇਜ਼',
  nav_ai_tutor: 'AI ਟਿਊਟਰ', nav_settings: 'ਸੈਟਿੰਗਾਂ', dash_welcome: 'ਵਾਪਸ ਸੁਆਗਤ ਹੈ',
  settings_title: 'ਸੈਟਿੰਗਾਂ', settings_sign_out: 'ਸਾਈਨ ਆਊਟ',
  settings_interface_lang: 'ਇੰਟਰਫੇਸ ਭਾਸ਼ਾ', settings_ai_lang: 'AI ਟਿਊਟਰ ਭਾਸ਼ਾ',
};

export const or: Translations = { ...en,
  nav_dashboard: 'ଡ୍ୟାଶବୋର୍ଡ', nav_courses: 'ପାଠ୍ୟକ୍ରମ', nav_quizzes: 'କୁଇଜ୍',
  nav_ai_tutor: 'AI ଶିକ୍ଷକ', nav_settings: 'ସେଟିଂସ୍', dash_welcome: 'ପୁଣି ସ୍ୱାଗତ',
  settings_title: 'ସେଟିଂସ୍', settings_sign_out: 'ସାଇନ ଆଉଟ',
  settings_interface_lang: 'ଇଣ୍ଟରଫେସ ଭାଷା', settings_ai_lang: 'AI ଶିକ୍ଷକ ଭାଷା',
};

export const ur: Translations = { ...en,
  nav_dashboard: 'ڈیش بورڈ', nav_courses: 'کورسز', nav_quizzes: 'کوئز',
  nav_ai_tutor: 'AI ٹیوٹر', nav_settings: 'سیٹنگز', dash_welcome: 'واپسی پر خوش آمدید',
  settings_title: 'سیٹنگز', settings_sign_out: 'سائن آؤٹ',
  settings_interface_lang: 'انٹرفیس زبان', settings_ai_lang: 'AI ٹیوٹر زبان',
};

// ── Language map ──────────────────────────────────────────────

export const translations: Record<string, Translations> = {
  en, hi, bn, ta, te, mr, gu, kn, ml, pa, or, ur,
};
