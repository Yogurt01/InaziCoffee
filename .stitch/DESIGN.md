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
Tokens live in `site/css/theme.css`.

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--paper` | `#F5F7DC` (Beige) | Page background |
| `--leaf` | `#EAF4D3` (Light Green) | Category rail, staff pages |
| `--accent` | `#E07A5F` (Burnt Orange) | Primary buttons, events |
| `--ink` | `#000000` (Black) | Borders, text, shadows |
| `--yolk` `--matcha` `--sky` `--rose` `--peach` | see file | Flat drink colours: hero, cards, selected states |

The drink sets the field colour. The hero, the card and the customiser all take `--field` from the item's `bg`.

---

## 3. Typography
- **Display**: `Dela Gothic One`. Sentence case, line-height about 1, slightly tight. Headings, prices, order numbers. Supports Vietnamese.
- **Body**: `Space Grotesk` 500, 700 for labels. Never under 14px.

### Illustration
No photos. `site/js/art.js` draws every item from a recipe in `menu-data.js` (vessel, liquid layers, toppings). Black 5px outline, light from the left, one flat shadow plane. Rounded shapes are fine inside drawings, never on UI boxes.

### Motion
Snappy overshoot (`--snap`) for things you touch, smooth (`--out`) for things that pour or slide. All of it is off under `prefers-reduced-motion`.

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