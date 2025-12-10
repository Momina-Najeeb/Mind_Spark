# MindSpark E-Learning Platform - Design Guidelines

## Design Approach

**Selected Approach**: Hybrid - Modern Dashboard Aesthetic with Educational Focus

Drawing inspiration from **Notion** (clean information architecture), **Linear** (sophisticated dark mode), and **Duolingo** (gamified learning elements), combined with the specified dark, glassy dashboard aesthetic.

**Core Principle**: Create an elegant, modern learning environment that feels like a premium product while maintaining educational clarity and ease of use.

---

## Typography

**Font Stack** (via Google Fonts CDN):
- **Primary**: `Inter` - Clean, modern sans-serif for UI and body text
- **Accent**: `Lexend` - For headings and emphasis (highly readable)

**Hierarchy**:
- Hero/Page Titles: `text-4xl md:text-5xl font-bold` (Lexend)
- Section Headers: `text-2xl md:text-3xl font-semibold` (Lexend)
- Card Titles: `text-xl font-semibold` (Inter)
- Body Text: `text-base font-normal` (Inter)
- Small Text/Labels: `text-sm font-medium` (Inter)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16, 20, 24** for consistent rhythm
- Tight spacing: `p-2`, `gap-2`
- Standard: `p-4`, `p-6`, `gap-4`
- Generous: `p-8`, `p-12`, `gap-8`
- Section padding: `py-16 md:py-24`

**Container Strategy**:
- Full-width sections with inner `max-w-7xl mx-auto px-4 md:px-8`
- Content cards: `max-w-4xl mx-auto`
- Chat interface: `max-w-3xl mx-auto`

---

## Visual Treatment: Dark Glassy Aesthetic

**Background System**:
- Base: Dark gradient `bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900`
- Overlays: Subtle noise texture or mesh gradient for depth

**Card Components** (Glassy Effect):
- Background: `bg-white/5 backdrop-blur-xl`
- Border: `border border-white/10`
- Rounded corners: `rounded-2xl` for cards, `rounded-xl` for smaller elements
- Shadow: `shadow-2xl shadow-purple-500/10`
- Hover state: `hover:bg-white/10 hover:border-white/20 transition-all duration-300`

---

## Component Library

### Navigation
- **Navbar**: Fixed top, glass effect with `bg-slate-900/80 backdrop-blur-lg border-b border-white/10`
- Logo/brand left, nav links center/right
- Avatar/user indicator on far right with subtle glow

### Authentication (Login/Onboarding)
- **Login Card**: Centered card (max-w-md) on gradient background
- Input fields: `bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40`
- Primary button: Gradient fill `bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500`

### Learning Preference Cards (Onboarding)
- Grid: `grid grid-cols-1 md:grid-cols-2 gap-6`
- Each card: Icon at top, title, description, interactive selection state
- Selected state: Glowing border `ring-2 ring-purple-500 shadow-lg shadow-purple-500/50`

### Course Cards (Dashboard)
- Grid: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
- Structure: Course thumbnail/icon → Title → Description → Tags (pills) → Action button
- Tags: `bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-xs`

### Chat Interface
- Messages container: `space-y-4 p-6`
- User bubbles: Right-aligned, `bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl rounded-tr-sm`
- Bot bubbles: Left-aligned, `bg-white/10 rounded-2xl rounded-tl-sm`
- Input: Bottom-fixed glass panel with textarea and send button

### Quiz Interface
- Question card: Large centered card showing one question at a time
- Options: Radio buttons styled as clickable cards `bg-white/5 hover:bg-white/10 border-2 border-transparent hover:border-purple-500/50`
- Progress indicator: Top of page showing question number
- Results: Score display with celebratory gradient background for pass, muted for fail

### Academic History Form
- Table-like structure with alternating subtle row backgrounds
- Add button: Secondary style `bg-white/5 border border-white/20`
- Input fields: Inline editing style within table rows

### Certificate
- Full-page centered design with decorative border
- Ornate frame using CSS borders and gradients
- Elements: Large title, user name (prominent), course title, date, decorative seal/badge
- Background: Lighter than dashboard with subtle pattern

---

## Interactive Elements

**Buttons**:
- Primary: `bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-purple-500/50`
- Secondary: `bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg hover:bg-white/20`
- Ghost: `text-purple-400 hover:text-purple-300 hover:bg-white/5 px-4 py-2 rounded-lg`

**Form Inputs**:
- Consistent glass effect: `bg-white/5 border border-white/10 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent`
- Labels: `text-sm font-medium text-white/70 mb-2`

**Links/Navigation**:
- Active state: `text-purple-400 font-semibold`
- Inactive: `text-white/60 hover:text-white/90`

---

## Animations

Use sparingly:
- Card hover: Subtle lift with `transform hover:-translate-y-1`
- Page transitions: Fade in content on mount
- Button interactions: Scale slightly on click `active:scale-95`
- NO complex scroll animations or parallax

---

## Images

**Hero Sections**: No traditional hero on dashboard - content-first approach
- **Login page**: Abstract geometric background pattern or gradient mesh (no photo)
- **Dashboard**: No hero - immediately show recommended courses
- **Certificate**: Decorative border graphics (CSS-based) with optional subtle background pattern

**Course Cards**: Each course should have a small icon or colored accent gradient (not photos) to differentiate visually

**Overall**: This is a utility-focused educational platform - avoid stock photos, focus on clean iconography and color-coded visual elements

---

## Accessibility

- Maintain 4.5:1 contrast ratio for text on dark backgrounds
- Use white/light text (`text-white`, `text-gray-100`) on dark glass cards
- Focus states: Always visible purple ring `focus:ring-2 focus:ring-purple-500`
- Form labels: Always present and clearly associated with inputs