# MediMitra

### Made for Hackathon promptwars-x-udtech-india

**Your medical history, finally made simple.**

MediMitra turns unstructured, confusing medical records—handwritten prescriptions, lab report photos, PDFs, typed notes, and voice recordings—into structured, verified, plain-language health insights, safety checks, and an emergency-ready summary for families and doctors.

**Live Demo:** _Coming soon._

## Demo

![MediMitra demo](docs/MediMitra-demo.gif)

---

## Problem Statement

Families—especially elderly patients and caregivers—often struggle with:

- Illegible handwritten prescriptions and scattered lab reports across photos and PDFs.
- Hidden safety risks such as duplicate medicines, drug interactions, abnormal lab values, and missing allergy records.
- High-stress hospital or clinic visits where critical information (blood group, allergies, active medications) is buried in folders.

## How MediMitra Solves It

1. **Simple 3-Tab Experience**: Designed with large headings (`48px–64px` hero, `28px–36px` sections), `18px+` body text, high-contrast WCAG AA colors, and one primary action per screen.
2. **Multimodal Intake**: Upload up to 5 images (`JPG`, `PNG`, `WebP`) or `PDF` documents, paste notes, or dictate via voice in **English** or **Hindi**.
3. **Automated Safety & Danger Checks**: Sorts alerts by severity (`High Risk`, `Medium Caution`, `Low Note`) with icon + text indicators, plain-language explanations, and exact next actions.
4. **Emergency & Doctor Handoff**: Generates a large-text Emergency Card with a direct **Call 112** button and a print-ready 1-page Doctor Summary.

---

## Screenshots

- **Upload Tab**: Hero callout, English/Hindi language toggle, drag-and-drop file zone with thumbnails, medical notes textarea, voice dictation button, and _Analyze My Records_ action.
- **Health Report Tab**: Handwriting confidence notes, severity-sorted Danger Check cards, Current Medicines table, Lab & Test Results table, chronological Health Timeline, and _Read Aloud_ audio playback.
- **Emergency & Doctor Tab**: High-contrast Emergency Card (blood group, allergies, critical conditions, current medicines, _Call 112_ link) and printable 1-page Doctor Summary with medical disclaimer.

---

## Architecture Diagram

```text
+-----------------------------------------------------------------------+
|  Browser (React 19 + TypeScript + Tailwind CSS)                       |
|                                                                       |
|  [UploadPage] ---> imageCompress (<=1600px, 0.8 JPEG) + validateFile  |
|       |                                                               |
|       v                                                               |
|  [useAnalysis] ---> 10s rate limit + SHA-256 input-hash cache         |
|       |                                                               |
|       v                                                               |
|  [geminiService.ts] ---> POST /api/analyze                            |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|  Express Server (server.ts + server/geminiHandler.ts)                 |
|                                                                       |
|  1. Validates payload size, MIME types, and notes length              |
|  2. Reads GEMINI_API_KEY from process.env (server-only)               |
|  3. Calls @google/genai (gemini-4-hydrogen) with:                     |
|     - Multimodal inlineData parts + sanitized notes                   |
|     - System instruction (strict accuracy, no hallucination)          |
|     - Structured responseMimeType: "application/json" + responseSchema|
|  4. Validates output with Zod (medicalReportSchema) & sanitizes text  |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|  Validated MedicalReport JSON -> ReportPage & EmergencyPage           |
|  (Session-only React state; zero localStorage persistence)            |
+-----------------------------------------------------------------------+
```

---

## Folder Structure

```text
├── server.ts                         # Express app setup, Vite middleware, and listen
├── server/
│   ├── geminiHandler.ts              # Server-side Gemini client and analyzer
│   ├── validation.ts                 # Analysis request validation
│   └── routes/
│       └── analyze.ts                # POST /api/analyze route
├── src/
│   ├── App.tsx                        # Root shell and lazy-loaded tabs
│   ├── components/                    # Focused accessible UI components
│   │   ├── AlertsSection.tsx
│   │   ├── ConfidenceNotes.tsx
│   │   ├── LabTestsTable.tsx
│   │   ├── ReportEmptyState.tsx
│   │   ├── ReportHeading.tsx
│   │   ├── UploadIntro.tsx
│   │   └── UploadedFileItem.tsx
│   ├── hooks/                         # Analysis lifecycle and speech hooks
│   ├── i18n/                          # English and Hindi translations
│   ├── pages/                         # Upload, report, and emergency pages
│   ├── schemas/                       # Zod medical report schema
│   ├── services/                      # Client API gateway and cache
│   ├── types/                         # Domain types
│   └── utils/                         # Constants, validation, sanitizing, media
└── tests/
    ├── accessibility.test.tsx         # Page-level axe audits
    ├── components.test.tsx            # Component interactions
    ├── extractedComponents.test.tsx   # Extracted component rendering and axe
    ├── geminiHandler.test.ts          # Prompt parts and response validation
    ├── geminiService.test.ts          # Client service and cache behavior
    ├── sanitize.test.ts               # Sanitization and safe errors
    ├── schema.test.ts                 # Zod and Gemini response schema
    ├── server.test.ts                 # Analysis route validation and errors
    ├── speechRecognition.test.ts      # Final speech transcript handling
    ├── useAnalysis.test.tsx           # Hook lifecycle, rate limit, and cache
    ├── useSpeech.test.tsx             # Speech synthesis lifecycle
    ├── uploadZone.test.tsx             # Picker, drag-and-drop, and disabled states
    ├── voiceInput.test.tsx            # Mocked microphone and voice error states
    └── validation.test.ts             # File and analysis input validation
```

