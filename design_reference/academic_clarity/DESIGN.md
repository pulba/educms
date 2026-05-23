---
name: Academic Clarity
colors:
  surface: '#fbf8ff'
  surface-dim: '#dad9e3'
  surface-bright: '#fbf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f2fc'
  surface-container: '#eeedf7'
  surface-container-high: '#e8e7f1'
  surface-container-highest: '#e3e1eb'
  on-surface: '#1a1b22'
  on-surface-variant: '#444653'
  inverse-surface: '#2f3037'
  inverse-on-surface: '#f1f0fa'
  outline: '#757684'
  outline-variant: '#c4c5d5'
  surface-tint: '#3755c3'
  primary: '#00288e'
  on-primary: '#ffffff'
  primary-container: '#1e40af'
  on-primary-container: '#a8b8ff'
  inverse-primary: '#b8c4ff'
  secondary: '#5c5f61'
  on-secondary: '#ffffff'
  secondary-container: '#e0e3e5'
  on-secondary-container: '#626567'
  tertiary: '#611e00'
  on-tertiary: '#ffffff'
  tertiary-container: '#872d00'
  on-tertiary-container: '#ffa583'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dde1ff'
  primary-fixed-dim: '#b8c4ff'
  on-primary-fixed: '#001453'
  on-primary-fixed-variant: '#173bab'
  secondary-fixed: '#e0e3e5'
  secondary-fixed-dim: '#c4c7c9'
  on-secondary-fixed: '#191c1e'
  on-secondary-fixed-variant: '#444749'
  tertiary-fixed: '#ffdbce'
  tertiary-fixed-dim: '#ffb59a'
  on-tertiary-fixed: '#380d00'
  on-tertiary-fixed-variant: '#802a00'
  background: '#fbf8ff'
  on-background: '#1a1b22'
  surface-variant: '#e3e1eb'
typography:
  h1:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  h2:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  h3:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: '0'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: '0'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: '0'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1.0'
    letterSpacing: 0.05em
  button:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: '1.0'
    letterSpacing: '0'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-padding: 32px
  gutter: 24px
  stack-sm: 12px
  stack-md: 24px
  stack-lg: 48px
---

## Brand & Style

The brand personality of this design system is approachable, dependable, and organized. It is designed specifically for educational administrators and educators who require a tool that feels like a supportive assistant rather than a complex technical platform. 

The design style follows a **Corporate / Modern** aesthetic with a heavy emphasis on **Minimalism**. By prioritizing high-contrast legibility and expansive whitespace, the UI reduces cognitive load and directs focus toward student data and content management. The emotional response should be one of "calm control"—an intuitive environment where technical barriers are removed to facilitate efficient school operations.

## Colors

The color palette is anchored by "Friendly School Blue" (#1e40af), a professional yet inviting primary tone that conveys authority and trust. The system operates in a high-contrast **light mode** to ensure maximum readability during long hours of administrative work.

Functional colors are strictly defined for status clarity:
- **Success (Green):** Used for completed tasks and active enrollments.
- **Pending (Orange):** Used for items requiring attention or awaiting approval.
- **Draft (Gray):** Used for inactive or unpublished content.

Neutral scales utilize slate grays to maintain a clean, "paper-like" feel without the harshness of pure black, ensuring the interface feels soft and accessible.

## Typography

This design system utilizes **Inter** for its exceptional legibility and systematic feel. The typography is scaled larger than standard enterprise applications to ensure ease of use for a diverse range of users. 

Headlines use a bold weight with tighter letter spacing to create a strong visual anchor for page sections. Body text is set with a generous line height (1.6) to prevent fatigue when reading student reports or curriculum logs. Labels and status indicators use a slightly heavier weight to maintain high contrast against backgrounds.

## Layout & Spacing

The layout utilizes a **Fixed Grid** philosophy for dashboard views, centering content within a maximum width (typically 1440px) to ensure consistent line lengths. A 12-column grid is employed with 24px gutters.

The spacing rhythm is based on an 8px scale. "Plenty of whitespace" is a core requirement; therefore, section margins are generous (48px+) to visually separate distinct administrative tasks. Padding within cards and containers should never drop below 24px to maintain the approachable, non-technical feel.

## Elevation & Depth

This design system uses **Tonal Layers** and **Ambient Shadows** to create a sense of organized hierarchy. 

The base layer is a clean white (#FFFFFF) or very light gray (#F8FAFC). Interactive elements like cards and modal dialogs are elevated using soft, diffused shadows (Blur: 20px, Opacity: 4%, Color: #1E40AF) to provide a gentle physical metaphor without looking "heavy." 

Depth is primarily used to separate "Global Navigation" (lowest elevation), "Workspace" (mid elevation), and "Action Dialogs" (highest elevation). Flat, low-contrast borders (1px, #E2E8F0) are used for input fields and static containers to keep the UI looking crisp and modern.

## Shapes

The shape language is defined by **Rounded** corners to reinforce the approachable brand personality. 

A standard radius of **8px** is applied to small components like input fields, buttons, and badges. Larger containers, such as dashboard cards and content areas, utilize a **12px** radius. This consistent rounding softens the interface, moving away from the sharp, intimidating "data-heavy" look of traditional CMS platforms toward a more student-centered aesthetic.

## Components

### Buttons
Primary buttons use the school blue (#1e40af) with white text and 8px rounded corners. Secondary buttons use a light blue ghost style or a simple 1px border. Hover states should involve a subtle darkening of the background color.

### Status Badges (Chips)
Badges use a "soft-fill" approach: a very light background of the status color with high-contrast dark text of the same hue.
- **Success:** Light Green BG / Dark Green Text.
- **Draft:** Light Gray BG / Dark Gray Text.
- **Pending:** Light Orange BG / Dark Orange Text.

### Input Fields
Inputs feature a 1px border in a soft neutral color, 8px rounding, and 16px horizontal padding. On focus, the border thickens slightly or changes to the primary blue with a soft outer glow.

### Cards
Cards are the primary container for data. They should have a white background, a 12px border radius, and an ambient shadow. Headers within cards should be separated by a subtle 1px divider.

### Additional Components
- **Student Profile Avatar:** Circular with a 2px border in the primary blue.
- **Progress Bars:** Thick (8px-12px height) with fully rounded ends to indicate curriculum completion or attendance.
- **Action Lists:** Large rows with 16px vertical padding and chevron indicators to make navigation feel tactile and easy to click.