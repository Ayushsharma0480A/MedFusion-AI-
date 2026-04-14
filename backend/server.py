"""
MedFusion AI — Backend Server
FastAPI backend with Gemma 4 integration via Google GenAI,
real PDF parsing via pdfplumber, and image analysis.
"""

import os
import io
import json
import base64
import traceback
from typing import Optional

import pdfplumber
from PIL import Image
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# ---- Google GenAI (Gemma 4) ----
try:
    from google import genai
    from google.genai import types
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False

# ---- App Setup ----
app = FastAPI(
    title="MedFusion AI Backend",
    description="Multi-source medical intelligence backend powered by Gemma 4",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- Configuration ----
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
MODEL_NAME = "gemma-4-27b-it"  # Gemma 4 model via Google AI Studio

if GENAI_AVAILABLE and GEMINI_API_KEY:
    client = genai.Client(api_key=GEMINI_API_KEY)
else:
    client = None


# ================================================================
# PDF Extraction
# ================================================================

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract all text from a PDF using pdfplumber."""
    text_parts = []
    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for i, page in enumerate(pdf.pages):
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(f"--- Page {i + 1} ---\n{page_text}")

                # Also try to extract tables
                tables = page.extract_tables()
                for table in tables:
                    if table:
                        table_str = "\n".join(
                            [" | ".join([cell or "" for cell in row]) for row in table if row]
                        )
                        text_parts.append(f"\n[TABLE]\n{table_str}\n[/TABLE]")
    except Exception as e:
        text_parts.append(f"[PDF extraction error: {str(e)}]")

    return "\n\n".join(text_parts) if text_parts else "[No text could be extracted from PDF]"


def extract_biomarkers_prompt(pdf_text: str) -> str:
    """Build a prompt to extract structured biomarker data from PDF text."""
    return f"""You are a clinical laboratory data extraction system. Analyze the following lab report text and extract ALL biomarkers/test results into a structured JSON format.

For each biomarker, provide:
- "name": The test name
- "value": The numeric or text value
- "unit": The unit of measurement
- "reference": The reference/normal range
- "status": "high", "low", or "normal" based on comparison to reference range

Also extract patient information if available:
- "patient_id", "age", "sex", "date"

Return ONLY valid JSON in this exact format:
{{
  "patient": {{
    "id": "string or null",
    "age": number or null,
    "sex": "string or null",
    "date": "string or null"
  }},
  "biomarkers": [
    {{
      "name": "Test Name",
      "value": "123",
      "unit": "mg/dL",
      "reference": "70-100",
      "status": "high"
    }}
  ],
  "summary": "Brief clinical summary of the lab findings"
}}

LAB REPORT TEXT:
{pdf_text}
"""


# ================================================================
# Image Analysis
# ================================================================

def encode_image_to_base64(image_bytes: bytes) -> str:
    """Convert image bytes to base64 string."""
    return base64.b64encode(image_bytes).decode("utf-8")


def build_image_analysis_prompt() -> str:
    """Build the prompt for medical image analysis."""
    return """You are a medical image analysis system. Analyze this medical image (which may be an X-ray, CT scan, MRI, dermoscopy image, or other medical imaging modality).

Provide your analysis in the following JSON format ONLY:
{
  "modality": "Detected imaging modality (e.g., 'Chest X-Ray (PA View)', 'Dermoscopy', 'CT Scan')",
  "findings": [
    "Finding 1",
    "Finding 2"
  ],
  "regions": ["Affected region 1", "Affected region 2"],
  "confidence": 0.85
}

Be thorough but precise. List all observable findings. If you cannot determine the modality, make your best assessment.

IMPORTANT: This is for research/educational purposes only. Return ONLY valid JSON."""


# ================================================================
# Fusion Diagnosis
# ================================================================

def build_fusion_prompt(lab_data: dict, image_data: dict) -> str:
    """Build the multi-source fusion prompt combining lab + image data."""
    return f"""You are MedFusion AI, an advanced multi-source medical intelligence system powered by Gemma 4. Your task is to perform FUSION ANALYSIS — combining laboratory data and medical imaging findings to produce a comprehensive diagnostic assessment.

## LAB REPORT DATA
Patient: {json.dumps(lab_data.get('patient', {}), indent=2)}
Biomarkers: {json.dumps(lab_data.get('biomarkers', []), indent=2)}
Lab Summary: {lab_data.get('summary', 'N/A')}

## MEDICAL IMAGE ANALYSIS
Modality: {image_data.get('modality', 'Unknown')}
Findings: {json.dumps(image_data.get('findings', []), indent=2)}
Affected Regions: {json.dumps(image_data.get('regions', []), indent=2)}
Image Confidence: {image_data.get('confidence', 'N/A')}

## YOUR TASK
Perform a FUSION ANALYSIS by correlating the lab findings with the imaging findings. Identify patterns where biochemical data supports or contradicts visual findings.

Return your analysis as VALID JSON in this exact format:
{{
  "diagnosisTitle": "Primary diagnosis based on correlated multi-source evidence",
  "riskLevel": "high" or "medium" or "low",
  "confidence": 85,
  "fusionNarrative": "Detailed multi-paragraph narrative explaining how lab and image findings correlate. Use **bold** for emphasis on key values. Separate paragraphs with \\n\\n.",
  "labEvidence": [
    "Key lab finding 1 with clinical significance",
    "Key lab finding 2 with clinical significance"
  ],
  "imageEvidence": [
    "Key image finding 1 with clinical significance",
    "Key image finding 2 with clinical significance"
  ],
  "correlations": [
    "Lab Finding X ↔ Image Finding Y = Clinical correlation (confidence: XX%)"
  ],
  "riskFactors": [
    {{
      "name": "Risk Factor Name",
      "score": 75,
      "category": "critical" or "elevated" or "moderate" or "normal"
    }}
  ],
  "recommendations": [
    "**Action item 1**: Detailed recommendation",
    "**Action item 2**: Detailed recommendation"
  ]
}}

Provide at least 4-6 correlations, 5-6 risk factors, and 4-6 recommendations.

CRITICAL: Return ONLY valid JSON. No markdown code blocks. No extra text.
IMPORTANT DISCLAIMER: This is for research/educational demonstration only. Not for actual clinical use."""


# ================================================================
# API Endpoints
# ================================================================

@app.get("/")
async def root():
    return {
        "name": "MedFusion AI Backend",
        "version": "1.0.0",
        "model": MODEL_NAME,
        "genai_available": GENAI_AVAILABLE,
        "api_key_configured": bool(GEMINI_API_KEY),
    }


@app.get("/health")
async def health():
    return {"status": "ok", "model": MODEL_NAME}


@app.post("/api/extract-pdf")
async def extract_pdf(file: UploadFile = File(...)):
    """Extract text and biomarkers from a PDF lab report."""
    if not file.filename.lower().endswith((".pdf", ".txt")):
        raise HTTPException(400, "File must be PDF or TXT")

    content = await file.read()

    if file.filename.lower().endswith(".txt"):
        pdf_text = content.decode("utf-8", errors="replace")
    else:
        pdf_text = extract_text_from_pdf(content)

    # If we have GenAI, use it to structure the data
    if client:
        try:
            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=extract_biomarkers_prompt(pdf_text),
                config=types.GenerateContentConfig(
                    temperature=0.2,
                    max_output_tokens=4096,
                ),
            )
            raw_text = response.text.strip()
            # Strip markdown code block if present
            if raw_text.startswith("```"):
                raw_text = raw_text.split("\n", 1)[1]
                if raw_text.endswith("```"):
                    raw_text = raw_text[:-3]
            lab_data = json.loads(raw_text)
        except Exception as e:
            lab_data = {
                "patient": {"id": None, "age": None, "sex": None, "date": None},
                "biomarkers": [],
                "summary": f"AI extraction failed: {str(e)}. Raw text available.",
                "raw_text": pdf_text[:2000],
            }
    else:
        lab_data = {
            "patient": {"id": None, "age": None, "sex": None, "date": None},
            "biomarkers": [],
            "summary": "GenAI not configured. Raw text extracted.",
            "raw_text": pdf_text[:2000],
        }

    return JSONResponse({"lab_data": lab_data, "raw_text_length": len(pdf_text)})


@app.post("/api/analyze-image")
async def analyze_image(file: UploadFile = File(...)):
    """Analyze a medical image using Gemma 4 Vision."""
    content = await file.read()

    if client:
        try:
            # Determine MIME type
            ext = file.filename.lower().rsplit(".", 1)[-1] if file.filename else "png"
            mime_map = {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "webp": "image/webp"}
            mime_type = mime_map.get(ext, "image/png")

            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=[
                    types.Part.from_text(text=build_image_analysis_prompt()),
                    types.Part.from_bytes(data=content, mime_type=mime_type),
                ],
                config=types.GenerateContentConfig(
                    temperature=0.3,
                    max_output_tokens=2048,
                ),
            )
            raw_text = response.text.strip()
            if raw_text.startswith("```"):
                raw_text = raw_text.split("\n", 1)[1]
                if raw_text.endswith("```"):
                    raw_text = raw_text[:-3]
            image_data = json.loads(raw_text)
        except Exception as e:
            image_data = {
                "modality": "Unknown",
                "findings": [f"Image analysis failed: {str(e)}"],
                "regions": [],
                "confidence": 0,
            }
    else:
        image_data = {
            "modality": "Image uploaded (GenAI not configured)",
            "findings": ["GenAI model not available — configure GEMINI_API_KEY"],
            "regions": [],
            "confidence": 0,
        }

    return JSONResponse({"image_data": image_data})


@app.post("/api/fusion-analysis")
async def fusion_analysis(
    pdf_file: UploadFile = File(...),
    image_file: UploadFile = File(...),
):
    """
    Full fusion analysis pipeline:
    1. Extract biomarkers from PDF
    2. Analyze medical image
    3. Correlate and produce fusion diagnosis
    """
    import time
    start_time = time.time()

    # Step 1: Extract PDF
    pdf_content = await pdf_file.read()
    if pdf_file.filename.lower().endswith(".txt"):
        pdf_text = pdf_content.decode("utf-8", errors="replace")
    else:
        pdf_text = extract_text_from_pdf(pdf_content)

    # Step 2: Read image
    image_content = await image_file.read()
    ext = image_file.filename.lower().rsplit(".", 1)[-1] if image_file.filename else "png"
    mime_map = {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "webp": "image/webp"}
    mime_type = mime_map.get(ext, "image/png")

    if not client:
        raise HTTPException(503, "GenAI not configured. Set GEMINI_API_KEY environment variable.")

    try:
        # Step 1: Extract biomarkers with AI
        lab_response = client.models.generate_content(
            model=MODEL_NAME,
            contents=extract_biomarkers_prompt(pdf_text),
            config=types.GenerateContentConfig(temperature=0.2, max_output_tokens=4096),
        )
        lab_raw = lab_response.text.strip()
        if lab_raw.startswith("```"):
            lab_raw = lab_raw.split("\n", 1)[1]
            if lab_raw.endswith("```"):
                lab_raw = lab_raw[:-3]
        lab_data = json.loads(lab_raw)

        # Step 2: Analyze image with AI
        img_response = client.models.generate_content(
            model=MODEL_NAME,
            contents=[
                types.Part.from_text(text=build_image_analysis_prompt()),
                types.Part.from_bytes(data=image_content, mime_type=mime_type),
            ],
            config=types.GenerateContentConfig(temperature=0.3, max_output_tokens=2048),
        )
        img_raw = img_response.text.strip()
        if img_raw.startswith("```"):
            img_raw = img_raw.split("\n", 1)[1]
            if img_raw.endswith("```"):
                img_raw = img_raw[:-3]
        image_data = json.loads(img_raw)

        # Step 3: Fusion analysis
        fusion_response = client.models.generate_content(
            model=MODEL_NAME,
            contents=build_fusion_prompt(lab_data, image_data),
            config=types.GenerateContentConfig(temperature=0.4, max_output_tokens=8192),
        )
        fusion_raw = fusion_response.text.strip()
        if fusion_raw.startswith("```"):
            fusion_raw = fusion_raw.split("\n", 1)[1]
            if fusion_raw.endswith("```"):
                fusion_raw = fusion_raw[:-3]
        fusion_result = json.loads(fusion_raw)

        elapsed = time.time() - start_time
        fusion_result["modelUsed"] = f"Gemma 4 · {MODEL_NAME}"
        fusion_result["processingTime"] = f"{elapsed:.1f}s"

        return JSONResponse({
            "lab_data": lab_data,
            "image_data": image_data,
            "fusion_result": fusion_result,
        })

    except json.JSONDecodeError as e:
        raise HTTPException(500, f"Failed to parse AI response as JSON: {str(e)}")
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(500, f"Fusion analysis failed: {str(e)}")


# ================================================================
# Dev Server
# ================================================================

if __name__ == "__main__":
    import uvicorn
    print("=" * 60)
    print("  MedFusion AI Backend")
    print(f"  Model: {MODEL_NAME}")
    print(f"  GenAI Available: {GENAI_AVAILABLE}")
    print(f"  API Key Configured: {bool(GEMINI_API_KEY)}")
    print("=" * 60)
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
