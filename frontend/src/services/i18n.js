/**
 * i18n — Hindi/English language toggle.
 */

const translations = {
  en: {
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.subtitle': 'Overview of your inspections and compliance stats',
    'dashboard.totalInspections': 'Total',
    'dashboard.compliant': 'Passed',
    'dashboard.nonCompliant': 'Failed',
    'dashboard.needsReview': 'Needs Review',
    'dashboard.newInspection': '+ New Inspection',
    'dashboard.askCopilot': 'Ask a Question',
    'dashboard.demoEval': 'TRY A SAMPLE',
    'dashboard.demoSubtitle': 'Test with pre-loaded examples',
    'dashboard.runAI': 'Try this sample',
    'dashboard.recentInspections': 'Recent Inspections',
    'dashboard.viewAll': 'View All',
    'dashboard.noInspections': 'No inspections yet',
    'dashboard.complianceDist': 'Compliance Breakdown',
    'dashboard.scoreDist': 'Score Distribution',
    'dashboard.topViolations': 'Most Common Violations',
    'dashboard.complianceRate': 'Pass Rate',
    'dashboard.avgScore': 'Avg Score',
    'dashboard.uniqueViolations': 'Unique Violations',

    // Sidebar
    'nav.dashboard': 'Dashboard',
    'nav.newInspection': 'New Inspection',
    'nav.history': 'Past Inspections',
    'nav.reports': 'Reports',
    'nav.settings': 'Rules & Settings',
    'nav.admin': 'Admin Panel',

    // Header
    'header.dashboard.title': 'Dashboard',
    'header.dashboard.subtitle': '',
    'header.newInspection.title': 'Scan a Package',
    'header.newInspection.subtitle': 'Upload a label photo to check compliance',
    'header.analysis.title': 'Analyzing...',
    'header.analysis.subtitle': '',
    'header.results.title': 'Results',
    'header.results.subtitle': '',
    'header.history.title': 'Past Inspections',
    'header.history.subtitle': '',
    'header.reports.title': 'Compliance Report',
    'header.reports.subtitle': '',
    'header.settings.title': 'Rules & Settings',
    'header.settings.subtitle': '',
    'header.admin.title': 'Admin Panel',
    'header.admin.subtitle': 'Manage officers and access control',

    // Common
    'common.compliant': 'Compliant',
    'common.nonCompliant': 'Non-Compliant',
    'common.needsReview': 'Needs Review',
    'common.print': 'Print',
    'common.downloadPDF': 'Download PDF',
    'common.back': 'Back',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.language': 'Language',
    'common.english': 'English',
    'common.hindi': 'हिन्दी',
  },

  hi: {
    // Dashboard
    'dashboard.title': 'डैशबोर्ड',
    'dashboard.subtitle': 'आपके निरीक्षण और अनुपालन आँकड़ों का अवलोकन',
    'dashboard.totalInspections': 'कुल',
    'dashboard.compliant': 'पास',
    'dashboard.nonCompliant': 'फेल',
    'dashboard.needsReview': 'समीक्षा ज़रूरी',
    'dashboard.newInspection': '+ नया निरीक्षण',
    'dashboard.askCopilot': 'सवाल पूछें',
    'dashboard.demoEval': 'सैंपल आज़माएं',
    'dashboard.demoSubtitle': 'पहले से लोड किए गए उदाहरणों से टेस्ट करें',
    'dashboard.runAI': 'यह सैंपल आज़माएं',
    'dashboard.recentInspections': 'हालिया निरीक्षण',
    'dashboard.viewAll': 'सभी देखें',
    'dashboard.noInspections': 'अभी तक कोई निरीक्षण नहीं',
    'dashboard.complianceDist': 'अनुपालन विवरण',
    'dashboard.scoreDist': 'स्कोर वितरण',
    'dashboard.topViolations': 'सबसे आम उल्लंघन',
    'dashboard.complianceRate': 'पास दर',
    'dashboard.avgScore': 'औसत स्कोर',
    'dashboard.uniqueViolations': 'अद्वितीय उल्लंघन',

    // Sidebar
    'nav.dashboard': 'डैशबोर्ड',
    'nav.newInspection': 'नया निरीक्षण',
    'nav.history': 'पिछले निरीक्षण',
    'nav.reports': 'रिपोर्ट',
    'nav.settings': 'नियम और सेटिंग्स',
    'nav.admin': 'एडमिन पैनल',

    // Header
    'header.dashboard.title': 'डैशबोर्ड',
    'header.dashboard.subtitle': '',
    'header.newInspection.title': 'पैकेज स्कैन करें',
    'header.newInspection.subtitle': 'अनुपालन जाँच के लिए लेबल की फ़ोटो अपलोड करें',
    'header.analysis.title': 'विश्लेषण जारी...',
    'header.analysis.subtitle': '',
    'header.results.title': 'परिणाम',
    'header.results.subtitle': '',
    'header.history.title': 'पिछले निरीक्षण',
    'header.history.subtitle': '',
    'header.reports.title': 'अनुपालन रिपोर्ट',
    'header.reports.subtitle': '',
    'header.settings.title': 'नियम और सेटिंग्स',
    'header.settings.subtitle': '',
    'header.admin.title': 'एडमिन पैनल',
    'header.admin.subtitle': 'अधिकारी और एक्सेस प्रबंधन',

    // Common
    'common.compliant': 'अनुपालन',
    'common.nonCompliant': 'गैर-अनुपालन',
    'common.needsReview': 'समीक्षा ज़रूरी',
    'common.print': 'प्रिंट',
    'common.downloadPDF': 'PDF डाउनलोड',
    'common.back': 'वापस',
    'common.search': 'खोजें',
    'common.filter': 'फ़िल्टर',
    'common.language': 'भाषा',
    'common.english': 'English',
    'common.hindi': 'हिन्दी',
  },
};

const LANG_KEY = 'sih26034_language';

export function getLanguage() {
  return localStorage.getItem(LANG_KEY) || 'en';
}

export function setLanguage(lang) {
  localStorage.setItem(LANG_KEY, lang);
}

export function t(key) {
  const lang = getLanguage();
  return translations[lang]?.[key] || translations['en']?.[key] || key;
}

export default translations;
