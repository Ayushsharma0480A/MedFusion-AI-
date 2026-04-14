// ================================================================
// MedFusion AI — Fusion Engine
// Synthetic Clinical Personas & Diagnostic Logic
// ================================================================

export interface Biomarker {
  name: string;
  value: string;
  unit: string;
  reference: string;
  status: 'high' | 'normal' | 'low';
}

export interface PatientInfo {
  id: string;
  age: number;
  sex: string;
  date: string;
}

export interface LabReport {
  patient: PatientInfo;
  biomarkers: Biomarker[];
  summary: string;
}

export interface ImageAnalysis {
  modality: string; // "Chest X-Ray" | "Dermoscopy" | etc.
  findings: string[];
  regions: string[];
  confidence: number;
}

export interface RiskFactor {
  name: string;
  score: number; // 0-100
  category: 'critical' | 'elevated' | 'moderate' | 'normal';
}

export interface FusionResult {
  diagnosisTitle: string;
  riskLevel: 'high' | 'medium' | 'low';
  confidence: number;
  fusionNarrative: string;
  labEvidence: string[];
  imageEvidence: string[];
  correlations: string[];
  riskFactors: RiskFactor[];
  recommendations: string[];
  modelUsed: string;
  processingTime: string;
}

// ---- Synthetic Clinical Personas ----

const RESPIRATORY_LAB: LabReport = {
  patient: {
    id: 'MF-2026-0471',
    age: 58,
    sex: 'Male',
    date: '2026-04-12',
  },
  biomarkers: [
    { name: 'WBC Count', value: '18.2', unit: '×10³/µL', reference: '4.5–11.0', status: 'high' },
    { name: 'Neutrophils', value: '82', unit: '%', reference: '40–70', status: 'high' },
    { name: 'CRP (C-Reactive Protein)', value: '145', unit: 'mg/L', reference: '<10', status: 'high' },
    { name: 'Procalcitonin', value: '2.8', unit: 'ng/mL', reference: '<0.1', status: 'high' },
    { name: 'D-Dimer', value: '1.4', unit: 'µg/mL', reference: '<0.5', status: 'high' },
    { name: 'Hemoglobin', value: '13.1', unit: 'g/dL', reference: '13.5–17.5', status: 'low' },
    { name: 'Platelet Count', value: '210', unit: '×10³/µL', reference: '150–400', status: 'normal' },
    { name: 'Creatinine', value: '1.1', unit: 'mg/dL', reference: '0.7–1.3', status: 'normal' },
    { name: 'SpO2', value: '91', unit: '%', reference: '95–100', status: 'low' },
    { name: 'LDH', value: '380', unit: 'U/L', reference: '140–280', status: 'high' },
  ],
  summary: 'Significant leukocytosis with neutrophilic predominance. Markedly elevated inflammatory markers (CRP, Procalcitonin). Elevated D-Dimer and LDH suggest tissue damage. Mildly reduced SpO2.',
};

const RESPIRATORY_IMAGE: ImageAnalysis = {
  modality: 'Chest X-Ray (PA View)',
  findings: [
    'Bilateral ground-glass opacities predominantly in lower lobes',
    'Right lower lobe consolidation with air bronchograms',
    'Mild bilateral pleural effusions',
    'No pneumothorax identified',
    'Cardiac silhouette within normal limits',
  ],
  regions: ['Right Lower Lobe', 'Left Lower Lobe', 'Bilateral Costophrenic Angles'],
  confidence: 0.92,
};

