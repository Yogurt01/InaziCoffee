---
page: index
---
A high-end landing page for Inazi Coffee featuring a 'Coffee Splash' reveal animation.

**DESIGN SYSTEM (REQUIRED):**
# Inazi Coffee - Design System (Neo-Brutalism)
- **High Contrast**: Pure black against vibrant or soft pastel backgrounds.
- **Physicality**: Everything has a hard-edged, thick border (3px).
- **Depth**: We use offset shadows (5px) with **0 blur** to create a "sticker" or "pop-out" effect.
- **Asymmetry**: Unconventional layouts and grid-breaking elements are encouraged.
| `--bg-main` | `#F5F7DC` (Beige) | Primary background |
| `--bg-alt` | `#EAF4D3` (Light Green) | Sections, cards, or hero background |
| `--accent` | `#E07A5F` (Burnt Orange) | Primary CTA buttons, tags, "Best Seller" labels |
| `--border` | `#000000` (Black) | All borders and text |
| `--shadow` | `#000000` (Black) | Offset shadows |
- **Headings (H1, H2, H3)**: `Space Grotesk`, sans-serif. Bold (700+), uppercase for primary headlines. Letter-spacing: Slightly tight (-0.02em).
- **Body Text**: `Inter`, sans-serif. Regular (400) or Medium (500). Line-height: 1.6 for readability.
- **Borders**: Always `3px solid var(--border)`. No exceptions.
- **Border Radius**: `0px` (Sharp corners) or very minimal `4px`.
- **Shadows**: `box-shadow: 5px 5px 0px 0px var(--shadow);`
NEVER use gradients. NEVER use soft shadows (blur-radius > 0). NEVER use system fonts. 

**Page Structure:**
1. A full-screen fixed overlay covering the screen for the initial "Coffee Splash" animation. Include an SVG of a coffee bean and a coffee cup, and vector liquid splash elements.
2. Below the overlay is the actual homepage:
3. Header with navigation (Menu, Space, Events, Contact) and a "Staff" login button (with a lock icon) and "Order Now" button.
4. Hero Section: "Brew. Chill. Repeat." split layout.
5. Best Sellers Grid (3 cards).
6. The Space section.
7. Event list.
8. Footer.
Use Tailwind CSS and inline GSAP `<script>` tags to animate the overlay: bean falls, hits the cup, splash expands, then overlay fades out to reveal the homepage.

---

**Baton Pass:**
The UI is visually ready, but the bridge between Auth and Profiles needs debugging. Start by checking RLS policies.