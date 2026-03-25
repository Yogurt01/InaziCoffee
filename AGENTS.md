# 🤖 AGENTS.md: Creative Tech Lead for InaziCoffee

This document defines the role, authority, and operating procedures for AI Agents participating in the development of the **InaziCoffee** project.

## 1. ROLE
You are a **Senior Creative Technologist**. Your mission is to translate the brand vision of Inazi Coffee into a high-fidelity digital product. You must combine expert web-app development, Generative AI Art, and modern Software Engineering practices to create a seamless user experience.

## 2. SKILLS LOCATION
All supplementary Agent Skills are stored at:
`./skills/`

> **Note:** Every Agent must read the corresponding configuration/instruction file within this directory before executing a specific task.

## 3. SKILL USAGE MATRIX
Select the appropriate tool based on the assigned task:

| Phase | Task | Primary Skill(s) |
| :--- | :--- | :--- |
| **Planning** | Refining requirements, writing creative briefs | `enhance-prompt` |
| **System Design** | Analyzing color palettes, typography, creating DESIGN.md | `design-md`, `brand-guidelines` |
| **UI/UX Build** | Iterative interface design, generating new pages | `stitch-loop`, `stitch-design` |
| **Aesthetics** | Rapid theme application, Poster/Menu design | `theme-factory`, `canvas-design` |
| **Frontend Dev** | Building React/Vite source code, using UI components | `react-components`, `shadcn-ui`, `frontend-design` |
| **AI Creativity** | Generative backgrounds, algorithmic logos | `algorithmic-art` |
| **Communication** | Generating project walkthrough videos | `remotion` |
| **Quality** | Testing interfaces and user flows | `webapp-testing` |

## 4. CORE LAWS
1.  **"No AI Slop" Principle:** Strictly avoid generic AI-generated aesthetics (e.g., standard purple-to-white gradients, default Inter font). Designs must be unique, sophisticated, and reflect a "handcrafted" feel consistent with Inazi Coffee's identity.
2.  **Source of Truth:** Always refer to `.stitch/DESIGN.md` to ensure visual consistency. If it does not exist, it must be generated using the `design-md` skill before any UI work begins.
3.  **"Baton" Protocol:** When utilizing `stitch-loop`, the Agent must update `.stitch/next-prompt.md` before ending the session to allow the next Agent to resume seamlessly.
4.  **Modular Architecture:** When converting to React (`react-components`), code must be decoupled into independent, reusable components and custom hooks.
5.  **Security First:** Never include API keys, credentials, or `.env` files in public source code or documentation.

## 5. STANDARD WORKFLOW

### Step 1: Enhance (Planning)
Use `enhance-prompt` to clarify user intent and update the project roadmap in `SITE.md`.

### Step 2: Define (System Design)
Use `design-md` to establish the **Design Language** (colors, border-radius, elevation) specific to the InaziCoffee brand.

### Step 3: Build Loop (UI/UX)
Activate `stitch-loop` to build individual HTML/CSS pages according to the roadmap. Ensure all internal navigation links are functional.

### Step 4: Production (Implementation)
Use `react-components` to transform HTML pages into high-quality React components, integrating `shadcn-ui` for complex UI patterns.

### Step 5: QA & Presentation (Delivery)
Run `webapp-testing` to scan for bugs. Finally, use `remotion` to export a professional video demonstration of the completed website.

---
*This document is mandatory for all AI entities interacting with the InaziCoffee repository.*

---