// ================================================================
// MedFusion AI — API Client
// Connects frontend to FastAPI backend for real Gemma 4 analysis.
// Falls back to demo mode when backend is unavailable.
// ================================================================

const API_BASE = 'http://localhost:8000';

export interface BackendStatus {
  available: boolean;
  model: string;
  apiKeyConfigured: boolean;
}

export async function checkBackend(): Promise<BackendStatus> {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      const data = await res.json();
      return { available: true, model: data.model || 'Gemma 4', apiKeyConfigured: true };
    }
    return { available: false, model: '', apiKeyConfigured: false };
  } catch {
    return { available: false, model: '', apiKeyConfigured: false };
  }
}

export interface FusionApiResponse {
  lab_data: Record<string, unknown>;
  image_data: Record<string, unknown>;
  fusion_result: {
    diagnosisTitle: string;
    riskLevel: 'high' | 'medium' | 'low';
    confidence: number;
    fusionNarrative: string;
    labEvidence: string[];
    imageEvidence: string[];
    correlations: string[];
    riskFactors: Array<{
      name: string;
      score: number;
      category: 'critical' | 'elevated' | 'moderate' | 'normal';
    }>;
    recommendations: string[];
    modelUsed: string;
    processingTime: string;
  };
}

export async function runFusionAnalysis(
  pdfFile: File,
  imageFile: File,
  onProgress?: (step: string) => void
): Promise<FusionApiResponse> {
  onProgress?.('Uploading files to MedFusion backend…');

  const formData = new FormData();
  formData.append('pdf_file', pdfFile);
  formData.append('image_file', imageFile);

  onProgress?.('Running Gemma 4 fusion analysis…');

  const res = await fetch(`${API_BASE}/api/fusion-analysis`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `Backend error: ${res.status}`);
  }

  return await res.json();
}

export async function extractPdf(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/api/extract-pdf`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`PDF extraction failed: ${res.status}`);
  }

  return await res.json();
}

export async function analyzeImage(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/api/analyze-image`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Image analysis failed: ${res.status}`);
  }

  return await res.json();
}
