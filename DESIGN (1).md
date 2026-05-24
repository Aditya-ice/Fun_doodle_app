# DESIGN.md — Ours Visual Identity & Design System

## Design philosophy

Ours should feel like a private, warm space — not a productivity tool and not a social media app. The aesthetic is **soft intimacy**: muted warm tones, gentle curves, breathing room, and subtle motion. Every screen should feel like opening a handwritten letter, not launching an app.

The vibe sits at the intersection of:
- A paper notebook left on a sunlit windowsill
- The inside of a greeting card
- A candlelit room

**Anti-references** (what we are NOT):
- No corporate blue/white (Zoom, Teams)
- No neon gamer energy (Discord)
- No clinical minimalism (Things, Notion)
- No hyper-rounded bubblegum (Duolingo)

## Color system

### Primary palette

```typescript
// src/constants/theme.ts

export const colors = {
  // Warm cream base
  cream:         '#FFF8F2',     // Primary background
  creamDeep:     '#FDE8E0',     // Secondary background / cards
  creamDark:     '#F5DDD3',     // Pressed states

  // Blush — the signature color
  blush:         '#E8A0B4',     // Primary accent
  blushLight:    '#F4C8D4',     // Hover / highlights
  blushDeep:     '#D4537E',     // Active / CTAs
  blushMuted:    '#C4899A',     // Secondary text accent

  // Warm neutrals
  espresso:      '#3A2030',     // Primary text
  mocha:         '#6A4A5A',     // Secondary text
  latte:         '#8A6878',     // Tertiary text / placeholders
  dust:          '#B09AA8',     // Disabled text / timestamps
  silk:          '#E8D8E0',     // Borders / dividers

  // Canvas tools palette (the 8 drawing colors)
  palette: {
    ember:       '#E8593C',
    honey:       '#F2A623',
    sage:        '#5DCAA5',
    ocean:       '#378ADD',
    rose:        '#D4537E',
    lavender:    '#7F77DD',
    charcoal:    '#2C2C2A',
    stone:       '#B4B2A9',
  },

  // Functional
  online:        '#5DCAA5',     // Partner online indicator
  drawing:       '#D4537E',     // Partner drawing indicator
  offline:       '#B4B2A9',     // Offline indicator
  error:         '#D94D4D',     // Errors
  white:         '#FFFFFF',     // Canvas background
  overlay:       'rgba(58, 32, 48, 0.4)',  // Modal overlays
};
```

### Background gradient

The app background is never flat white. Use the signature gradient:

```css
background: linear-gradient(155deg, #FFF5F0 0%, #FDE8E0 30%, #F5E6F0 60%, #EDE4F8 100%);
```

This is the same on every screen. The canvas itself is `#FFFCFA` (warm white) — slightly warmer than pure white to feel like real paper.

### Dark mode

Dark mode inverts without losing warmth. No pure blacks — use deep warm browns.

```typescript
export const darkColors = {
  cream:         '#1A1014',     // Deep warm black
  creamDeep:     '#241820',     // Card backgrounds
  creamDark:     '#2E1E28',     // Pressed states

  blush:         '#C4899A',     // Slightly muted in dark
  blushLight:    '#3A2030',     // Subtle highlight
  blushDeep:     '#E8A0B4',     // Brighter CTA in dark
  blushMuted:    '#8A6070',

  espresso:      '#F0E4E8',     // Light text on dark
  mocha:         '#C4AAB8',
  latte:         '#9A7888',
  dust:          '#6A5060',
  silk:          '#3A2832',

  // Canvas palette stays the same in dark mode
  // Canvas background becomes #2A2024

  overlay:       'rgba(10, 6, 8, 0.6)',
};
```

Dark mode background gradient:
```css
background: linear-gradient(155deg, #1A1014 0%, #201418 30%, #1E1620 60%, #1A1422 100%);
```

## Typography

### Font stack

| Use | Font | Weight | Fallback |
|---|---|---|---|
| Display / titles | Playfair Display | 500, 600 | Georgia, serif |
| Body / UI | DM Sans | 400, 500, 600 | system default sans |
| Monospace (codes) | DM Mono | 400 | Courier, monospace |