const RESPIRATORY_RESULT: FusionResult = {
  diagnosisTitle: 'Community-Acquired Pneumonia with Bilateral Involvement',
  riskLevel: 'high',
  confidence: 94,
  fusionNarrative:
    'Multi-source analysis reveals a strong correlation between laboratory and imaging findings consistent with **severe community-acquired pneumonia (CAP)** with possible early sepsis indicators.\n\n' +
    'The chest X-ray demonstrates bilateral ground-glass opacities and right lower lobe consolidation with air bronchograms — classic radiographic signs of bacterial pneumonia. These imaging findings are powerfully corroborated by the laboratory data: a markedly elevated WBC count (18.2 ×10³/µL) with neutrophilic shift (82%), indicating an acute bacterial infection.\n\n' +
    'The extremely elevated CRP (145 mg/L, >14× normal) and Procalcitonin (2.8 ng/mL, >28× normal) provide biochemical confirmation of a significant systemic inflammatory response, likely bacterial in origin. The elevated D-Dimer (1.4 µg/mL) and LDH (380 U/L) suggest secondary tissue damage and micro-vascular stress.\n\n' +
    'The reduced SpO2 (91%) correlates directly with the bilateral lung involvement seen on imaging, indicating compromised gas exchange. Together, these multi-source signals indicate a **CURB-65 score ≥ 3**, suggesting hospital admission is strongly recommended.',
  labEvidence: [
    'WBC 18.2 ×10³/µL (↑65% above reference) — acute bacterial infection',
    'CRP 145 mg/L (↑14.5× normal) — severe systemic inflammation',
    'Procalcitonin 2.8 ng/mL (↑28× normal) — bacterial etiology confirmed',
    'D-Dimer 1.4 µg/mL (↑2.8×) — micro-vascular coagulation activation',
    'SpO2 91% (↓ below critical threshold) — hypoxemia',
  ],
  imageEvidence: [
    'Bilateral ground-glass opacities in lower lobes — diffuse alveolar damage',
    'Right lower lobe consolidation with air bronchograms — lobar pneumonia',
    'Mild bilateral pleural effusions — parapneumonic efusion',
  ],
  correlations: [
    'High WBC + Neutrophilia ↔ Consolidation pattern = Bacterial pneumonia (confidence: 96%)',
    'Elevated CRP + Procalcitonin ↔ Bilateral opacities = Severe systemic infection (confidence: 94%)',
    'Low SpO2 ↔ Bilateral ground-glass + Effusions = Compromised ventilation (confidence: 91%)',
    'Elevated D-Dimer + LDH ↔ Extensive lung involvement = Tissue hypoxia & damage (confidence: 88%)',
  ],
  riskFactors: [
    { name: 'Infection Severity', score: 92, category: 'critical' },
    { name: 'Respiratory Compromise', score: 85, category: 'critical' },
    { name: 'Sepsis Risk', score: 72, category: 'elevated' },
    { name: 'Thrombotic Risk', score: 58, category: 'moderate' },
    { name: 'Renal Function', score: 18, category: 'normal' },
    { name: 'Cardiac Risk', score: 15, category: 'normal' },
  ],
  recommendations: [
    '**Immediate hospitalization** recommended. CURB-65 score suggests ICU evaluation for severe CAP.',
    '**Empiric antibiotic therapy**: Initiate broad-spectrum coverage (e.g., β-lactam + macrolide or respiratory fluoroquinolone) per ATS/IDSA guidelines.',
    '**Oxygen supplementation**: Target SpO2 ≥ 94%. Consider high-flow nasal cannula if standard therapy insufficient.',
    '**Serial monitoring**: Repeat CRP and Procalcitonin at 48-72 hours to assess treatment response.',
    '**Blood cultures**: Obtain before antibiotic administration to guide de-escalation.',
    '**CT Chest**: Consider if clinical deterioration occurs, to evaluate for complications (abscess, empyema).',
  ],
  modelUsed: 'Gemma 4 · 26B MoE',
  processingTime: '2.4s',
};

// ---- Dermatological Persona ----

const DERMATOLOGY_LAB: LabReport = {
  patient: {
    id: 'MF-2026-0892',
    age: 44,
    sex: 'Female',
    date: '2026-04-10',
  },
  biomarkers: [
    { name: 'LDH (Lactate Dehydrogenase)', value: '310', unit: 'U/L', reference: '140–280', status: 'high' },
    { name: 'S100B Protein', value: '0.18', unit: 'µg/L', reference: '<0.10', status: 'high' },
    { name: 'Melanoma Inhibitory Activity', value: '12.5', unit: 'ng/mL', reference: '<6.5', status: 'high' },
    { name: 'CRP', value: '8.2', unit: 'mg/L', reference: '<10', status: 'normal' },
    { name: 'WBC Count', value: '7.8', unit: '×10³/µL', reference: '4.5–11.0', status: 'normal' },
    { name: 'Hemoglobin', value: '12.9', unit: 'g/dL', reference: '12.0–16.0', status: 'normal' },
    { name: 'ALT', value: '42', unit: 'U/L', reference: '7–56', status: 'normal' },
    { name: 'Vitamin D', value: '18', unit: 'ng/mL', reference: '30–100', status: 'low' },
  ],
  summary: 'Elevated melanoma markers (S100B, MIA). LDH mildly elevated — possible tissue turnover. Low Vitamin D. General hematology within normal limits.',
};

