import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  FileText,
  Image as ImageIcon,
  Zap,
  BarChart3,
  Settings,
  HelpCircle,
  X,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Stethoscope,
  Brain,
  ShieldCheck,
  Microscope,
  Heart,
  Wifi,
  WifiOff,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import {
  SCENARIOS,
  PROCESSING_STEPS,
  simulateProcessing,
  type ClinicalScenario,
  type FusionResult,
  type LabReport,
} from './fusionEngine';
import { checkBackend, runFusionAnalysis } from './apiClient';
import RiskChart from './RiskChart';

type AppState = 'upload' | 'processing' | 'results';
type NavTab = 'diagnosis' | 'scenarios' | 'about';
type AnalysisMode = 'demo' | 'live';

function App() {
  const [navTab, setNavTab] = useState<NavTab>('diagnosis');
  const [appState, setAppState] = useState<AppState>('upload');
  const [selectedScenario, setSelectedScenario] = useState<ClinicalScenario | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentStep, setCurrentStep] = useState(-1);
  const [fusionResult, setFusionResult] = useState<FusionResult | null>(null);
  const [labReport, setLabReport] = useState<LabReport | null>(null);

  // Backend integration
  const [backendAvailable, setBackendAvailable] = useState(false);
  const [backendModel, setBackendModel] = useState('');
  const [mode, setMode] = useState<AnalysisMode>('demo');
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Check backend on mount
  useEffect(() => {
    checkBackend().then((status) => {
      setBackendAvailable(status.available);
      if (status.available) {
        setBackendModel(status.model);
        setMode('live');
      }
    });
  }, []);

  const canAnalyze = pdfFile && imageFile;
  const isLiveMode = mode === 'live' && backendAvailable;

  const handleDemoPick = useCallback((scenario: ClinicalScenario) => {
    setSelectedScenario(scenario);
    setMode('demo');
    setPdfFile(new File(['demo'], `${scenario.name}_lab_report.pdf`, { type: 'application/pdf' }));
    setImageFile(new File(['demo'], `${scenario.name}_medical_image.dcm`, { type: 'image/png' }));
  }, []);

  const handleAnalyze = useCallback(async () => {
    setAppState('processing');
    setCurrentStep(-1);
    setAnalysisError(null);

    if (isLiveMode && pdfFile && imageFile) {
      // ---- LIVE MODE: Real Gemma 4 backend ----
      try {
        setCurrentStep(0); // Extracting biomarkers
        const result = await runFusionAnalysis(pdfFile, imageFile, (step) => {
          if (step.includes('Uploading')) setCurrentStep(0);
          else if (step.includes('fusion')) setCurrentStep(2);
        });

        // Convert backend response to FusionResult
        const fusion = result.fusion_result;
        setFusionResult(fusion as unknown as FusionResult);

        // Convert lab data for biomarker table
        const labData = result.lab_data as Record<string, unknown>;
        if (labData && labData.biomarkers) {
          setLabReport(labData as unknown as LabReport);
        }

        setAppState('results');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setAnalysisError(msg);
        setAppState('upload');
      }
    } else if (selectedScenario) {
      // ---- DEMO MODE: Synthetic clinical personas ----
      setLabReport(selectedScenario.lab);
      simulateProcessing(
        (step) => setCurrentStep(step),
        () => {
          setFusionResult(selectedScenario.result);
          setAppState('results');
        }
      );
    }
  }, [isLiveMode, pdfFile, imageFile, selectedScenario]);

  const handleReset = useCallback(() => {
    setAppState('upload');
    setSelectedScenario(null);
    setPdfFile(null);
    setImageFile(null);
    setCurrentStep(-1);
    setFusionResult(null);
    setLabReport(null);
    setAnalysisError(null);
  }, []);

  return (
    <>
      {/* Animated Background */}
      <div className="animated-bg" />
      <div className="grid-overlay" />

      <div className="app-layout">
        {/* Sidebar */}
        <nav className="sidebar" id="main-sidebar">
          <div className="sidebar-logo" id="logo">
            <Activity />
          </div>
          <div className="sidebar-nav">
            <button
              className={`sidebar-btn ${navTab === 'diagnosis' ? 'active' : ''}`}
              onClick={() => setNavTab('diagnosis')}
              title="Diagnosis"
              id="nav-diagnosis"
            >
              <Stethoscope />
            </button>
            <button
              className={`sidebar-btn ${navTab === 'scenarios' ? 'active' : ''}`}
              onClick={() => setNavTab('scenarios')}
              title="Clinical Scenarios"
              id="nav-scenarios"
            >
              <Microscope />
            </button>
            <button
              className={`sidebar-btn ${navTab === 'about' ? 'active' : ''}`}
              onClick={() => setNavTab('about')}
              title="About"
              id="nav-about"
            >
              <HelpCircle />
            </button>
          </div>
          <div className="sidebar-footer">
            <button className="sidebar-btn" title="Settings" id="nav-settings">
              <Settings />
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <main className="main-content">
          <AnimatePresence mode="wait">
            {navTab === 'diagnosis' && (
              <motion.div
                key="diagnosis"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                {/* Header */}
                <header className="page-header" id="page-header">
                  <div className="page-header-top">
                    <h1 className="page-title">
                      <span className="text-gradient">MedFusion</span> AI
                    </h1>
                    <span className="header-badge">
                      <span className="dot" />
                      Gemma 4 Powered
                    </span>
                    {/* Mode Toggle */}
                    <button
                      className="header-badge"
                      onClick={() => setMode(mode === 'demo' ? 'live' : 'demo')}
                      style={{
                        cursor: backendAvailable ? 'pointer' : 'not-allowed',
                        background: isLiveMode ? 'var(--accent-green-dim)' : 'var(--accent-purple-dim)',
                        color: isLiveMode ? 'var(--accent-green)' : 'var(--accent-purple)',
                        border: `1px solid ${isLiveMode ? 'rgba(0,255,136,0.2)' : 'rgba(112,0,255,0.2)'}`,
                        opacity: backendAvailable ? 1 : 0.5,
                      }}
                      disabled={!backendAvailable}
                      title={backendAvailable ? 'Toggle between Live AI and Demo mode' : 'Backend not available — running in Demo mode'}
                      id="mode-toggle"
                    >
                      {isLiveMode ? <Wifi size={10} /> : <WifiOff size={10} />}
                      {isLiveMode ? 'LIVE AI' : 'DEMO'}
                      {isLiveMode ? <ToggleRight size={12} /> : <ToggleLeft size={12} />}
                    </button>
                  </div>
                  <p className="page-subtitle">
                    Multi-source medical intelligence — fusing lab reports and medical imaging for
                    comprehensive diagnostic insights.
                    {isLiveMode && <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}> · Backend connected ({backendModel})</span>}
                  </p>
                </header>

                {/* Error Display */}
                {analysisError && (
                  <motion.div
                    className="disclaimer"
                    style={{ background: 'var(--accent-red-dim)', borderColor: 'rgba(255,51,102,0.15)', color: 'var(--accent-red)', marginBottom: '24px' }}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <AlertTriangle size={16} />
                    <span><strong>Analysis Error:</strong> {analysisError}</span>
                    <button onClick={() => setAnalysisError(null)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', marginLeft: 'auto' }}><X size={14} /></button>
                  </motion.div>
                )}

                {/* State Router */}
                <AnimatePresence mode="wait">
                  {appState === 'upload' && (
                    <UploadSection
                      key="upload"
                      pdfFile={pdfFile}
                      imageFile={imageFile}
                      selectedScenario={selectedScenario}
                      canAnalyze={!!canAnalyze}
                      isLiveMode={isLiveMode}
                      onPdfChange={(f) => { setPdfFile(f); if (f && f.size > 10) setMode(backendAvailable ? 'live' : 'demo'); }}
                      onImageChange={(f) => { setImageFile(f); if (f && f.size > 10) setMode(backendAvailable ? 'live' : 'demo'); }}
                      onDemoPick={handleDemoPick}
                      onAnalyze={handleAnalyze}
                    />
                  )}
                  {appState === 'processing' && (
                    <ProcessingSection key="processing" currentStep={currentStep} />
                  )}
                  {appState === 'results' && fusionResult && (
                    <ResultsSection
                      key="results"
                      result={fusionResult}
                      scenario={selectedScenario}
                      labReport={labReport}
                      onReset={handleReset}
                    />
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {navTab === 'scenarios' && (
              <motion.div
                key="scenarios"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <ScenariosPage onSelect={(s) => { handleDemoPick(s); setNavTab('diagnosis'); }} />
              </motion.div>
            )}

            {navTab === 'about' && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <AboutPage />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </>
  );
}

// ================================================================
// Upload Section
// ================================================================

interface UploadSectionProps {
  pdfFile: File | null;
  imageFile: File | null;
  selectedScenario: ClinicalScenario | null;
  canAnalyze: boolean;
  isLiveMode: boolean;
  onPdfChange: (f: File | null) => void;
  onImageChange: (f: File | null) => void;
  onDemoPick: (s: ClinicalScenario) => void;
  onAnalyze: () => void;
}

function UploadSection({
  pdfFile,
  imageFile,
  selectedScenario,
  canAnalyze,
  isLiveMode,
  onPdfChange,
  onImageChange,
  onDemoPick,
  onAnalyze,
}: UploadSectionProps) {
  return (
    <motion.div
      className="upload-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.35 }}
    >
      {/* Demo Scenario Selector */}
      <div className="section-label">Select a Clinical Scenario</div>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' }}>
        {SCENARIOS.map((s) => (
          <motion.button
            key={s.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onDemoPick(s)}
            className="glass-panel"
            id={`scenario-${s.id}`}
            style={{
              padding: '16px 20px',
              cursor: 'pointer',
              border: selectedScenario?.id === s.id ? '1px solid var(--accent-cyan)' : '1px solid var(--glass-border)',
              background: selectedScenario?.id === s.id ? 'var(--accent-cyan-dim)' : 'var(--glass-bg)',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              flex: '1 1 200px',
              minWidth: '200px',
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 700, color: selectedScenario?.id === s.id ? 'var(--accent-cyan)' : 'var(--text-primary)' }}>
              {s.name}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.description}</span>
            <span className="format-tag" style={{ alignSelf: 'flex-start', marginTop: '4px' }}>
              {s.category}
            </span>
          </motion.button>
        ))}
      </div>

      {/* Upload Zones */}
      <div className="section-label">Upload Medical Data</div>
      <div className="upload-grid">
        {/* PDF Upload */}
        <UploadZone
          type="pdf"
          file={pdfFile}
          onFileChange={onPdfChange}
          title="Lab Report (PDF)"
          desc="Upload a blood panel, pathology, or biochemistry report"
          formats={['PDF', 'TXT']}
          icon={<FileText />}
        />

        {/* Image Upload */}
        <UploadZone
          type="image"
          file={imageFile}
          onFileChange={onImageChange}
          title="Medical Image"
          desc="Upload an X-ray, CT scan, dermoscopy, or MRI image"
          formats={['PNG', 'JPG', 'DICOM']}
          icon={<ImageIcon />}
        />
      </div>

      {/* Analyze Button */}
      <div className="analyze-section">
        <motion.button
          className="analyze-btn"
          disabled={!canAnalyze}
          onClick={onAnalyze}
          whileHover={canAnalyze ? { scale: 1.03 } : {}}
          whileTap={canAnalyze ? { scale: 0.97 } : {}}
          id="analyze-btn"
        >
          <Zap size={18} />
          <span>{isLiveMode ? 'Run Live Gemma 4 Analysis' : 'Run Fusion Analysis'}</span>
          <ArrowRight size={16} />
        </motion.button>
      </div>

      {/* Disclaimer */}
      <div className="disclaimer" id="disclaimer">
        <AlertTriangle size={16} />
        <span>
          <strong>Medical Disclaimer:</strong> MedFusion AI is a research demonstration tool and
          should not be used for actual clinical decisions. Always consult a qualified healthcare
          provider.
        </span>
      </div>
    </motion.div>
  );
}

// ================================================================
// Upload Zone (individual)
// ================================================================

interface UploadZoneProps {
  type: 'pdf' | 'image';
  file: File | null;
  onFileChange: (f: File | null) => void;
  title: string;
  desc: string;
  formats: string[];
  icon: React.ReactNode;
}

function UploadZone({ type, file, onFileChange, title, desc, formats, icon }: UploadZoneProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) onFileChange(dropped);
    },
    [onFileChange]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0];
      if (selected) onFileChange(selected);
    },
    [onFileChange]
  );

  return (
    <div>
      {!file ? (
        <label
          className={`upload-zone ${dragOver ? 'active-drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          id={`upload-zone-${type}`}
        >
          <input
            type="file"
            accept={type === 'pdf' ? '.pdf,.txt' : '.png,.jpg,.jpeg,.dcm'}
            onChange={handleFileInput}
            style={{ display: 'none' }}
          />
          <motion.div
            className={`upload-icon-wrapper ${type === 'image' ? 'image-icon' : ''}`}
            animate={dragOver ? { scale: 1.1 } : { scale: 1 }}
          >
            {icon}
          </motion.div>
          <span className="upload-zone-title">{title}</span>
          <span className="upload-zone-desc">{desc}</span>
          <div className="upload-zone-formats">
            {formats.map((f) => (
              <span key={f} className="format-tag">{f}</span>
            ))}
          </div>
        </label>
      ) : (
        <motion.div
          className="file-preview"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', damping: 20 }}
        >
          <div className={`file-preview-icon ${type}`}>
            {type === 'pdf' ? <FileText size={18} /> : <ImageIcon size={18} />}
          </div>
          <div className="file-preview-info">
            <div className="file-preview-name">{file.name}</div>
            <div className="file-preview-meta">
              {type === 'pdf' ? 'Lab Report' : 'Medical Image'} · {(file.size / 1024).toFixed(1)} KB
            </div>
          </div>
          <button
            className="file-remove-btn"
            onClick={() => onFileChange(null)}
            id={`remove-${type}`}
          >
            <X />
          </button>
        </motion.div>
      )}
    </div>
  );
}

// ================================================================
// Processing Section
// ================================================================

function ProcessingSection({ currentStep }: { currentStep: number }) {
  return (
    <motion.div
      className="processing-overlay glass-panel-elevated"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      id="processing-panel"
    >
      <div className="processing-spinner">
        <div className="ring" />
        <div className="ring" />
        <div className="ring" />
        <div className="core">
          <Brain size={18} />
        </div>
      </div>
      <h2 className="processing-title">
        <span className="text-gradient">Fusion Analysis</span> in Progress
      </h2>
      <div className="processing-steps">
        {PROCESSING_STEPS.map((step, i) => (
          <motion.div
            key={step.id}
            className={`processing-step ${i === currentStep ? 'active' : ''} ${i < currentStep ? 'done' : ''}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <span className="processing-step-icon">
              {i < currentStep ? (
                <CheckCircle2 size={16} />
              ) : i === currentStep ? (
                <Loader2 size={16} className="spin-icon" />
              ) : (
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--text-muted)', display: 'block', margin: '0 auto' }} />
              )}
            </span>
            <span>{step.label}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ================================================================
// Results Section
// ================================================================

interface ResultsSectionProps {
  result: FusionResult;
  scenario: ClinicalScenario | null;
  labReport: LabReport | null;
  onReset: () => void;
}

function ResultsSection({ result, scenario, labReport, onReset }: ResultsSectionProps) {
  const displayLab = labReport || scenario?.lab;
  const patientInfo = displayLab?.patient;
  return (
    <motion.div
      className="results-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      id="results-section"
    >
      {/* Results Header */}
      <div className="results-header">
        <div>
          <h2>
            <span className="text-gradient">Fusion Diagnosis Report</span>
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {patientInfo ? `Patient ${patientInfo.id || 'N/A'} · ${patientInfo.age || '?'}y ${patientInfo.sex || '?'} · ${patientInfo.date || 'N/A'}` : 'Live Analysis Result'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span className={`risk-badge ${result.riskLevel}`}>
            {result.riskLevel === 'high' ? <AlertTriangle size={12} /> : <ShieldCheck size={12} />}
            {result.riskLevel} Risk
          </span>
          <motion.button
            className="analyze-btn"
            onClick={onReset}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            style={{ padding: '8px 20px', fontSize: '13px' }}
            id="new-analysis-btn"
          >
            New Analysis
          </motion.button>
        </div>
      </div>

      <div className="results-grid">
        {/* Primary Diagnosis */}
        <motion.div
          className="diagnosis-card glass-panel results-grid-full"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          id="diagnosis-card"
        >
          <div className="diagnosis-card-header">
            <span className="diagnosis-card-title">
              <Stethoscope size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Combined Diagnosis
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              Confidence: {result.confidence}%
            </span>
          </div>
          <div className="diagnosis-content">
            <h3>{result.diagnosisTitle}</h3>
            {result.fusionNarrative.split('\n\n').map((para, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: para.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
            ))}
          </div>
        </motion.div>

        {/* Lab Evidence */}
        <motion.div
          className="diagnosis-card glass-panel"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          id="lab-evidence-card"
        >
          <div className="diagnosis-card-header">
            <span className="diagnosis-card-title">
              <FileText size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Lab Evidence
            </span>
          </div>
          <ul className="evidence-list">
            {result.labEvidence.map((ev, i) => (
              <li key={i} className="evidence-item">
                <span className="icon"><CheckCircle2 size={14} /></span>
                <span dangerouslySetInnerHTML={{ __html: ev.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Image Evidence */}
        <motion.div
          className="diagnosis-card glass-panel"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          id="image-evidence-card"
        >
          <div className="diagnosis-card-header">
            <span className="diagnosis-card-title">
              <ImageIcon size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Imaging Evidence
            </span>
          </div>
          <ul className="evidence-list">
            {result.imageEvidence.map((ev, i) => (
              <li key={i} className="evidence-item">
                <span className="icon"><CheckCircle2 size={14} /></span>
                <span dangerouslySetInnerHTML={{ __html: ev.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Multi-Source Correlations */}
        <motion.div
          className="diagnosis-card glass-panel results-grid-full"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          id="correlations-card"
        >
          <div className="diagnosis-card-header">
            <span className="diagnosis-card-title">
              <Zap size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Multi-Source Correlations
            </span>
            <span className="header-badge" style={{ fontSize: '10px' }}>
              <span className="dot" />
              Fusion Intelligence
            </span>
          </div>
          <ul className="evidence-list">
            {result.correlations.map((c, i) => (
              <li key={i} className="evidence-item">
                <span className="icon" style={{ color: 'var(--accent-purple)' }}>
                  <Brain size={14} />
                </span>
                <span dangerouslySetInnerHTML={{ __html: c.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Biomarker Table */}
        <motion.div
          className="diagnosis-card glass-panel"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          id="biomarker-table-card"
        >
          <div className="diagnosis-card-header">
            <span className="diagnosis-card-title">
              <BarChart3 size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Biomarker Panel
            </span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="biomarker-table">
              <thead>
                <tr>
                  <th>Marker</th>
                  <th>Value</th>
                  <th>Reference</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(displayLab?.biomarkers || []).map((bm, i) => (
                  <tr key={i}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{bm.name}</td>
                    <td>
                      <span className={`biomarker-value ${bm.status}`}>
                        {bm.value} {bm.unit}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{bm.reference}</td>
                    <td>
                      <span className={`biomarker-status ${bm.status}`}>
                        {bm.status === 'high' ? '↑ HIGH' : bm.status === 'low' ? '↓ LOW' : '— NORMAL'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Risk Visualization */}
        <motion.div
          className="diagnosis-card glass-panel"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          id="risk-chart-card"
        >
          <div className="diagnosis-card-header">
            <span className="diagnosis-card-title">
              <Activity size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Risk Stratification
            </span>
          </div>
          <div className="chart-container">
            <RiskChart riskFactors={result.riskFactors} />
          </div>
        </motion.div>

        {/* Recommendations */}
        <motion.div
          className="diagnosis-card glass-panel results-grid-full"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          id="recommendations-card"
        >
          <div className="diagnosis-card-header">
            <span className="diagnosis-card-title">
              <Heart size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Clinical Recommendations
            </span>
          </div>
          <ul className="recommendations-list">
            {result.recommendations.map((rec, i) => (
              <li key={i} className="recommendation-item">
                <span className="recommendation-number">{i + 1}</span>
                <span
                  className="recommendation-text"
                  dangerouslySetInnerHTML={{ __html: rec.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
                />
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Model Bar */}
      <div className="model-bar" id="model-bar">
        <span className="model-bar-label">Model:</span>
        <span className="model-bar-chip">{result.modelUsed}</span>
        <span className="model-bar-divider" />
        <span>Processing: {result.processingTime}</span>
        <span className="model-bar-divider" />
        <span>Architecture: Multi-Source Fusion</span>
        <span className="model-bar-divider" />
        <span>Data Sources: Lab Report + Medical Image</span>
      </div>

      {/* Disclaimer */}
      <div className="disclaimer">
        <AlertTriangle size={16} />
        <span>
          <strong>Medical Disclaimer:</strong> This is a research demonstration. Results are
          generated from synthetic clinical personas and should not be used for actual medical
          decisions.
        </span>
      </div>
    </motion.div>
  );
}

// ================================================================
// Scenarios Page
// ================================================================

function ScenariosPage({ onSelect }: { onSelect: (s: ClinicalScenario) => void }) {
  return (
    <div>
      <header className="page-header">
        <h1 className="page-title">
          <span className="text-gradient">Clinical</span> Scenarios
        </h1>
        <p className="page-subtitle">
          Explore pre-built fusion scenarios demonstrating multi-source diagnostic intelligence
          across different medical specialties.
        </p>
      </header>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {SCENARIOS.map((s, i) => (
          <motion.div
            key={s.id}
            className="glass-panel"
            style={{ padding: '24px', cursor: 'pointer' }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.01, borderColor: 'var(--border-active)' }}
            onClick={() => onSelect(s)}
            id={`scenario-card-${s.id}`}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>{s.name}</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                  {s.description}
                </p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="format-tag">{s.category}</span>
                  <span className="format-tag">{s.lab.biomarkers.length} Biomarkers</span>
                  <span className="format-tag">{s.image.findings.length} Image Findings</span>
                  <span className="format-tag">{s.result.riskLevel} Risk</span>
                </div>
              </div>
              <motion.div whileHover={{ x: 4 }}>
                <ArrowRight size={20} style={{ color: 'var(--accent-cyan)' }} />
              </motion.div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ================================================================
// About Page
// ================================================================

function AboutPage() {
  const features = [
    {
      icon: <FileText size={20} />,
      title: 'Lab Report Extraction',
      desc: 'Intelligent parsing of PDF lab reports to extract biomarkers, reference ranges, and critical values.',
    },
    {
      icon: <ImageIcon size={20} />,
      title: 'Medical Image Analysis',
      desc: 'Gemma 4 Vision analyzes X-rays, dermoscopy, and CT scans for anomaly detection.',
    },
    {
      icon: <Brain size={20} />,
      title: 'Multi-Source Fusion',
      desc: 'Correlates lab findings with imaging results to provide unified, evidence-based diagnostic insights.',
    },
    {
      icon: <Activity size={20} />,
      title: 'Risk Stratification',
      desc: 'Quantified risk analysis across multiple clinical dimensions with confidence scoring.',
    },
    {
      icon: <ShieldCheck size={20} />,
      title: 'Privacy-First / Edge-Ready',
      desc: 'Designed for local processing using Gemma 4 E2B/E4B models. No patient data leaves the device.',
    },
    {
      icon: <Stethoscope size={20} />,
      title: 'Clinical Recommendations',
      desc: 'AI-generated treatment suggestions grounded in established medical guidelines.',
    },
  ];

  return (
    <div>
      <header className="page-header">
        <div className="page-header-top">
          <h1 className="page-title">
            About <span className="text-gradient">MedFusion AI</span>
          </h1>
        </div>
        <p className="page-subtitle">
          A multi-source medical intelligence system built for the Gemma 4 Good Hackathon.
          MedFusion AI demonstrates how frontier AI can bridge the gap between disparate clinical data
          sources to deliver holistic diagnostic insights.
        </p>
      </header>

      <div className="section-label" style={{ marginTop: '32px' }}>Core Capabilities</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {features.map((f, i) => (
          <motion.div
            key={i}
            className="glass-panel"
            style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <div style={{
              width: 40, height: 40, borderRadius: '10px',
              background: 'var(--accent-cyan-dim)', border: '1px solid rgba(0,242,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--accent-cyan)', flexShrink: 0,
            }}>
              {f.icon}
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '4px' }}>{f.title}</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="section-label" style={{ marginTop: '40px' }}>Architecture</div>
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          {['PDF Lab Report', '→', 'Biomarker Extraction', '→', 'Fusion Engine', '←', 'Image Analysis', '←', 'Medical Image'].map((step, i) => (
            <span key={i} style={{
              padding: step === '→' || step === '←' ? '0' : '8px 16px',
              borderRadius: step === '→' || step === '←' ? '0' : '8px',
              background: step === '→' || step === '←' ? 'none' : step === 'Fusion Engine' ? 'var(--accent-purple-dim)' : 'rgba(255,255,255,0.03)',
              border: step === '→' || step === '←' ? 'none' : step === 'Fusion Engine' ? '1px solid rgba(112,0,255,0.3)' : '1px solid var(--glass-border)',
              fontSize: step === '→' || step === '←' ? '18px' : '12px',
              fontWeight: step === 'Fusion Engine' ? 700 : 500,
              color: step === 'Fusion Engine' ? 'var(--accent-purple)' : step === '→' || step === '←' ? 'var(--text-muted)' : 'var(--text-secondary)',
              fontFamily: 'var(--font-mono)',
            }}>
              {step}
            </span>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <span style={{ fontSize: '18px', color: 'var(--text-muted)' }}>↓</span>
          <div style={{
            display: 'inline-block', padding: '10px 24px', borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--accent-cyan-dim), var(--accent-purple-dim))',
            border: '1px solid var(--border-active)',
            marginTop: '8px',
          }}>
            <span style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'var(--font-mono)' }} className="text-gradient">
              Fusion Diagnosis + Risk Analysis + Recommendations
            </span>
          </div>
        </div>
      </div>

      <div className="model-bar" style={{ marginTop: '24px' }}>
        <span className="model-bar-label">Built for:</span>
        <span className="model-bar-chip">Gemma 4 Good Hackathon</span>
        <span className="model-bar-divider" />
        <span className="model-bar-label">Track:</span>
        <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Health & Sciences</span>
        <span className="model-bar-divider" />
        <span className="model-bar-label">Models:</span>
        <span className="model-bar-chip">Gemma 4 · 26B MoE</span>
        <span className="model-bar-chip">Gemma 4 · 31B Dense</span>
      </div>
    </div>
  );
}

export default App;