Install via `expo-google-fonts`:
```bash
npx expo install @expo-google-fonts/playfair-display @expo-google-fonts/dm-sans @expo-google-fonts/dm-mono
```

### Type scale

```typescript
export const typography = {
  // Display — Playfair Display
  displayLarge:  { fontFamily: 'PlayfairDisplay_600SemiBold', fontSize: 32, lineHeight: 40, letterSpacing: -0.5 },
  displayMedium: { fontFamily: 'PlayfairDisplay_500Medium',   fontSize: 26, lineHeight: 34, letterSpacing: -0.3 },
  displaySmall:  { fontFamily: 'PlayfairDisplay_500Medium',   fontSize: 22, lineHeight: 28, letterSpacing: -0.2 },

  // Body — DM Sans
  titleLarge:    { fontFamily: 'DMSans_600SemiBold', fontSize: 18, lineHeight: 24 },
  titleMedium:   { fontFamily: 'DMSans_500Medium',   fontSize: 16, lineHeight: 22 },
  body:          { fontFamily: 'DMSans_400Regular',  fontSize: 15, lineHeight: 22 },
  bodySmall:     { fontFamily: 'DMSans_400Regular',  fontSize: 13, lineHeight: 18 },
  caption:       { fontFamily: 'DMSans_400Regular',  fontSize: 11, lineHeight: 16 },
  label:         { fontFamily: 'DMSans_500Medium',   fontSize: 13, lineHeight: 16, letterSpacing: 0.3 },

  // Mono — for invite codes
  code:          { fontFamily: 'DMMono_400Regular',  fontSize: 28, lineHeight: 36, letterSpacing: 8 },
};
```

### Usage rules

- Screen titles → `displaySmall` (Playfair). Only for the main heading on each screen
- Section headers → `titleLarge` (DM Sans bold). Never use Playfair for sub-headings
- Body copy → `body`. Everything else
- The invite code entry → `code` (DM Mono, huge letter-spacing for the 6-digit code)
- Never use ALL CAPS anywhere. Sentence case only
- Never use more than two weights on one screen

## Spacing & layout

```typescript
export const spacing = {
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  24,
  xxl: 32,
  xxxl: 48,
};
```

### Core layout rules

- Screen horizontal padding: 20px
- Card internal padding: 16px
- Minimum touch target: 44×44px
- Maximum content width: 540px (center on tablets)
- Canvas takes full available width, aspect ratio ~1:0.85
- Bottom toolbar has 12px gap between tool groups
- Status pill sits 14px below header, centered

### Border radius

```typescript
export const radii = {
  sm:    8,      // Small buttons, color swatches
  md:    12,     // Cards, inputs
  lg:    16,     // Toolbar containers, modal sheets
  xl:    20,     // Canvas container, main cards
  full:  9999,   // Pills, avatars, circular buttons
};
```

Everything is rounded. No sharp corners anywhere in the app. The canvas container uses `xl` (20px), toolbar groups use `lg` (16px), individual tool buttons use `full`.

## Shadows & depth

Use warm-tinted shadows, never gray or black:

```typescript
export const shadows = {
  // Card shadow (most surfaces)
  card: {
    shadowColor: '#5A283C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  },

  // Elevated (modals, floating toolbar)
  elevated: {
    shadowColor: '#5A283C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 32,
    elevation: 8,
  },

  // Subtle (inline elements, chips)
  subtle: {
    shadowColor: '#5A283C',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },

  // Color swatch selected glow
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  }),
};
```

## Component patterns

### Glassmorphic toolbar

The toolbar and status elements use a frosted glass effect:

```typescript
const toolbarStyle = {
  backgroundColor: 'rgba(255, 255, 255, 0.65)',
  // backdropFilter not available in RN — use @react-native-community/blur
  borderRadius: radii.lg,
  borderWidth: 1,
  borderColor: 'rgba(90, 40, 60, 0.06)',
  paddingHorizontal: 14,
  paddingVertical: 8,
};
```