const DERMATOLOGY_IMAGE: ImageAnalysis = {
  modality: 'Dermoscopy (Polarized)',
  findings: [
    'Asymmetric pigmented lesion, 8mm diameter',
    'Irregular borders with pseudopods at 2 o\'clock and 7 o\'clock positions',
    'Multicomponent pattern: atypical pigment network, blue-white veil, regression structures',
    'Irregular dots and globules at periphery',
    'ABCDE criteria: A+ B+ C+ D+ E+ (all positive)',
  ],
  regions: ['Left Scapular Region'],
  confidence: 0.89,
};

const DERMATOLOGY_RESULT: FusionResult = {
  diagnosisTitle: 'Suspicious Melanocytic Lesion — Melanoma Cannot Be Excluded',
  riskLevel: 'high',
  confidence: 91,
  fusionNarrative:
    'Multi-source fusion analysis reveals a concerning concordance between dermoscopic and serological findings that strongly warrants urgent dermatopathological evaluation.\n\n' +
    'The dermoscopic examination reveals a lesion exhibiting **all ABCDE criteria**: asymmetry, irregular borders with pseudopods, color variegation (including a blue-white veil suggesting deep dermal involvement), diameter >6mm, and evolving morphology. The presence of regression structures (scarring pattern) within the lesion is particularly concerning as it suggests the immune system has already attempted to respond to atypical cellular activity.\n\n' +
    'These imaging findings are critically corroborated by the laboratory data: **S100B protein is elevated at 0.18 µg/L** (1.8× normal), a well-established serum marker for melanoma progression. The **Melanoma Inhibitory Activity (MIA) protein at 12.5 ng/mL** (1.9× normal) provides an independent biochemical signal of melanocytic proliferation. The mildly elevated **LDH (310 U/L)** may indicate increased cellular turnover.\n\n' +
    'The combination of a morphologically suspicious lesion with elevated melanoma-specific serum markers creates a **high-priority clinical scenario** requiring immediate excisional biopsy.',
  labEvidence: [
    'S100B Protein 0.18 µg/L (↑1.8× normal) — melanoma progression marker',
    'MIA 12.5 ng/mL (↑1.9× normal) — melanocytic proliferation indicator',
    'LDH 310 U/L (↑mildly) — possible increased cellular turnover',
    'Vitamin D 18 ng/mL (↓ deficient) — known risk factor for melanoma',
  ],
  imageEvidence: [
    'Asymmetric pigmented lesion 8mm — exceeds diameter threshold',
    'Blue-white veil — suggests dermal melanocytic invasion',
    'Pseudopods at periphery — radial growth phase indicator',
    'Regression structures — immune recognition of atypical cells',
  ],
  correlations: [
    'Elevated S100B + MIA ↔ ABCDE-positive lesion = Melanoma risk concordance (confidence: 93%)',
    'Blue-white veil (dermal invasion) ↔ Elevated LDH = Deep tissue involvement (confidence: 87%)',
    'Regression structures ↔ Normal WBC/CRP = Localized immune response (confidence: 82%)',
    'Low Vitamin D ↔ Melanoma risk = Established epidemiological correlation (confidence: 78%)',
  ],
  riskFactors: [
    { name: 'Melanoma Probability', score: 88, category: 'critical' },
    { name: 'Metastatic Risk', score: 45, category: 'moderate' },
    { name: 'Lesion Progression', score: 76, category: 'elevated' },
    { name: 'Immune Response', score: 35, category: 'moderate' },
    { name: 'Hepatic Function', score: 12, category: 'normal' },
    { name: 'Hematologic Status', score: 8, category: 'normal' },
  ],
  recommendations: [
    '**Urgent excisional biopsy** with 2mm clinical margins. Histopathological examination is mandatory.',
    '**Sentinel lymph node biopsy**: Should be performed if Breslow thickness >0.8mm on histology.',
    '**Staging workup**: If melanoma confirmed, order PET-CT and brain MRI for staging.',
    '**Vitamin D supplementation**: Correct deficiency (target 40-60 ng/mL). Evidence supports role in melanoma prognosis.',
    '**Dermatologic surveillance**: Full-body dermoscopic exam to rule out other suspicious lesions.',
    '**Genetic counseling**: Consider BRAF mutation testing on biopsy specimen to guide potential immunotherapy.',
  ],
  modelUsed: 'Gemma 4 · 31B Dense',
  processingTime: '3.1s',
};

// ---- Cardiac Persona ----

