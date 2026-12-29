<div align="center">

<img src="docs/assets/banner.svg" width="100%" alt="MediMitra: your medical history, finally made simple" />

<br/><br/>

<img src="docs/assets/logo.gif" width="130" alt="Rotating 3D MediMitra logo" />

### 🩺 Messy medical papers in. Clear, safety-checked health report out.

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-4_Hydrogen-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)

![Tests](https://img.shields.io/badge/tests-62_passing-brightgreen?style=flat-square)
![Line coverage](https://img.shields.io/badge/line_coverage-83.83%25-green?style=flat-square)
![Languages](https://img.shields.io/badge/languages-English_%7C_हिन्दी-orange?style=flat-square)
![Hackathon](https://img.shields.io/badge/hackathon-promptwars--x--udtech--india-ff69b4?style=flat-square)

**[✨ Demo](#-demo)** · **[🎯 Problem](#-the-problem)** · **[⚙️ Working](#️-how-it-works)** · **[🏗️ Architecture](#️-architecture)** · **[🔀 Flowcharts](#-flowcharts)** · **[🧰 Tech Stack](#-tech-stack)** · **[🚀 Run it](#-quick-start)**

</div>

<img src="docs/assets/divider.svg" width="100%" alt="" />

## ✨ Demo

<div align="center">
<img src="docs/assets/demo.gif" width="90%" alt="MediMitra walkthrough: typing notes, analyzing, health report and emergency card" />

<sub>Recorded from the real UI. The patient and AI response are fictional sample data.</sub>

<br/><br/>

<img src="docs/assets/showcase.png" width="100%" alt="3D view of the Upload, Health Report and Emergency screens" />
</div>

## 🧊 3D Interface

| Where     | What happens                                                                                          |
| --------- | ----------------------------------------------------------------------------------------------------- |
| Hero      | A live Three.js prescription gets scanned and the findings lift off the page. It follows your pointer |
| Analyzing | A 3D sheet turns under a scanning beam with step-by-step status                                       |
| Report    | Tilting risk counters and alert slabs, colour-coded by severity                                       |
| Emergency | A holographic ID-style card with a pulsing **Call 112** button                                        |

The 3D code loads separately from the first screen, stays still for users who prefer reduced motion, is skipped when WebGL is unavailable, and is left out of printouts. The hero prescription is an illustration with fictional data.

## 🎯 The Problem

Families, especially elderly patients and caregivers, struggle with:

| 😵 Pain                                        | 💥 Why it matters           |
| ---------------------------------------------- | --------------------------- |
| Illegible prescriptions, scattered lab reports | Nobody has the full picture |
| Same drug under two brand names                | Accidental double dose      |
| Unnoticed drug interactions and abnormal labs  | Delayed action              |
| Blood group and allergies buried in folders    | Lost time in an emergency   |

## 💡 The Solution

<table>
<tr>
<td width="50%" valign="top">

### 📤 Multimodal intake

Up to 5 files (JPG, PNG, WebP, PDF), pasted notes, or voice in English and Hindi.

</td>
<td width="50%" valign="top">

### 🚨 Danger checks

Interactions, duplicates, allergy conflicts and abnormal labs, sorted High → Medium → Low, each with a next action.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📊 Structured report

Medicines, lab results, health timeline, confidence notes and **Read Aloud**.

</td>
<td width="50%" valign="top">

### 🆘 Emergency and doctor handoff

Large-text card with a **Call 112** button and a printable 1-page doctor summary.

</td>
</tr>
</table>

<img src="docs/assets/divider.svg" width="100%" alt="" />

## ⚙️ How It Works

<img src="docs/assets/pipeline.svg" width="100%" alt="Upload, compress, read, check, verify, act" />

1. **Upload** records or dictate notes.
2. **Compress** images in the browser (max 1600px, JPEG quality 0.8).
3. **Read**: the server sends files and notes to Gemini in a single request, including handwriting and Hindi/Hinglish.
4. **Check**: the system prompt asks for interactions, duplicate brand/generic drugs (e.g. Glycomet = Metformin) and lab values outside range.
5. **Verify**: the JSON is validated with Zod, sorted and sanitized before anything is shown.
6. **Act**: review the report, show the emergency card, print the summary.

> Zod checks the **shape** of the AI response, not its medical correctness. A doctor must confirm the content.

## 🏗️ Architecture

<img src="docs/assets/architecture.svg" width="100%" alt="Three layers: React browser app, Express server, Gemini API" />

## 🔀 Flowcharts

### User journey

```mermaid
flowchart TD
    A([👤 Open MediMitra]) --> B[Choose English or Hindi]
    B --> C{Input type}
    C -->|📷 Photo / 📄 PDF| D[Validate type and size]
    C -->|⌨️ Text / 🎙️ Voice| E[Notes box]
    D --> F[Compress images]
    E --> G[[Analyze My Records]]
    F --> G
    G --> H{Valid report?}
    H -->|No| I[⚠️ Friendly error, try again]
    I --> C
    H -->|Yes| J[📊 Health Report]
    J --> K[🔊 Read Aloud]
    J --> L[🆘 Emergency Card]
    L --> M[📞 Call 112]
    L --> N[🖨️ Print Doctor Summary]
    classDef go fill:#0f766e,stroke:#5eead4,color:#fff
    classDef warn fill:#b91c1c,stroke:#fca5a5,color:#fff
    class G,J,L go
    class I,M warn
```

### Request lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant B as Browser
    participant S as Express API
    participant G as Gemini

    U->>B: Upload files / notes
    B->>B: Validate, compress, check input
    alt Same input already analyzed
        B-->>U: Cached report (no API call)
    else New input
        B->>B: 10 s rate-limit check
        B->>S: POST /api/analyze
        S->>S: Zod request check + sanitize
        S->>G: Files + notes + responseSchema
        G-->>S: Structured JSON
        S->>S: Parse, validate, sort, sanitize
        S-->>B: MedicalReport
        B->>B: Validate again and cache in memory
        B-->>U: Report + Emergency Card
    end
```

### Error handling

```mermaid
flowchart LR
    R[POST /api/analyze] --> V{Request valid?}
    V -->|No| E400[400]
    V -->|Yes| K{API key set?}
    K -->|No| E503[503]
    K -->|Yes| AI{Gemini output usable?}
    AI -->|No| E502[502 with safe message]
    AI -->|Yes| OK[200 report]
```

<img src="docs/assets/divider.svg" width="100%" alt="" />

## 🧰 Tech Stack

<img src="docs/assets/tech-stack.svg" width="100%" alt="React, TypeScript, Tailwind, Vite, Three.js, Motion, Lucide, Node, Express, Gemini, Zod, Web Speech, Vitest, ESLint and Prettier" />

## 🔌 API

`POST /api/analyze`

```jsonc
// Request
{
  "files": [{ "name": "rx.jpg", "mimeType": "image/jpeg", "data": "<base64>" }],
  "notes": "Takes Metformin 500mg BD. Allergic to Penicillin.",
  "language": "en" // or "hi"
}

// Response (200)
{
  "patient": { "name": "…", "age": "…", "bloodGroup": "…" },
  "conditions": [], "medicines": [], "allergies": [],
  "tests": [], "timeline": [], "alerts": [],
  "doctorSummary": "…", "confidenceNotes": []
}
```

## 🚀 Quick Start

**Requirements:** Node.js 22.18 or newer and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
cp .env.example .env      # then set GEMINI_API_KEY
npm run dev               # http://localhost:3000
```

**Production**

```bash
npm run build
NODE_ENV=production npm start
# PowerShell: $env:NODE_ENV="production"; npm start
```

| Command                 | What it does             |
| ----------------------- | ------------------------ |
| `npm test`              | Run the Vitest suite     |
| `npm run test:coverage` | Coverage report          |
| `npm run check`         | Typecheck + lint + tests |
| `npm run format:check`  | Prettier check           |

## 🔐 Security and Privacy

- 🔑 `GEMINI_API_KEY` stays on the server.
- 🧪 File type, extension, count and size are checked in the browser; MIME type, count and size again on the server.
- 🧼 HTML tags, control characters and unsafe URIs are stripped. No `dangerouslySetInnerHTML`.
- 🧠 No database, `localStorage` or `sessionStorage`. **Clear all data** wipes state and cache.
- ☁️ Uploaded records **are sent to Google's Gemini API** for analysis. Do not upload anything you are not allowed to share.
- ⏱️ The 10-second rate limit is client-side only. Add server-side limiting before a public deployment.

## ♿ Accessibility

- Keyboard-friendly WAI-ARIA tabs, skip link and visible focus rings
- Large text and 44px+ touch targets
- Severity shown with icon **and** label, never colour alone
- Live regions for status, dynamic `lang` attribute, reduced-motion support, Read Aloud

## 🧪 Testing

**62 tests across 14 files**, all passing, with **83.83% line coverage** (the WebGL drawing file is excluded because jsdom cannot run it). Covered: components, axe accessibility audits, API route, Gemini handler (mocked), schema, sanitization, voice and file validation.

## 📁 Project Structure

<details>
<summary><b>Click to expand</b></summary>

```text
├── server.ts              # Express + Vite middleware
├── server/
│   ├── geminiHandler.ts   # Prompt, Gemini call, parsing
│   ├── validation.ts      # Request schema
│   └── routes/analyze.ts  # POST /api/analyze
├── src/
│   ├── components/        # Accessible UI pieces
│   │   └── three/         # 3D hero scene
│   ├── hooks/             # useAnalysis, useSpeech
│   ├── i18n/              # English and Hindi
│   ├── pages/             # Upload, Report, Emergency
│   ├── schemas/           # Zod + Gemini response schema
│   ├── services/          # API client and cache
│   ├── types/
│   └── utils/             # Validation, sanitize, compression
├── tests/
└── docs/assets/           # README graphics
```

</details>

## 🗺️ Roadmap Ideas

- [ ] Public live demo
- [ ] Server-side rate limiting
- [ ] More Indian languages
- [ ] Encrypted, opt-in report history
- [ ] Shareable QR emergency card

<img src="docs/assets/divider.svg" width="100%" alt="" />

## ⚠️ Disclaimer

> **MediMitra helps you understand records. It is not a replacement for a doctor.**
> Always verify prescriptions, doses, lab interpretations and treatment decisions with a qualified healthcare professional.

<div align="center">

**Made with 💚 for families who deserve to understand their own health records.**

⭐ _If this helped, star the repo!_

</div>