On Android where blur is expensive, fall back to `rgba(255, 248, 242, 0.92)` (solid cream at 92% opacity).

### Buttons

```
Primary CTA:
  background: blushDeep (#D4537E)
  text: white, DM Sans 500, 15px
  height: 48px
  borderRadius: full (9999)
  padding: 0 32px
  shadow: glow(blushDeep)

  pressed: blush (#E8A0B4)
  disabled: dust (#B09AA8), no shadow

Secondary:
  background: transparent
  border: 1px silk (#E8D8E0)
  text: mocha (#6A4A5A), DM Sans 500, 15px
  height: 48px
  borderRadius: full

  pressed: creamDeep (#FDE8E0)

Ghost:
  background: transparent
  text: latte (#8A6878), DM Sans 400, 13px
  no border
  used for: "Skip", "Later", "Clear"

  pressed: text becomes mocha
```

### Color picker swatches

```
Unselected:
  width: 28, height: 28
  borderRadius: full
  border: 2px white at 80% opacity
  shadow: subtle

Selected:
  scale: 1.18 (animated spring, damping 15)
  border: 2.5px espresso (#3A2030)
  outerRing: 2px white at 90% opacity (box-shadow)
  shadow: glow(selectedColor)
```

### Brush size selector

```
Each option is a 32×32 touch area with a centered dot.
Dot size = brush width + 2
Unselected dot: latte (#8A6878)
Selected dot: current brush color
Selected background: espresso at 8% opacity, circular
```

### Status pill (partner presence)

```
Container:
  background: white at 70% opacity
  border: 1px blushDeep at 15% opacity
  borderRadius: full (pill)
  padding: 6px 16px

Indicator dot:
  8×8 circle
  online: #5DCAA5, subtle green glow
  drawing: #D4537E, pulsing animation (opacity 1→0.5, 1s loop)
  offline: #B4B2A9, no glow

Text:
  DM Sans 400, 12px, mocha (#6A4A5A)
  "Partner online" / "Partner is drawing..." / "Partner offline"
```

### Partner cursor

```
Outer circle: 16px diameter, blushDeep (#D4537E) stroke, 2px, 60% opacity
Inner dot: 6px diameter, blushDeep fill, 80% opacity
Label: DM Sans 500, 11px, blushDeep
  Text: partner's display name + " ♡"
  Background: white at 85% opacity, borderRadius 6px, padding 1px 6px
Position: offset 22px right, 2px above cursor center
Movement: linear interpolation at 80ms (smooth but not laggy)
```

### Canvas container

```
borderRadius: xl (20px)
overflow: hidden
background: #FFFCFA (warm white paper)
shadow: card

Dot grid pattern:
  spacing: 28px
  dot radius: 0.6px
  dot color: #D8C8D0 at 50% opacity
  (gives a subtle notebook feel without being distracting)
```

### Input fields

```
height: 48px
background: white
border: 1.5px silk (#E8D8E0)
borderRadius: md (12px)
padding: 0 16px
font: body (DM Sans 400, 15px)
color: espresso
placeholder: dust (#B09AA8)

focused:
  border: 1.5px blush (#E8A0B4)
  shadow: glow(blush) at reduced opacity (0.15)

error:
  border: 1.5px error (#D94D4D)
  helper text below in error color, caption size
```

### Invite code input

```
6 individual boxes in a row, 44×52px each
gap: 8px
background: white
border: 1.5px silk
borderRadius: md (12px)
font: code (DM Mono, 28px, centered)
color: espresso

filled box: border becomes blush
focused box: border becomes blushDeep, subtle scale 1.03
```

### Gallery canvas card

```
Container:
  width: (screen - 40 - 12) / 2  (two columns, 12px gap)
  aspectRatio: 1
  borderRadius: lg (16px)
  overflow: hidden
  shadow: subtle

Thumbnail: full bleed, cover fit

Title overlay (bottom):
  background: linear-gradient(transparent, rgba(58,32,48,0.5))
  padding: 8px 12px
  text: white, DM Sans 500, 13px

Date: white at 70% opacity, DM Sans 400, 11px
```

