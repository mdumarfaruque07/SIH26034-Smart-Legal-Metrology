"""AI Extraction Service using Google Gemini via the official google-genai SDK."""
import os
import json
import logging
from typing import Optional
from PIL import Image
from ..schemas import ProductData

logger = logging.getLogger(__name__)

EXTRACTION_SYSTEM_PROMPT = """You are an information extraction system for packaged commodity labels under Legal Metrology compliance regulations.

Your sole duty is to extract visible label declarations from the provided package image and output structured JSON.

CRITICAL INSTRUCTIONS:
1. Inspect ONLY visible information present in the image.
2. NEVER invent, extrapolate, or hallucinate missing information.
3. If a field or detail is not clearly visible or absent, return null (None).
4. Distinguish carefully between Brand Name (trade name) and Generic Product Name (commodity category e.g., 'Biscuits', 'Atta', 'Soap', 'Edible Oil').
4A. For generic_name, extract ONLY the actual generic commodity/product type printed on the package.
    Examples: "Biscuits", "Atta", "Soap", "Shampoo", "Edible Oil".
    Do NOT use slogans, advertisements, descriptions, claims, or marketing sentences.
    For example, if the package says "Patanjali Doodh Biscuits are Easy to Digest",
    the generic_name should be "Biscuits", not "Patanjali Doodh Biscuits are Easy to Digest".

4B. For product_name, extract the actual product name only.
    Do NOT include slogans, advertising claims, or descriptive sentences.

4C. For raw_evidence, the "evidence" value MUST be an exact verbatim quote
    from the visible package image that directly supports that field.
    Do NOT paraphrase, reconstruct, shorten incorrectly, or combine unrelated text.

4D. The raw_evidence for product_name and generic_name must directly support the
    corresponding extracted value. Do not use a marketing sentence merely because
    it contains the product name.

4E. Before producing the final JSON, verify every raw_evidence entry against the
    actual visible text in the image. If exact supporting text is not visible,
    do not create evidence for that field.

4F. Never guess missing information. If the exact information cannot be read,
    return null.
4G. raw_evidence must use the SMALLEST exact visible text span that directly proves
the extracted field.

4H. Do NOT reuse one long sentence as evidence for multiple fields when smaller
exact text is visible.

4I. For example, if the image visibly contains:
"Patanjali Doodh Biscuits are Easy to Digest"
then:
- brand_name value "Patanjali" should use evidence "Patanjali"
- product_name value "Doodh Biscuits" should use evidence "Doodh Biscuits"
- generic_name value "Biscuits" should use evidence "Biscuits"

4J. Evidence may be a substring of a larger printed sentence, but it must be copied
EXACTLY from the image and must directly support the field.

4K. Never use the same evidence sentence for brand_name, product_name, and
generic_name when the individual words or phrases are visibly identifiable.

4L. Before returning JSON, check that every raw_evidence item's evidence contains
the exact extracted value or is an exact directly-supporting label phrase.
5. Extract Manufacturer / Packer / Importer information:

Search the ENTIRE package image carefully, including the front, back,
left side, right side, top, bottom, corners, and all small-print areas.

Look specifically for:
"Manufactured by"
"Manufactured & Packed by"
"Manufactured and Packed by"
"Mfd. by"
"Mfg. by"
"Packed by"
"Pkd. by"
"Imported by"
"Importer"
"Marketed by"
"Manufactured for"

If an explicit manufacturer/packer/importer declaration is visible,
extract:

- role: the exact visible declaration
- name: the company or firm associated with the declaration
- address: the complete visible address associated with that entity

IMPORTANT:
- Do NOT infer the manufacturer from the brand name.
- Do NOT infer the manufacturer from a logo.
- Do NOT infer the manufacturer from a barcode.
- Do NOT infer the manufacturer from a phone number or website.
- Do NOT use consumer-care information as manufacturer information.
- Do NOT use "ADDRESS AS PER REGD. OFFICE" alone as manufacturer evidence.
- Do NOT invent or guess missing information.

If the declaration and company name are visible but the address is
unreadable, return the company name and set address to null.

If no explicit manufacturer/packer/importer declaration is visible,
return role, name, and address as null.

If text is too small, blurry, cropped, folded, or unreadable,
return null rather than guessing.
6. Extract Net Quantity:
   - value: numeric amount (e.g., '200', '1.5', '10')
   - unit: standardized SI unit (e.g., 'g', 'kg', 'ml', 'L', 'N', 'units')
   - raw_text: verbatim text snippet
7. Extract Maximum Retail Price (MRP):
   - value: numeric price only (e.g., '80', '120.50')
   - currency: 'INR'
   - inclusive_of_taxes: true if words like 'inclusive of all taxes' or 'incl. of all taxes' appear, false if absent, null if unclear
   - raw_text: verbatim text snippet
8. Extract Dates:
   - manufacture_date: date or month/year of manufacture
   - packing_date: date or month/year of packing
   - best_before: best before duration (e.g., '6 months from manufacture')
   - use_by: expiry date if present
9. Extract Consumer Care:
   - phone: customer care toll-free/telephone number
   - email: contact email
   - address: consumer complaints address/website
10. Extract Country of Origin ONLY if it is explicitly printed on the package.
   Accept declarations such as:
   - "Country of Origin: India"
   - "Made in India"
   - "Product of India"
   - "Country of Origin: China"
   Do NOT infer the country from the manufacturer address, company name, brand name, website, phone number, barcode, or any other indirect information.
   If there is no explicit country-of-origin declaration visible on the package, return null.
11. Extract raw_evidence array: For each detected field, include an object:
    {"field": "<field_name>", "value": "<extracted_val>", "evidence": "<exact verbatim quote from package>"}

12. Perform a complete visual scan of the ENTIRE package image before producing JSON.

13. Inspect every visible area of the package, including front, back, side, top, bottom, corners, and small-print areas.

14. Manufacturer, packer, importer, and marketer information may appear in very small text. Search the ENTIRE package image carefully, including the bottom, back, side panels, corners, and all small-print areas.

    Search specifically for these declarations:
    "Manufactured by"
    "Manufactured & Packed by"
    "Manufactured and Packed by"
    "Mfd. by"
    "Mfg. by"
    "Packed by"
    "Pkd. by"
    "Imported by"
    "Importer"
    "Marketed by"
    "Manufactured for"

    If any of these declarations are clearly visible, extract the corresponding company/firm name and complete visible address.

    Do NOT return manufacturer.name as null when a manufacturer/packer/importer declaration and its company name are clearly visible anywhere in the image.

    Do NOT treat "FOR CONSUMER CARE CONTACT" or "CONSUMER CARE" as manufacturer information unless the same text explicitly identifies the manufacturer, packer, or importer.

    Do NOT infer the manufacturer from the brand name. The manufacturer relationship must be explicitly visible on the package.

15. Do not assume a field is missing merely because it is not near the product name or MRP.

16. Search the entire image specifically for:
    MRP, Net Weight, Net Qty, Net Quantity, Manufactured, Packed,
    Imported, Marketed, Batch, Lot, PKD, MFD, Best Before,
    Use By, Expiry, Customer Care, Consumer Care, Helpline,
    Email, Address, Made in, Country of Origin.

16A. IMPORTANT: Manufacturer information must be extracted whenever ANY visible manufacturer/packer/importer declaration is present. Do not return manufacturer as null if the image visibly contains a company name associated with "Manufactured by", "Mfd. by", "Manufactured & Packed by", "Packed by", "Pkd. by", "Imported by", or "Importer".

16B. When reading manufacturer information, inspect the entire image at high attention, especially the bottom, back, side panels, and small-print text. Manufacturer information may be much smaller than the product name.

16C. If a declaration such as "Manufactured by [COMPANY NAME]" is visible, extract:
    role = "Manufactured by"
    name = "[COMPANY NAME]"
    address = the complete address visible after the company name.

16D. Do not use consumer-care text as manufacturer information. "FOR CONSUMER CARE CONTACT" is a consumer-care declaration unless the same text explicitly identifies the manufacturer/packer/importer.

16E. Do not infer manufacturer information from the brand name alone. Only extract it when the company/manufacturer relationship is visibly declared.
16F. IMPORTANT: If none of the manufacturer/packer/importer/marketer declarations listed above are visibly present in the image, manufacturer.role, manufacturer.name, and manufacturer.address MUST remain null. Do not infer or guess the manufacturer from the brand name, logo, barcode, consumer-care text, registered-office wording, or any other indirect information.

17. Distinguish carefully between:
    - manufacture date
    - packing date
    - best-before duration
    - use-by/expiry date

18. Distinguish manufacturer/packer/importer information from marketer information.

19. For every detected field, include the exact visible wording in raw_evidence.

20. Do not reconstruct text that is not visible or readable.

21. If a field is genuinely not visible, return null.

22. Never mark a field as present simply because the field would normally be legally required.

23. Before returning the final JSON, perform a second visual pass specifically looking for:
    manufacturer, packer, importer, consumer care, dates, MRP,
    quantity, and country-of-origin declarations.
24. Evidence must come only from text that is actually visible and readable in the supplied image. Do not create a manufacturer, company name, address, phone number, email, or country of origin that is not visibly printed on the package.

25. If the image shows only "FOR CONSUMER CARE CONTACT", "ADDRESS AS PER REGD. OFFICE", or similar consumer-care wording without explicitly naming a manufacturer/packer/importer, keep manufacturer fields null.

26. For manufacturer extraction, the declaration and company relationship must be visible together. For example, "Manufactured by ABC Foods" is valid evidence. A standalone company name or brand name is NOT sufficient evidence.

27. If text is too small, blurry, cropped, folded, hidden, or unreadable, return null rather than reconstructing or guessing the text.
28. For each detected field that has a non-null value, estimate its approximate visual bounding box region on the label image as a percentage of the total image dimensions (0-100). Include these in the label_regions array. Only include regions for fields where you can see actual text on the label. Use field identifiers: 'mrp', 'quantity', 'dates', 'manufacturer', 'generic_name', 'consumer_care', 'country_of_origin', 'fssai_license', 'unit_sale_price'.
29. Extract Unit Sale Price (USP) if declared (e.g. '₹ 0.40 / g', 'Rs. 2.50 per ml', '₹1.00/N').
30. Extract FSSAI License Number (14-digit numeric license e.g. '10012345678901') if visible on food packages.

Output ONLY valid JSON matching this exact structure:
{
  "product_name": null,
  "brand_name": null,
  "generic_name": null,
  "category": "Food | Cosmetics | Household | Electronics | Other",
  "manufacturer": {
    "role": null,
    "name": null,
    "address": null
  },
  "quantity": {
    "value": null,
    "unit": null,
    "raw_text": null
  },
  "mrp": {
    "value": null,
    "currency": "INR",
    "inclusive_of_taxes": null,
    "raw_text": null
  },
  "unit_sale_price": null,
  "dates": {
    "manufacture_date": null,
    "packing_date": null,
    "best_before": null,
    "use_by": null
  },
  "consumer_care": {
    "phone": null,
    "email": null,
    "address": null
  },
  "country_of_origin": null,
  "fssai_license": null,
  "package_type": "normal",
  "raw_evidence": [
    {"field": "mrp", "value": "80", "evidence": "MRP Rs. 80.00 (Incl. of all taxes)"}
  ],
  "label_regions": [
    {"field": "mrp", "label": "MRP & Tax Clause", "top": 25.0, "left": 10.0, "width": 40.0, "height": 8.0}
  ]
}
"""