## Code Quality

- `npm run typecheck` — TypeScript checks with no emitted files.
- `npm run lint` — ESLint checks across the project.
- `npm run format:check` — verifies Prettier formatting.
- `npm run check` — runs typecheck, lint, and the complete test suite.

---

## How Gemini Is Used

- **Model**: `gemini-4-hydrogen` via the official `@google/genai` SDK on the Express server.
- **Multimodal Input**: Sends uploaded images/PDFs (`inlineData`) together with patient notes in a single `ai.models.generateContent` request.
- **Structured JSON Output**: Enforces `responseMimeType: "application/json"` and `responseSchema` (`geminiMedicalResponseSchema`) matching `patient`, `conditions`, `medicines`, `allergies`, `tests`, `timeline`, `alerts`, `doctorSummary`, and `confidenceNotes`. Free text is never scraped.
- **Clinical Accuracy Guardrails**: System instructions prohibit fabricating missing data and require explicit `confidenceNotes` whenever handwriting is unclear.

---

## Security Measures

- **Server-Only API Key**: `GEMINI_API_KEY` is read exclusively from `process.env.GEMINI_API_KEY` on the server—never exposed to browser bundles. `.env` is ignored in `.gitignore`, with `.env.example` documenting variables.
- **Strict File Validation**: Enforces both MIME type and matching file extension (`JPG`, `PNG`, `WebP`, `PDF`), max 5 files, and max 5 MB per file on both client and server.
- **Sanitization & Safe Rendering**: Strips HTML tags, control characters, and `javascript:`/`data:text/html` URIs; never uses `dangerouslySetInnerHTML`.
- **Zod Verification**: Every Gemini JSON response is parsed through `medicalReportSchema` before rendering.
- **Client-Side Rate Limiting**: Limits new analyses to at most 1 request every 10 seconds.
- **Zero Persistence**: No medical records are saved to `localStorage`, `sessionStorage`, or external databases. A **Clear all data** button wipes all state and cache immediately.
- **Safe Error Handling**: Stack traces and internal error details are never surfaced to users.

---

## Accessibility Measures

- Semantic HTML landmarks (`header`, `nav`, `main`, `section`, `footer`) and strict heading hierarchy (`h1` → `h2` → `h3`).
- WAI-ARIA Tabs pattern (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, ArrowLeft/ArrowRight/Home/End keyboard navigation).
- Skip-to-content link, high-visibility `:focus-visible` outlines, and `44px–56px` touch targets.
- Color is never used alone—severity levels and lab statuses pair distinct icons with explicit text labels (`High Risk`, `Medium Caution`, `Low Note`, `Needs Attention`).
- `aria-live="polite"` for loading/voice feedback, `role="alert"` for errors, descriptive `alt` text on image previews, dynamic `<html lang>` switching (`en` / `hi`), `prefers-reduced-motion` support, and **Read Aloud** speech synthesis.

---

## Efficiency Measures

- Client-side canvas compression scales images to max `1600px` at `0.8` JPEG quality prior to upload.
- Single Gemini API call per analysis, backed by a deterministic input-hash cache so identical uploads/notes are returned instantaneously without duplicate API calls.
- Lazy-loaded tab pages (`React.lazy` + `Suspense`), `React.memo` on heavy components, and debounced note updates.

---

## Testing

The test files cover page accessibility, component interactions, extracted component accessibility, Gemini request/response behavior, the analysis API and hooks, schema validation, sanitization, speech transcript handling, microphone states, and file validation. The suite contains **62 tests** with **85.44% line coverage**.

Run the Vitest suite:

```bash
npm test
```

Run tests with v8 coverage and generate the HTML report:

```bash
npm run test:coverage
```

---

## How to Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set environment variables (copy `.env.example` to `.env` and set `GEMINI_API_KEY`):
   ```bash
   cp .env.example .env
   ```
3. Start the development server (port 3000):
   ```bash
   npm run dev
   ```
4. Build for production and start:
   ```bash
   npm run build
   npm start
   ```

---

## Disclaimer

> **MediMitra helps you understand records. It is not a replacement for a doctor.**
> Always verify prescriptions, dosages, lab interpretations, and treatment decisions with a qualified healthcare professional.