### Modal / bottom sheet

```
borderTopLeftRadius: xl (20px)
borderTopRightRadius: xl (20px)
background: cream (#FFF8F2)
shadow: elevated

Handle:
  width: 36px, height: 4px
  borderRadius: full
  background: silk (#E8D8E0)
  centered, 12px from top
```

## Animation guide

Use `react-native-reanimated` for all animations. Spring configs:

```typescript
export const springs = {
  // Default — snappy but soft
  default: { damping: 20, stiffness: 300, mass: 0.8 },

  // Gentle — for layout transitions, fades
  gentle: { damping: 25, stiffness: 200, mass: 1 },

  // Bouncy — for selection feedback, tool switches
  bouncy: { damping: 12, stiffness: 400, mass: 0.6 },

  // Quick — for micro-interactions, toggles
  quick: { damping: 30, stiffness: 500, mass: 0.5 },
};
```

### Transition patterns

| Action | Animation |
|---|---|
| Color swatch selected | Scale spring (bouncy) 1 → 1.18, glow shadow fade in 200ms |
| Brush size selected | Background opacity 0 → 0.08, dot color crossfade 150ms |
| Status pill text change | Fade out 150ms → swap text → fade in 150ms |
| Partner cursor move | Linear interpolation position, 80ms duration |
| Partner cursor appear | Fade in 300ms + scale 0.5→1 (gentle spring) |
| Toolbar appear | Slide up from bottom 20px + fade in, staggered 50ms per group |
| Screen transition | Shared element for canvas, cross-fade for everything else |
| Undo/redo | Stroke fade out/in 200ms ease-out |
| Clear canvas | All strokes fade + scale down simultaneously, 300ms |
| Save to gallery | Canvas shrinks to thumbnail position (shared element) |

### The partner drawing pulse

When the partner is actively drawing, the status dot pulses. This is the heartbeat of the app:

```typescript
// Animated pulse on the status dot
const pulse = useSharedValue(1);

useEffect(() => {
  if (isPartnerDrawing) {
    pulse.value = withRepeat(
      withSequence(
        withTiming(0.5, { duration: 500 }),
        withTiming(1, { duration: 500 }),
      ),
      -1, // infinite
      false,
    );
  } else {
    pulse.value = withTiming(1, { duration: 300 });
  }
}, [isPartnerDrawing]);
```

## Iconography

Use Lucide React Native (`lucide-react-native`) — lightweight, consistent stroke icons.

```bash
npm install lucide-react-native react-native-svg
```

Icons used in the app:

| Location | Icon | Size | Color |
|---|---|---|---|
| Toolbar: undo | `Undo2` | 20 | mocha |
| Toolbar: redo | `Redo2` | 20 | mocha |
| Toolbar: eraser | `Eraser` | 20 | mocha (blushDeep when active) |
| Toolbar: clear | `Trash2` | 18 | latte |
| Gallery: new canvas | `Plus` | 24 | blushDeep |
| Settings: profile | `User` | 20 | mocha |
| Settings: notifications | `Bell` | 20 | mocha |
| Settings: partner | `Heart` | 20 | blushDeep |
| Navigation: canvas tab | `PenTool` | 22 | — |
| Navigation: gallery tab | `Image` | 22 | — |
| Navigation: settings tab | `Settings` | 22 | — |
| Back button | `ChevronLeft` | 24 | espresso |

Icon stroke width: 1.75 (slightly thinner than default 2 — feels more refined).

Tab bar active color: `blushDeep`. Inactive: `dust`.

## Screen-by-screen specs

### Canvas screen (main)
- Header: "Our canvas" in `displaySmall` (Playfair), centered
- Subtitle: "Draw together, no matter the distance" in `bodySmall`, `latte` color
- Status pill: 14px below subtitle
- Canvas: full width (minus 20px padding each side), max 540px, aspect ~1:0.85
- Toolbar: below canvas, 16px gap. Two rows: colors on top, brush+tools below
- Everything centered on the horizontal axis

