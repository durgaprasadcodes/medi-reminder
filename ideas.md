# PillPoint Design Directions

## Three Initial Approaches

### Theme Name: Morning Paper Care
**Very Brief Intro:** An editorial healthcare dashboard that feels as calm and legible as a trusted daily planner. Soft sunlit neutrals and strong, reassuring blue-green signals reduce cognitive load.
**Probability:** 0.06

### Theme Name: Companion Garden
**Very Brief Intro:** A light, nature-forward interface with botanical motifs and a gentle sense of daily ritual. It frames medicine routines as patient self-care rather than a clinical chore.
**Probability:** 0.03

### Theme Name: Clear Signal
**Very Brief Intro:** A high-contrast, structured control panel based on public-signage clarity, prioritising fast comprehension over decorative detail. The experience uses a small number of unmistakable status colours and generous touch zones.
**Probability:** 0.08

## Chosen Direction: Morning Paper Care

### Design Movement
An **editorial healthcare dashboard** informed by well-designed daily newspapers, mid-century public health wayfinding, and contemporary accessible product design. It should feel composed, personal, and safely unhurried.

### Core Principles
1. **Answer immediately:** The current or next medicine is the visual anchor, readable in one glance.
2. **Generous clarity:** Large type, obvious affordances, generous line-height, and tactile control sizing carry more weight than ornament.
3. **Warm competence:** Calm cream, ink, and teal communicate care without clinical coldness.
4. **Purposeful movement:** GSAP scroll reveals only introduce sections and never compete with important status information; reduced-motion preferences disable decorative motion.

### Color Philosophy
The foundation is warm paper (`#F8F5EE`) rather than sterile white, conveying familiarity and calm. A rich midnight ink (`#17302D`) anchors reading and establishes reliable contrast. PillPoint teal (`#006F69`) is the ownable action and reassurance colour, while rust (`#B64B2D`) is reserved for urgent or missed states. Sunlit yellow offers a physical, friendly cue for the next action without becoming a warning signal.

### Layout Paradigm
An **asymmetric daily desk**: a fixed left rail functions like a bound planner spine on desktop, while content moves in wide editorial columns. The main medication prompt is deliberately larger and offset from summary information. On small screens, the rail becomes a simple top masthead and the content stacks into clear, full-width story blocks.

### Signature Elements
- A rounded **time lozenge** that appears beside live and scheduled times.
- A repeated **dotted medication trail** to connect today’s schedule events.
- Small **paper-tab labels** that make sections read like a familiar day planner.

### Interaction Philosophy
Every interaction is direct, named, and confirmed. Controls pair an icon with clear language, retain obvious focus states, and respond with a concise status message. Medicine actions can be triggered directly from the focus card, schedule, or reminder dialog; no action requires hidden menus.

### Animation
GSAP ScrollTrigger animates substantial page regions once, with 10–14px vertical travel, 0.6–0.75s duration, and a deliberate stagger for grouped cards. The current-medication prompt does not enter from off-screen to preserve initial clarity. Section dividers, schedule cards, and history statistics may subtly reveal on scroll. `prefers-reduced-motion` avoids nonessential transforms and opacity fades. Button feedback is immediate through short CSS transform transitions.

### Typography System
**Fraunces** provides warm, high-character display moments for the welcome and larger section headings. **Atkinson Hyperlegible** is the interface and body face, selected for generous letterforms and an accessibility-first character shape. Navigation and button labels use Atkinson Hyperlegible at firm weights; no low-contrast condensed labels or all-caps paragraphs.

### Brand Essence
**PillPoint is a calm, clear daily medicine companion for people who deserve to feel confident in their routine.**

Personality: **reassuring, legible, steady**.

### Brand Voice
Headlines are direct and supportive; calls to action describe the exact action and avoid urgency unless status requires it. Microcopy acknowledges progress without being patronising.

Examples:
- “Your next medicine is ready when you are.”
- “Mark as taken — we’ll update today’s record.”

### Wordmark & Logo
A friendly, simple symbol: two offset rounded capsule halves forming a discreet **P** with a small central dot, suggesting a medicine point in time. The symbol stands independently of the wordmark and is used in the header and favicon.

### Signature Brand Color
**PillPoint Teal — `#006F69`**.
