# Inazi Coffee - Design System (Neo-Brutalism)

> **Status**: Active  
> **Aesthetic Direction**: Bold, Raw, Energetic, and Minimalist.  
> **Target Audience**: Gen Z, Coffee Lovers, Tech-savvy youth.

---

## 1. Visual Direction (Core Philosophy)
We avoid "AI slop" (generic, safe, soft designs). We embrace **Neo-brutalism**:
- **High Contrast**: Pure black against vibrant or soft pastel backgrounds.
- **Physicality**: Everything has a hard-edged, thick border (3px).
- **Depth**: We use offset shadows (5px) with **0 blur** to create a "sticker" or "pop-out" effect.
- **Asymmetry**: Unconventional layouts and grid-breaking elements are encouraged.

---

## 2. Color Palette
Using `theme-factory` logic, these are our primary CSS variables:

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-main` | `#F5F7DC` (Beige) | Primary background |
| `--bg-alt` | `#EAF4D3` (Light Green) | Sections, cards, or hero background |
| `--accent` | `#E07A5F` (Burnt Orange) | Primary CTA buttons, tags, "Best Seller" labels |
| `--border` | `#000000` (Black) | All borders and text |
| `--shadow` | `#000000` (Black) | Offset shadows |

---

## 3. Typography
We prioritize distinctive, characterful font choices as per `frontend-design` guidelines:

- **Headings (H1, H2, H3)**: `Space Grotesk`, sans-serif. 
  - *Style*: Bold (700+), uppercase for primary headlines. 
  - *Letter-spacing*: Slightly tight (-0.02em).
- **Body Text**: `Inter`, sans-serif. 
  - *Style*: Regular (400) or Medium (500).
  - *Line-height*: 1.6 for readability.

---

## 4. Structural Elements & Spacing
- **Borders**: Always `3px solid var(--border)`. No exceptions.
- **Border Radius**: `0px` (Sharp corners) or very minimal `4px` for a "blocky" feel.
- **Shadows**: `box-shadow: 5px 5px 0px 0px var(--shadow);`
- **Gaps**: Use generous negative space or controlled density. Avoid "comfortable" padding; use "intentional" padding (e.g., 2rem for containers).

---

## 5. Component Guidelines
- **Buttons (CTA)**:
  - Background: `var(--accent)`.
  - Border: `var(--border)`.
  - Interaction: On hover, the button should `translate(-2px, -2px)` while the shadow increases to `7px 7px 0px`.
- **Product Cards**:
  - Background: White or `var(--bg-alt)`.
  - Image: Square ratio, 3px border.
  - Quick add button: Floating in the bottom right corner.
- **QR Modal**:
  - Stark contrast, thick border, centered QR code with no rounded corners.

---

## 6. Design System Notes for Stitch Generation (IMPORTANT)
*This section is for the `stitch-loop` baton.*

When generating new pages or refining CSS:
1. **NEVER** use gradients.
2. **NEVER** use soft shadows (blur-radius > 0).
3. **NEVER** use system fonts (Arial, Roboto).
4. **ALWAYS** ensure all interactive elements have a clear `:hover` and `:active` state using the "bounce" or "offset" effect.
5. **Layout**: If a section feels too "standard," offset it by 5-10 degrees or use a diagonal background clip.