### Pairing screen
- Illustration: two phones with a heart between them (simple line art, blush tones)
- Title: "Connect with your partner" in `displaySmall`
- Two paths: "Create invite" (primary button) / "Enter code" (secondary button)
- Invite code display: large DM Mono, letter-spaced, with a copy button
- Code entry: 6-box input (see component spec above)
- "Waiting for partner..." state with gentle pulse animation

### Gallery screen
- Title: "Our drawings" in `displaySmall`
- Two-column grid of canvas cards
- Floating "+" button in bottom right for new canvas
- Empty state: "Your gallery is empty. Start drawing together!" with illustration

### Settings screen
- User avatar (circular, 72px, border 2px blush)
- Partner section with partner's avatar + "Paired with [name]"
- Standard list items with Lucide icons
- Danger zone at bottom: "Unpair" in error color

## Haptics

Use `expo-haptics` for tactile feedback:

| Action | Haptic |
|---|---|
| Select color | `impactAsync(ImpactFeedbackStyle.Light)` |
| Select brush size | `impactAsync(ImpactFeedbackStyle.Light)` |
| Undo / redo | `impactAsync(ImpactFeedbackStyle.Medium)` |
| Clear canvas | `notificationAsync(NotificationFeedbackType.Warning)` |
| Partner starts drawing | `impactAsync(ImpactFeedbackStyle.Light)` |
| Save to gallery | `notificationAsync(NotificationFeedbackType.Success)` |
| Pairing complete | `notificationAsync(NotificationFeedbackType.Success)` |

## Sound design (optional, phase 4+)

Subtle audio cues, all very quiet (30% volume), all toggleable:
- Stroke start: soft pencil-on-paper scratch
- Partner appears: gentle chime (two ascending notes)
- Save: soft click
- Pair complete: warm chord

All sounds should be <50KB WAV files. No music, no voice.

## Accessibility

- All interactive elements have accessibilityLabel and accessibilityRole
- Color swatches announce their color name ("Red selected", "Blue")
- Status pill is a live region (announces changes)
- Canvas has accessibilityLabel "Drawing canvas. Double tap and hold to draw"
- Minimum contrast ratio 4.5:1 for all text (verified against cream background)
- Support Dynamic Type on iOS (scale body text 85%–135%)
- Reduce motion: disable all spring animations, use instant state changes
- Partner cursor label is decorative (accessibilityElementsHidden)

## App icon & splash

### App icon
- Background: gradient from `blushLight` to `creamDeep`
- Foreground: two overlapping circles (like a Venn diagram) in `blushDeep` and `lavender`
- The overlap area is lighter — representing the shared space
- Rounded corners per platform standards (iOS: superellipse, Android: adaptive)

### Splash screen
- Full screen `cream` background
- App name "Ours" in Playfair Display 600, 40px, `espresso`
- Subtle fade-in over 400ms
- Transition to app: cross-dissolve


---

## Screen specs — finalized

These finalize the per-screen specs against the mockups (locked design). Sizing assumes the standard 390×844 iPhone viewport.

### Pairing — Welcome
- Vertical layout, 28px horizontal padding
- Top-right: "Skip" ghost link (latte color, body 13)
- Hero illustration block: 180px tall, centered
  - Two phones side-by-side in soft line art (1.5px blush stroke, white→cream fill)
  - Each phone shows a faint preview stroke in a palette color (blushDeep on left, lavender on right)
  - Centered between them: a filled blushDeep heart (~40px)
  - Connecting dashed line (1.5px, blushDeep at 40% opacity) from each phone toward the heart
- Title `displaySmall`, two lines ("Connect with / your partner"), centered
- Subtitle: "A quiet little canvas, just for the two of you. Draw together no matter the distance." — `body`, mocha, centered
- Buttons stacked at bottom, 12px gap:
  - "Create invite" → primary
  - "Enter code" → secondary