const CARDIAC_LAB: LabReport = {
  patient: {
    id: 'MF-2026-1205',
    age: 67,
    sex: 'Male',
    date: '2026-04-14',
  },
  biomarkers: [
    { name: 'Troponin I (hs)', value: '0.08', unit: 'ng/mL', reference: '<0.04', status: 'high' },
    { name: 'BNP (B-type Natriuretic)', value: '450', unit: 'pg/mL', reference: '<100', status: 'high' },
    { name: 'CK-MB', value: '8.2', unit: 'ng/mL', reference: '<5.0', status: 'high' },
    { name: 'Total Cholesterol', value: '265', unit: 'mg/dL', reference: '<200', status: 'high' },
    { name: 'LDL Cholesterol', value: '175', unit: 'mg/dL', reference: '<100', status: 'high' },
    { name: 'HbA1c', value: '7.2', unit: '%', reference: '<5.7', status: 'high' },
    { name: 'Creatinine', value: '1.5', unit: 'mg/dL', reference: '0.7–1.3', status: 'high' },
    { name: 'Potassium', value: '5.3', unit: 'mEq/L', reference: '3.5–5.0', status: 'high' },
    { name: 'Hemoglobin', value: '11.8', unit: 'g/dL', reference: '13.5–17.5', status: 'low' },
    { name: 'eGFR', value: '52', unit: 'mL/min', reference: '>60', status: 'low' },
  ],
  summary: 'Elevated cardiac markers (Troponin I, BNP, CK-MB). Dyslipidemia with high LDL. Poorly controlled diabetes (HbA1c 7.2%). Mild renal impairment (eGFR 52). Mild hyperkalemia.',
};

const CARDIAC_IMAGE: ImageAnalysis = {
  modality: 'Chest X-Ray (PA View)',
  findings: [
    'Cardiomegaly — cardiothoracic ratio approximately 0.58',
    'Upper lobe pulmonary venous distension (cephalization)',
    'Kerley B lines at bilateral lung bases',
    'Small bilateral pleural effusions',
    'No focal consolidation',
  ],
  regions: ['Cardiac Silhouette', 'Bilateral Lung Bases', 'Hilar Regions'],
  confidence: 0.90,
};

const CARDIAC_RESULT: FusionResult = {
  diagnosisTitle: 'Acute Decompensated Heart Failure with Cardiorenal Syndrome',
  riskLevel: 'high',
  confidence: 93,
  fusionNarrative:
    'Multi-source fusion analysis demonstrates strong concordance between cardiac biomarkers and radiographic findings consistent with **acute decompensated heart failure (ADHF)** complicated by **cardiorenal syndrome**.\n\n' +
    'The chest X-ray reveals **cardiomegaly** (CTR ~0.58), **pulmonary venous cephalization**, and **Kerley B lines** — the classic radiographic triad of congestive heart failure indicating elevated left atrial pressure and interstitial pulmonary edema. Bilateral pleural effusions further support fluid overload.\n\n' +
    'These imaging findings are powerfully corroborated by laboratory data: **BNP at 450 pg/mL** (4.5× normal) biochemically confirms ventricular volume overload. The elevated **high-sensitivity Troponin I (0.08 ng/mL)** and **CK-MB (8.2 ng/mL)** suggest ongoing myocardial stress or demand ischemia secondary to the heart failure exacerbation.\n\n' +
    'Critically, the **reduced eGFR (52 mL/min)** with **elevated creatinine (1.5 mg/dL)** and **hyperkalemia (K+ 5.3)** indicate early **Type 1 cardiorenal syndrome**, where cardiac dysfunction is causing renal hypoperfusion. The underlying comorbidities — uncontrolled **diabetes (HbA1c 7.2%)** and **dyslipidemia (LDL 175)** — represent the chronic substrate driving this acute decompensation.',
  labEvidence: [
    'BNP 450 pg/mL (↑4.5× normal) — ventricular volume overload confirmed',
    'Troponin I 0.08 ng/mL (↑2× threshold) — myocardial stress/demand ischemia',
    'eGFR 52 mL/min (↓Stage 3a CKD) — renal hypoperfusion from cardiac failure',
    'HbA1c 7.2% (↑ uncontrolled diabetes) — chronic cardiovascular substrate',
    'LDL 175 mg/dL (↑1.75× target) — aggressive lipid management needed',
  ],
  imageEvidence: [
    'Cardiomegaly (CTR 0.58) — ventricular dilation/hypertrophy',
    'Pulmonary venous cephalization — elevated LA pressure',
    'Kerley B lines — interstitial pulmonary edema',
    'Bilateral pleural effusions — systemic fluid overload',
  ],
  correlations: [
    'Elevated BNP ↔ Cardiomegaly + Cephalization = Heart failure confirmation (confidence: 96%)',
    'Troponin + CK-MB elevation ↔ Cardiac enlargement = Demand ischemia (confidence: 89%)',
    'Reduced eGFR + Hyperkalemia ↔ Cardiac failure = Cardiorenal syndrome (confidence: 91%)',
    'High HbA1c + LDL ↔ Cardiac remodeling = Diabetic cardiomyopathy substrate (confidence: 85%)',
  ],
  riskFactors: [
    { name: 'Heart Failure Severity', score: 90, category: 'critical' },
    { name: 'Renal Compromise', score: 68, category: 'elevated' },
    { name: 'Ischemic Risk', score: 72, category: 'elevated' },
    { name: 'Metabolic Syndrome', score: 80, category: 'critical' },
    { name: 'Electrolyte Imbalance', score: 55, category: 'moderate' },
    { name: 'Infection Risk', score: 12, category: 'normal' },
  ],
  recommendations: [
    '**Immediate IV diuretic therapy** (furosemide) with strict I/O monitoring. Target negative fluid balance.',
    '**Cardiology consultation**: Echocardiogram to assess EF, valvular function, and wall motion abnormalities.',
    '**Renal-protective strategy**: Monitor creatinine q12h. Avoid nephrotoxic agents. Consider ultrafiltration if diuretic-resistant.',
    '**Potassium management**: Hold ACE-inhibitors/ARBs until K+ <5.0. Consider sodium polystyrene if K+ rises.',
    '**Diabetes optimization**: Endocrinology referral. Consider SGLT2 inhibitor (dual cardiac-renal benefit).',
    '**Lipid management**: High-intensity statin therapy. Target LDL <70 mg/dL given cardiac risk.',
  ],
  modelUsed: 'Gemma 4 · 26B MoE',
  processingTime: '2.8s',
};

