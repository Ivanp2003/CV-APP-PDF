---
name: ui-color-customization
description: "**WORKFLOW SKILL** — Customize UI colors in React Native Expo apps. USE FOR: updating theme colors like tint, primary buttons, and calendar colors with specific hex values. DO NOT USE FOR: general theming, non-color styling, or advanced theme systems. INVOKES: file system tools (read/write theme files), grep search for color usages, terminal for testing."
---

# UI Color Customization

## Description

This skill guides the process of updating the color scheme in a React Native Expo app, specifically changing the sky blue tint to red, green buttons to dark blue, and calendar colors to yellow, as per the user's requirements.

## Workflow

### 1. Identify Theme File

- Locate the theme file, typically `constants/theme.ts`.
- Read the file to understand the current color definitions.

### 2. Update Tint Color

- Change the `tintColorLight` from the default blue (`#0a7ea4`) to red (`#F52A1F`).
- Update `tabIconSelected` in light mode to match.

### 3. Update Button Colors

- Locate the NavigationButton component (`components/NavigationButton.tsx`).
- Change the `primary` background color from blue (`#3498db`) to dark blue (`#0A2A4A`).
- Update the `textSecondary` color if it matches the old primary.

### 4. Update Calendar Colors

- For calendar components (e.g., DatePickerField), if custom styling is used, update colors to `#F2C063`.
- Note: Native DateTimePicker colors may not be customizable; focus on any wrapper styles.

### 5. Search for Hardcoded Colors

- Use grep to find any other usages of the old colors in the codebase.
- Replace hardcoded instances with the new colors where appropriate.

### 6. Validate Changes

- Run the app to ensure colors are applied correctly.
- Check for any visual inconsistencies and iterate if needed.

## Quality Criteria

- All specified colors are updated consistently.
- No broken styles or errors in the app.
- Colors match the user's requirements: red for tint, dark blue for buttons, yellow for calendar.