### Pairing — Invite code
- Back chevron, top-left (24px, espresso)
- Title: "Share this with your partner" (displaySmall, centered, two lines)
- Subtitle: "The code expires in 24 hours." (bodySmall, mocha)
- Code card (40px below title):
  - 20px radius, white-at-70% bg, blushDeep-at-15% border, card shadow
  - Code rendered in DM Mono 30px, letter-spacing 8px, espresso
  - Two action chips below code (20px gap from code): "Copy code" (primary fill, copy icon) and "Share" (silk border, share icon)
- Waiting indicator (28px below card):
  - 56px circle with two concentric blushLight discs + heart icon
  - Outer disc pulses (scale 1 → 1.05, opacity 0.6 → 1, 1.8s loop)
  - Below: "Waiting for your partner…" (body, mocha, centered)
- Bottom: "Or enter their code instead" link (latte, body 13)

### Pairing — Enter code
- Back chevron top-left
- Title: "Enter their code" (displaySmall, centered, one line)
- Subtitle: "Ask your partner for the 6-letter code they got."
- 6 code boxes (44×52, 8px gap, centered) — see spec above
- Below boxes: empty space, then primary "Connect" button at bottom (disabled state until all 6 filled, 50% opacity)
- "Don't have a code? Create one instead" link beneath button

### Canvas
- Status-bar safe area (54px)
- Header block (centered):
  - "Our canvas" — displaySmall, espresso
  - "Draw together, no matter the distance" — bodySmall, latte (2px gap)
  - Status pill 14px below subtitle
- Canvas paper, 20px horizontal margin, 18px below header
  - 20px corner radius, dot-grid background, aspect 1:0.92
  - Empty state: centered PenTool icon (28px, dust) + "Start drawing — Maya will see every stroke" (body 13, latte)
  - Active state: SVG strokes float in real-time; partner cursor (when drawing) hovers
- Toolbar block, 16px L/R margin, sits above tab bar
  - Two rows, 10px vertical gap
  - **Row 1 (colors)**: glass surface, 10×14 padding, all 8 palette swatches evenly distributed
  - **Row 2 (tools)**: glass surface, 6×8 padding
    - Left group: 4 brush sizes (2/4/8/12px), separated by 1px silk divider
    - Right group: undo · redo · eraser · trash icon buttons (40px circular hit area)
- Tab bar (Canvas / Gallery / Settings), bottom

### Gallery
- Header: "Our drawings" (displaySmall) with right-aligned "{n} pieces" (body 13, latte)
- Filter chips (14px below): "All" / "By you" / "By Maya" / "Together"
  - Active chip: espresso bg, white text
  - Inactive: white-60% bg, mocha text, silk border
- 2-column grid, 12px gap, 18px top margin
  - Square cards, 16px radius, canvas-paper fill with mini dot grid
  - Doodle rendered with 12px inset
  - Bottom overlay: linear gradient transparent → `rgba(58,32,48,0.55)`, padding 20/12/10
  - Title: body 13 medium, white
  - Meta line: body 11 regular, white-78%, format `{date} · {author}`
- FAB bottom-right (20px R, 104px from bottom): 56px blushDeep circle with plus icon, double shadow (blushDeep glow + ambient)

### Settings
- Header: "Settings" (displaySmall)
- **Couple card** (top, 20px below header): 20px radius, white-65% bg, blush-tinted border, card shadow
  - Avatar pair (overlapped, 56px each — user with 2px blush border on top)
  - Couple name: displaySmall "Jordan & Maya"
  - Online dot + "Paired since [date]" (body 13, mocha)
  - Stats row (top border, equally distributed): 3 stats (drawings / hours together / days paired)
    - Numbers in displaySmall, blushDeep, 20px
    - Labels in body 11, latte
- **Section cards** (rounded 18px, white-60% glass with 16px H margin):
  - **preferences**: Your name · Notifications (toggle) · Dark mode (toggle) · Private gallery (toggle, with hint subtext)
  - **canvas**: Default brush (with current selection) · Haptics (toggle) · Export drawing
  - **danger zone**: Unpair from Maya (error color)
