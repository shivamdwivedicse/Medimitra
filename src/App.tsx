import { HeartPulse, Trash2 } from 'lucide-react';
import { lazy, Suspense, useMemo } from 'react';
import { Backdrop } from './components/Backdrop';
import { LoadingState } from './components/LoadingState';
import { Tabs, type TabItem } from './components/Tabs';
import { useAnalysis } from './hooks/useAnalysis';
import { getTranslations } from './i18n';

const UploadPage = lazy(() => import('./pages/UploadPage'));
const ReportPage = lazy(() => import('./pages/ReportPage'));
const EmergencyPage = lazy(() => import('./pages/EmergencyPage'));

/**
 * Root MediMitra application shell with semantic landmarks, accessible 3-tab navigation,
 * lazy-loaded views, and session-only privacy controls.
 * @returns The application shell and active tab view.
 */
export default function App() {
  const {
    activeTab,
    setActiveTab,
    language,
    setLanguage,
    files,
    notes,
    setNotes,
    report,
    isAnalyzing,
    loadingStep,
    error,
    clearError,
    addFiles,
    removeFile,
    appendVoiceTranscript,
    runAnalysis,
    clearAllData,
  } = useAnalysis();

  const t = useMemo(() => getTranslations(language), [language]);

  const tabItems: TabItem[] = useMemo(
    () => [
      { id: 'upload', label: t.tabs.upload },
      { id: 'report', label: t.tabs.report },
      { id: 'emergency', label: t.tabs.emergency },
    ],
    [t.tabs.emergency, t.tabs.report, t.tabs.upload],
  );

  return (
    <div className="min-h-screen flex flex-col text-[#1C1917]">
      <Backdrop />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#0F766E] focus:px-5 focus:py-3 focus:text-white focus:font-bold"
      >
        {t.skipToContent}
      </a>

      <header className="no-print glass-header">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span aria-hidden="true" className="logo-cube">
              <HeartPulse className="h-6 w-6" />
            </span>
            <span className="text-2xl font-extrabold tracking-tight text-[#1C1917] font-['Plus_Jakarta_Sans',sans-serif]">
              {t.appName}
            </span>
          </div>

          <nav
            aria-label={t.appName}
            className="order-3 lg:order-2 w-full lg:w-auto"
          >
            <Tabs
              tabs={tabItems}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              ariaLabel={t.appName}
            />
          </nav>

          <div className="order-2 lg:order-3 shrink-0">
            <button
              type="button"
              onClick={clearAllData}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-base font-semibold text-[#1C1917] hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 aria-hidden="true" className="h-4 w-4 text-stone-700" />
              <span>{t.clearAllData}</span>
            </button>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
      >
        <div
          key={activeTab}
          className="page-enter"
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
        >
          <Suspense
            fallback={
              <LoadingState
                title={t.loading.title}
                stepText={t.loading.steps[0]}
              />
            }
          >
            {activeTab === 'upload' && (
              <UploadPage
                t={t}
                language={language}
                onChangeLanguage={setLanguage}
                files={files}
                onFilesSelected={addFiles}
                onRemoveFile={removeFile}
                notes={notes}
                onNotesChange={setNotes}
                onVoiceTranscript={appendVoiceTranscript}
                onAnalyze={runAnalysis}
                isAnalyzing={isAnalyzing}
                loadingStep={loadingStep}
                error={error}
                onDismissError={clearError}
              />
            )}

            {activeTab === 'report' && (
              <ReportPage
                t={t}
                language={language}
                report={report}
                error={error}
                onDismissError={clearError}
                onGoToUpload={() => setActiveTab('upload')}
              />
            )}

            {activeTab === 'emergency' && (
              <EmergencyPage
                t={t}
                report={report}
                onGoToUpload={() => setActiveTab('upload')}
              />
            )}
          </Suspense>
        </div>
      </main>

      <footer className="no-print border-t border-teal-900/10 bg-white/70 backdrop-blur py-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-base text-stone-600 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="font-semibold text-[#1C1917]">{t.appName}</p>
          <p>{t.emergency.disclaimer}</p>
        </div>
      </footer>
    </div>
  );
}