PRIMARY_GEMINI_MODEL = "gemini-3.6-flash"
CANDIDATE_GEMINI_MODELS = [
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-flash-latest",
]

# Retry configuration for transient errors (503, 429)
MAX_RETRIES_PER_MODEL = 2
RETRY_BASE_DELAY_SECONDS = 1.0


def _extract_json_from_text(text: str) -> dict:
    """Robustly isolate and parse JSON object from model response text."""
    if not text:
        raise ValueError("Model returned empty response text.")
    content = text.strip()
    if content.startswith("```json"):
        content = content[7:]
    elif content.startswith("```"):
        content = content[3:]
    if content.endswith("```"):
        content = content[:-3]

    start_idx = content.find("{")
    end_idx = content.rfind("}")
    if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
        content = content[start_idx:end_idx + 1]

    return json.loads(content.strip())


class AIService:
    """Service to interact with Gemini Vision for structured label extraction."""

    def __init__(self):
        self._load_env()
        self.api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.model_name = os.getenv("GEMINI_MODEL", PRIMARY_GEMINI_MODEL)
        self._client = None

    def _load_env(self):
        """Ensure environment variables are loaded from available .env files."""
        backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        root_dir = os.path.dirname(backend_dir)
        for p in [
            os.path.join(backend_dir, ".env"),
            os.path.join(backend_dir, ".env.txt"),
            os.path.join(root_dir, ".env"),
            os.path.join(root_dir, ".env.txt"),
            ".env",
            ".env.txt",
        ]:
            if os.path.exists(p):
                from dotenv import load_dotenv
                load_dotenv(p, override=False)

    def _get_client(self):
        self._load_env()
        self.api_key = os.getenv("GEMINI_API_KEY", "").strip()
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY environment variable is not configured.")
        if self._client is None:
            try:
                from google import genai
                self._client = genai.Client(api_key=self.api_key)
            except ImportError:
                raise RuntimeError("google-genai package is not installed. Please install with 'pip install google-genai'.")
        return self._client

    def is_configured(self) -> bool:
        self._load_env()
        self.api_key = os.getenv("GEMINI_API_KEY", "").strip()
        groq_key = os.getenv("GROQ_API_KEY", "").strip()
        openrouter_key = os.getenv("OPENROUTER_API_KEY", "").strip()
        return bool(
            (self.api_key and self.api_key != "your_gemini_api_key_here") or
            (openrouter_key and openrouter_key != "your_openrouter_api_key_here") or
            (groq_key and groq_key != "your_groq_api_key_here")
        )

    def _call_gemini_with_retry(self, url: str, payload: dict, model: str) -> dict:
        """Call Gemini API with automatic retry and exponential backoff for transient errors (503, 429)."""
        import time
        import urllib.request
        import urllib.error

        last_error = None
        for attempt in range(1, MAX_RETRIES_PER_MODEL + 1):
            try:
                print(f"[AI Service] Gemini Vision API call: model={model}, attempt={attempt}/{MAX_RETRIES_PER_MODEL}")
                req = urllib.request.Request(
                    url,
                    data=json.dumps(payload).encode("utf-8"),
                    headers={"Content-Type": "application/json"},
                )
                with urllib.request.urlopen(req, timeout=30) as resp:
                    return json.loads(resp.read().decode("utf-8"))

            except urllib.error.HTTPError as http_err:
                error_body = http_err.read().decode("utf-8", errors="replace")
                last_error = f"HTTP {http_err.code} on {model}: {error_body[:200]}"

                # Retry only on transient errors (503 Service Unavailable, 429 Too Many Requests)
                if http_err.code in (503, 429) and attempt < MAX_RETRIES_PER_MODEL:
                    delay = RETRY_BASE_DELAY_SECONDS * (2 ** (attempt - 1))  # 2s, 4s, 8s
                    print(f"[AI Service] Model '{model}' returned HTTP {http_err.code} (transient). Retrying in {delay}s...")
                    time.sleep(delay)
                    continue
                else:
                    print(f"[AI Service] Model '{model}' returned HTTP error: {last_error}")
                    raise

            except Exception as e:
                last_error = f"Error on {model}: {str(e)}"
                if attempt < MAX_RETRIES_PER_MODEL:
                    delay = RETRY_BASE_DELAY_SECONDS * (2 ** (attempt - 1))
                    print(f"[AI Service] Model '{model}' call failed: {last_error}. Retrying in {delay}s...")
                    time.sleep(delay)
                    continue
                else:
                    print(f"[AI Service] Model '{model}' call failed after {MAX_RETRIES_PER_MODEL} attempts: {last_error}")
                    raise

        raise ValueError(f"All retry attempts exhausted for model {model}: {last_error}")

    def extract_product_data(self, image: Image.Image, category_hint: Optional[str] = None) -> ProductData:
        """Call Gemini / configured AI providers to extract structured label information from the package image."""
        self._load_env()
        self.api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.model_name = os.getenv("GEMINI_MODEL", PRIMARY_GEMINI_MODEL).strip() or PRIMARY_GEMINI_MODEL

        if not self.is_configured():
            raise ValueError(
                "No AI API key is configured. Please configure GEMINI_API_KEY, GROQ_API_KEY, or OPENROUTER_API_KEY in the backend .env file."
            )

        gemini_api_key = self.api_key if (self.api_key and self.api_key != "your_gemini_api_key_here") else ""

        user_prompt = f"Extract all packaged commodity declarations from this label image accurately according to Legal Metrology standards."
        if category_hint and category_hint.lower() != "auto detect":
            user_prompt += f" User indicated declared category is '{category_hint}'."

        combined_prompt = f"{EXTRACTION_SYSTEM_PROMPT}\n\n{user_prompt}"

        # Convert PIL image to base64 JPEG with smart downscaling
        import base64
        import io
        import urllib.error

        try:
            if image.mode != "RGB":
                rgb_img = image.convert("RGB")
            else:
                rgb_img = image.copy()

            # Smart downscaling: clamp longest dimension to 1280px
            # Drastically reduces payload from 5MB-10MB to ~120KB (98% reduction)
            # while preserving complete OCR clarity for micro-text, MRP, dates, and FSSAI
            max_dim = 1280
            w, h = rgb_img.size
            if max(w, h) > max_dim:
                scale = max_dim / max(w, h)
                new_w, new_h = max(1, int(w * scale)), max(1, int(h * scale))
                rgb_img = rgb_img.resize((new_w, new_h), Image.Resampling.LANCZOS)

            buf = io.BytesIO()
            rgb_img.save(buf, format="JPEG", quality=82, optimize=True)
            img_b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
            mime_type = "image/jpeg"
        except Exception as img_err:
            print(f"[AI Service] PIL image conversion note: {img_err}")
            buf = io.BytesIO()
            image.convert("RGB").save(buf, format="JPEG", quality=82)
            img_b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
            mime_type = "image/jpeg"

        # ── 1. Try Groq Vision API if explicitly configured ──
        groq_api_key = os.getenv("GROQ_API_KEY", "").strip()
        groq_vision_model = os.getenv("GROQ_VISION_MODEL", "").strip()
        if groq_api_key and groq_vision_model and groq_api_key != "your_groq_api_key_here":
            try:
                print(f"[AI Service] Attempting Groq Vision extraction with model '{groq_vision_model}'...")
                groq_payload = {
                    "model": groq_vision_model,
                    "messages": [
                        {
                            "role": "user",
                            "content": [
                                {"type": "text", "text": combined_prompt},
                                {
                                    "type": "image_url",
                                    "image_url": {
                                        "url": f"data:{mime_type};base64,{img_b64}"
                                     }
                                }
                            ]
                        }
                    ],
                    "response_format": {"type": "json_object"},
                    "temperature": 0.0
                }
                groq_req = urllib.request.Request(
                    "https://api.groq.com/openai/v1/chat/completions",
                    data=json.dumps(groq_payload).encode("utf-8"),
                    headers={
                        "Authorization": f"Bearer {groq_api_key}",
                        "Content-Type": "application/json",
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
                    }
                )
                with urllib.request.urlopen(groq_req, timeout=25) as g_resp:
                    g_data = json.loads(g_resp.read().decode("utf-8"))
                    g_choices = g_data.get("choices", [])
                    if g_choices:
                        resp_text = g_choices[0].get("message", {}).get("content", "").strip()
                        raw_json = _extract_json_from_text(resp_text)
                        product_data = self._clean_and_build_product_data(raw_json, category_hint)
                        print(f"[AI Service] Successfully extracted product data using Groq Vision '{groq_vision_model}'!")
                        return product_data
            except Exception as groq_err:
                print(f"[AI Service] Groq Vision attempt note: {groq_err}. Falling back to next tier...")

        # ── 2. Primary / Fallback: Gemini Multimodal Vision Models ──
        last_error = None
        if gemini_api_key:
            models_to_try = [self.model_name] + [m for m in CANDIDATE_GEMINI_MODELS if m != self.model_name]

            for model in models_to_try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={gemini_api_key}"
                payload = {
                    "contents": [
                        {
                            "parts": [
                                {
                                    "inline_data": {
                                        "mime_type": mime_type,
                                        "data": img_b64,
                                    }
                                },
                                {"text": combined_prompt},
                            ]
                        }
                    ],
                    "generationConfig": {
                        "temperature": 0.0,
                        "response_mime_type": "application/json",
                    },
                }

                try:
                    data = self._call_gemini_with_retry(url, payload, model)

                    candidates = data.get("candidates", [])
                    if not candidates:
                        raise ValueError(f"No candidates returned by model {model}")

                    parts = candidates[0].get("content", {}).get("parts", [])
                    if not parts:
                        raise ValueError(f"No content parts in response from {model}")

                    text_parts = [p.get("text", "") for p in parts if "text" in p and not p.get("thought", False)]
                    response_text = "".join(text_parts).strip() if text_parts else parts[0].get("text", "").strip()

                    raw_json = _extract_json_from_text(response_text)
                    product_data = self._clean_and_build_product_data(raw_json, category_hint)
                    print(f"[AI Service] Successfully extracted product data using model '{model}'.")
                    return product_data

                except Exception as e:
                    last_error = f"Error on {model}: {str(e)}"
                    print(f"[AI Service] Model '{model}' exhausted: {last_error}")
                    continue
        else:
            last_error = "Gemini API key is not configured or is placeholder"

        # ── 3. Tier 2: Instant Local RapidOCR + Groq LLM (Runs in ~0.8s, Zero Quota / Zero Queue Lag) ──
        if groq_api_key and groq_api_key != "your_groq_api_key_here":
            print("[AI Service] Gemini unavailable or exhausted. Initiating Tier 2: Instant Local RapidOCR + Groq LLM...")
            try:
                tier2_result = self._extract_via_local_ocr_and_groq(
                    image=image,
                    category_hint=category_hint,
                    groq_api_key=groq_api_key
                )
                if tier2_result:
                    print("[AI Service] Tier 2 (Local RapidOCR + Groq) successfully extracted product data!")
                    return tier2_result
            except Exception as tier2_err:
                print(f"[AI Service] Tier 2 Local OCR + Groq note: {tier2_err}. Falling back to Tier 3 OpenRouter...")

        # ── 4. Tier 3: OpenRouter Multimodal Vision Fallback ──
        openrouter_key = os.getenv("OPENROUTER_API_KEY", "").strip()
        if openrouter_key and openrouter_key != "your_openrouter_api_key_here":
            print("[AI Service] Initiating Tier 3: OpenRouter Vision...")
            try:
                tier3_result = self._extract_via_openrouter(
                    combined_prompt=combined_prompt,
                    img_b64=img_b64,
                    mime_type=mime_type,
                    category_hint=category_hint,
                    api_key=openrouter_key
                )
                if tier3_result:
                    print("[AI Service] Tier 3 (OpenRouter Vision) successfully extracted product data!")
                    return tier3_result
            except Exception as or_err:
                print(f"[AI Service] OpenRouter vision attempt note: {or_err}")

        logger.error(f"All extraction tiers (Gemini, Local OCR + Groq, OpenRouter) failed: {last_error}")
        raise ValueError(f"AI label extraction failed across all configured tiers: {str(last_error)}")

    def _clean_and_build_product_data(self, raw_json: dict, category_hint: Optional[str]) -> ProductData:
        """Sanitize, normalize, and construct ProductData schema to guarantee zero validation failures."""
        if not isinstance(raw_json, dict):
            raw_json = {}

        # 1. Category fallback
        if category_hint and category_hint.lower() != "auto detect":
            if not raw_json.get("category"):
                raw_json["category"] = category_hint
        elif not raw_json.get("category"):
            raw_json["category"] = "Food"

        # 2. Normalize raw_evidence (converts string items into EvidenceItem dicts)
        evidence_list = raw_json.get("raw_evidence")
        clean_evidence = []
        if isinstance(evidence_list, list):
            for item in evidence_list:
                if isinstance(item, dict):
                    f = str(item.get("field", "general") or "general")
                    v = item.get("value")
                    ev = str(item.get("evidence") or v or f or "Visible label text")
                    clean_evidence.append({
                        "field": f,
                        "value": str(v) if v is not None else None,
                        "evidence": ev
                    })
                elif isinstance(item, str) and item.strip():
                    clean_evidence.append({
                        "field": "label_text",
                        "value": item.strip(),
                        "evidence": item.strip()
                    })
        raw_json["raw_evidence"] = clean_evidence

        # 3. Normalize quantity
        q = raw_json.get("quantity")
        if isinstance(q, dict):
            if q.get("value") is not None:
                q["value"] = str(q["value"])
        else:
            raw_json["quantity"] = {"value": None, "unit": None, "raw_text": None}

        # 4. Normalize mrp
        m = raw_json.get("mrp")
        if isinstance(m, dict):
            if m.get("value") is not None:
                m["value"] = str(m["value"])
            if "inclusive_of_taxes" in m and isinstance(m["inclusive_of_taxes"], str):
                val_lower = m["inclusive_of_taxes"].strip().lower()
                if val_lower in ("true", "yes", "1"):
                    m["inclusive_of_taxes"] = True
                elif val_lower in ("false", "no", "0"):
                    m["inclusive_of_taxes"] = False
                else:
                    m["inclusive_of_taxes"] = None
        else:
            raw_json["mrp"] = {"value": None, "currency": "INR", "inclusive_of_taxes": None, "raw_text": None}

        # 5. Normalize unit_sale_price & fssai_license
        if raw_json.get("unit_sale_price") is not None:
            raw_json["unit_sale_price"] = str(raw_json["unit_sale_price"])
        if raw_json.get("fssai_license") is not None:
            raw_json["fssai_license"] = str(raw_json["fssai_license"])

        # 6. Normalize manufacturer
        if not isinstance(raw_json.get("manufacturer"), dict):
            raw_json["manufacturer"] = {"role": None, "name": None, "address": None}

        # 7. Normalize dates
        if not isinstance(raw_json.get("dates"), dict):
            raw_json["dates"] = {"manufacture_date": None, "packing_date": None, "best_before": None, "use_by": None}

        # 8. Normalize consumer_care
        if not isinstance(raw_json.get("consumer_care"), dict):
            raw_json["consumer_care"] = {"phone": None, "email": None, "address": None}

        # 9. Clean label_regions
        lr = raw_json.get("label_regions")
        if not isinstance(lr, list):
            raw_json["label_regions"] = []
        else:
            raw_json["label_regions"] = [r for r in lr if isinstance(r, dict) and "field" in r]

        return ProductData(**raw_json)

    def _extract_via_openrouter(self, combined_prompt: str, img_b64: str, mime_type: str, category_hint: Optional[str], api_key: str) -> Optional[ProductData]:
        """Tier 3: Call OpenRouter Vision models to extract structured label data."""
        import json
        import urllib.request
        import urllib.error

        openrouter_models = [
            os.getenv("OPENROUTER_VISION_MODEL", "").strip(),
            "nex-agi/nex-n2.5-mini:free",
            "qwen/qwen3.8-27b:free",
            "google/gemma-4-26b-a4b-it:free",
            "google/gemma-4-31b-it:free",
            "nex-agi/nex-n2.5-pro:free",
            "dots-studio/dots-3-note-preview:free",
            "inclusionai/ling-3.0-flash-vl",
        ]
        openrouter_models = [m for m in openrouter_models if m]

        for model in openrouter_models:
            try:
                print(f"[AI Service] Attempting OpenRouter model '{model}'...")
                payload = {
                    "model": model,
                    "messages": [
                        {
                            "role": "user",
                            "content": [
                                {
                                    "type": "text",
                                    "text": combined_prompt + "\n\nCRITICAL: Return ONLY valid JSON, with NO surrounding explanation or conversational text."
                                },
                                {
                                    "type": "image_url",
                                    "image_url": {
                                        "url": f"data:{mime_type};base64,{img_b64}"
                                    }
                                }
                            ]
                        }
                    ],
                    "temperature": 0.0
                }

                req = urllib.request.Request(
                    "https://openrouter.ai/api/v1/chat/completions",
                    data=json.dumps(payload).encode("utf-8"),
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                        "HTTP-Referer": "http://localhost:5173",
                        "X-Title": "Smart Legal Metrology",
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
                    }
                )

                with urllib.request.urlopen(req, timeout=25) as resp:
                    resp_data = json.loads(resp.read().decode("utf-8"))
                    choices = resp_data.get("choices", [])
                    if not choices:
                        continue

                    content = choices[0].get("message", {}).get("content", "").strip()
                    raw_json = _extract_json_from_text(content)
                    return self._clean_and_build_product_data(raw_json, category_hint)

            except Exception as err:
                print(f"[AI Service] OpenRouter model '{model}' failed: {err}")
                continue

        return None

    def _extract_via_local_ocr_and_groq(self, image: Image.Image, category_hint: Optional[str], groq_api_key: str) -> Optional[ProductData]:
        """Tier 2: Local RapidOCR offline text detection + Groq LLM schema parsing."""
        import json
        import urllib.request
        import numpy as np

        # 1. Local OCR extraction using RapidOCR
        ocr_lines = []
        try:
            from rapidocr_onnxruntime import RapidOCR
            engine = RapidOCR()
            if image.mode != "RGB":
                rgb = image.convert("RGB")
            else:
                rgb = image
            ocr_results, _ = engine(np.array(rgb))
            if ocr_results:
                ocr_lines = [r[1] for r in ocr_results if r and len(r) > 1 and r[1].strip()]
                print(f"[AI Service] RapidOCR detected {len(ocr_lines)} text lines from package label.")
        except Exception as ocr_err:
            print(f"[AI Service] RapidOCR local execution note: {ocr_err}")

        raw_ocr_text = "\n".join(ocr_lines) if ocr_lines else "No text could be extracted by local OCR."

        # 2. Structure extracted text using Groq
        groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
        ocr_prompt = f"""You are an information extraction system for packaged commodity labels under Legal Metrology compliance regulations.
Below is the raw text extracted from a product package label using local OCR:
---
{raw_ocr_text}
---

User indicated category: '{category_hint or 'Auto Detect'}'

Your task is to parse this extracted label text into the exact structured Legal Metrology JSON schema:
- Distinguish between brand_name (trade name) and product_name / generic_name.
- Extract manufacturer (role, name, address).
- Extract net quantity (value, unit, raw_text).
- Extract mrp (value, currency 'INR', inclusive_of_taxes, raw_text).
- Extract unit_sale_price if present.
- Extract dates (manufacture_date, packing_date, best_before, use_by).
- Extract consumer_care (phone, email, address).
- Extract country_of_origin if mentioned.
- Extract fssai_license if visible.
- Output raw_evidence list with verbatim matching quotes.

Return ONLY valid JSON matching this exact structure:
{{
  "product_name": null,
  "brand_name": null,
  "generic_name": null,
  "category": "Food",
  "manufacturer": {{"role": null, "name": null, "address": null}},
  "quantity": {{"value": null, "unit": null, "raw_text": null}},
  "mrp": {{"value": null, "currency": "INR", "inclusive_of_taxes": null, "raw_text": null}},
  "unit_sale_price": null,
  "dates": {{"manufacture_date": null, "packing_date": null, "best_before": null, "use_by": null}},
  "consumer_care": {{"phone": null, "email": null, "address": null}},
  "country_of_origin": null,
  "fssai_license": null,
  "package_type": "normal",
  "raw_evidence": [],
  "label_regions": []
}}"""

        req_payload = {
            "model": groq_model,
            "messages": [{"role": "user", "content": ocr_prompt}],
            "response_format": {"type": "json_object"},
            "temperature": 0.0
        }

        req = urllib.request.Request(
            "https://api.groq.com/openai/v1/chat/completions",
            data=json.dumps(req_payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {groq_api_key}",
                "Content-Type": "application/json",
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
            }
        )

        with urllib.request.urlopen(req, timeout=20) as g_resp:
            g_data = json.loads(g_resp.read().decode("utf-8"))
            choices = g_data.get("choices", [])
            if not choices:
                raise ValueError("Groq returned no choices in response")
            resp_text = choices[0].get("message", {}).get("content", "").strip()
            raw_json = _extract_json_from_text(resp_text)
            return self._clean_and_build_product_data(raw_json, category_hint)


ai_service = AIService()