- Section header labels: body 12, latte, lowercase, letter-spacing 0.6
- Row: 32px circular icon container (creamDeep-88% bg, mocha icon at 2px stroke) · label/detail · trailing toggle or chevron
- Toggle: 42×26 pill, blushDeep when on, dust when off, 22px thumb
- App version line at bottom (body 11, dust)

## Widgets

Ours ships with iOS home-screen and lock-screen widgets so couples can feel connected without opening the app.

### Sizes implemented
| Size | Dimensions | Purpose |
|---|---|---|
| Small (2×2) — status | 170×170 | Partner presence glance (online / drawing / offline) |
| Small (2×2) — latest | 170×170 | Most recent drawing preview |
| Medium (4×2) | 364×170 | Latest drawing + status + Draw back CTA |
| Large (4×4) | 364×382 | Couple header + hero canvas + 3 recent thumbnails + Draw button |
| Lock — rectangular | 160×72 | White-on-blur status line |
| Lock — circular | 76×76 | Heart icon + minimal label |

### Widget design tokens
- Home widgets use the full app background gradient (`linear-gradient(155deg, #FFF5F0 → #EDE4F8)`)
- 22px corner radius (matches iOS standard widget radius)
- Internal padding: 16px (small), 12-14px (medium/large)
- Canvas-preview blocks reuse the paper dot grid (`#FFFCFA` + radial-gradient dots at 12–16px spacing)
- Lock-screen widgets: `rgba(255,255,255,0.18)` bg, `rgba(255,255,255,0.25)` border, 10px backdrop blur, white text

### Small · status widget
- Top row: small "ours" wordmark with partner-state dot (left) + 28px partner avatar (right)
- Bottom-left:
  - Label (displaySmall 24px, espresso): "Online" / "Drawing…" / "Offline"
  - Sublabel (body 12, latte): "Maya is here" / "Maya, right now" / "Last seen 2h ago"
- Pulses the dot when state = drawing

### Small · latest widget
- Full-bleed mini canvas (dot-grid paper, 8px inset for SVG doodle)
- Bottom overlay: 18px partner avatar + "2 min ago" (body 11 medium, mocha)

### Medium widget
- Left half (150px): mini canvas thumbnail (14px radius, dot grid, 8px doodle inset)
- Right half:
  - Status pill (top): "Maya is drawing" with pulsing drawing dot
  - Title (displaySmall 17): "For you ♡"
  - Meta (body 11, latte): "A note from Maya · just now"
  - CTA pill (bottom-left): "Draw back" in blushDeep with pen icon + glow shadow

### Large widget
- Header row: overlapped couple avatars (26px each) + "Jordan & Maya" + stats line · drawing-state pill on the right
- Hero canvas block (flex-1, 14px radius, dot grid)
  - Inline SVG composition of multiple palette-color strokes
  - Tiny live partner cursor (12px) positioned over the artwork
- Footer row: 3 recent-drawing thumbnails (10px radius, mini dot grid) + 1 blushDeep "Draw" CTA tile, equally distributed

### Lock-screen rectangular widget
- Heart icon (14px) + "ours" wordmark (top)
- Status row (bottom): dot indicator + state text (body 13 medium)

### Lock-screen circular widget
- Filled heart icon (22px) in the current state color (drawing → drawing red; online → sage; offline → stone)
- 9px lowercase status text below

### Widget refresh behavior
- Update timeline: every 5 min when partner is online; every 15 min otherwise
- Push refresh on partner-state change (online ↔ drawing ↔ offline) and on new drawing saved
- All widgets should deep-link into the relevant app screen:
  - Small/medium/large → Canvas screen
  - Tapping the "Draw back" CTA → Canvas screen with new drawing started
  - Lock-screen widgets → app open behind passcode

### Apple Watch (future / phase 4)
Not in scope for v1, but reserved space for:
- Complication: partner status dot + heart, deep-link to draw
- Watch app: simple stroke-by-stroke status feed