// ---- Scenario Registry ----

export interface ClinicalScenario {
  id: string;
  name: string;
  description: string;
  category: string;
  lab: LabReport;
  image: ImageAnalysis;
  result: FusionResult;
}

export const SCENARIOS: ClinicalScenario[] = [
  {
    id: 'respiratory',
    name: 'Respiratory Distress',
    description: 'Lung X-ray + Complete Blood Panel',
    category: 'Pulmonology',
    lab: RESPIRATORY_LAB,
    image: RESPIRATORY_IMAGE,
    result: RESPIRATORY_RESULT,
  },
  {
    id: 'dermatology',
    name: 'Suspicious Skin Lesion',
    description: 'Dermoscopy + Melanoma Markers',
    category: 'Dermatology',
    lab: DERMATOLOGY_LAB,
    image: DERMATOLOGY_IMAGE,
    result: DERMATOLOGY_RESULT,
  },
  {
    id: 'cardiac',
    name: 'Cardiac Decompensation',
    description: 'Chest X-ray + Cardiac Panel',
    category: 'Cardiology',
    lab: CARDIAC_LAB,
    image: CARDIAC_IMAGE,
    result: CARDIAC_RESULT,
  },
];

// ---- Processing Simulation ----

export const PROCESSING_STEPS = [
  { id: 'extract', label: 'Extracting biomarkers from lab report…', duration: 1200 },
  { id: 'analyze', label: 'Analyzing medical image with Gemma 4 Vision…', duration: 1800 },
  { id: 'correlate', label: 'Correlating multi-source evidence…', duration: 1400 },
  { id: 'risk', label: 'Computing risk stratification…', duration: 800 },
  { id: 'generate', label: 'Generating fusion diagnosis report…', duration: 1000 },
];

export function simulateProcessing(
  onStep: (stepIndex: number) => void,
  onComplete: () => void
): () => void {
  let currentStep = 0;
  let cancelled = false;

  const runStep = () => {
    if (cancelled || currentStep >= PROCESSING_STEPS.length) {
      if (!cancelled) onComplete();
      return;
    }
    onStep(currentStep);
    setTimeout(() => {
      currentStep++;
      runStep();
    }, PROCESSING_STEPS[currentStep].duration);
  };

  runStep();

  return () => {
    cancelled = true;
  };
}
