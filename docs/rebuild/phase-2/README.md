# Yohan OS  /  Phase 2 visual guide

A grainy, vintage point-and-click game in warm evening light. Keep the chunky laptop, muted teal desktop, amber glow and visible facets of the illustrated room. The room tells visitors whose desk this is before they open Projects. The desktop remains the fastest route to the work.

[Desk view](desk.png) · [PC view](pc.png) · [Phone](mobile.png) · [Materials](materials.png) · [Light and camera](lighting.svg)

## 01   Desk view

![Full desk with seven taped prints, centered laptop, notebook, plant, mug, frame and brass lamp](desk.png)

At 1920 × 1080, keep the lid centered, its top around y=228 and the front lip around y=1030. The open notebook fills the near left corner. Keep the mug clear of the display and the frame clear of the lamp base. Let the lamp pool and the teal display be the two brightest areas. The desk should feel occupied without adding other furniture or navigation.

## 02   PC view

![Close laptop view with the screen filling the frame and warm edges of the room](pc.png)

Move straight toward the panel. Retain a slim rim of light on the chassis, both top corners, and all taskbar controls. Surrounding props may be cropped. The PC study omits the external Simple Mode control. Keep it available in the actual layout, in the lower bezel margin where it fits or grouped with view controls on small displays. Use the existing YH start glyph and replay icon in both states.

## 03   Mobile home

<img src="mobile.png" width="390" height="844" alt="Mobile Yohan OS home with five shortcuts above the optional Desk view preview">

At 700 CSS pixels and below, show the existing mobile desktop immediately. At 390 × 844, reserve roughly the first 155 px for identity and shortcuts. The proposed Desk view button uses a beveled preview window at x=18, y=500, 354 × 222. Make the entire preview one button. Use a lightweight still of the final desk, loading 3D only on request. The thumbnail uses the finished desk study with the same original artwork and framed photo.

Keep the center available for an open app. Hide the preview while an app is open. Anchor Simple Mode and the taskbar above the safe area. Use touch targets at least 44 px high. Collapse the preview to a single Desk view button if space is tight. Opening the room preserves OS state. A visible Back to OS control and Escape return focus to the button. If WebGL fails, show the still with the same return action. Simple Mode skips all room loading.

## Camera and motion

These are proposed composition targets measured on the concept exports. The screen rectangle is the priority when tuning the lens. Coordinates are percentages from the upper left.

| Target | Desk | PC |
|---|---|---|
| Lid width | 47% | 94% |
| Active panel x, y | 28.1%, 24.0% | 6.5%, 5.8% |
| Active panel width × height | 43.4% × 42.8% | 86.4% × 89.8% |
| Center of attention | Hinge and display | Center of display |
| Pointer movement | Up to ±2° yaw and ±1° pitch | Locked |

Use one perspective camera and one rigid laptop. Start with a 16:9 panel, 34° vertical field of view at 16:9 and a slight seated downward angle. Fit the projected corners to the rectangles above with uniform scaling, allowing 2 percentage points of framing variation. For other aspect ratios fit the whole panel within 90% width and 90% height in PC view. On ultrawide displays extend the wall and desktop. On narrow desktop displays favor the laptop and let outer props crop. Keep the laptop front lip visible in Desk view.

Use a 750 ms eased dolly with a smooth start and stop. Interpolate position and aim together. Reverse from the current pose on interruption. Pause parallax over the OS and disable it on touch. Honor reduced motion with immediate cuts and no ambient loops. Project the existing HTML onto the four display corners and keep it mounted through camera changes. Clicking an OS control performs its action once. Use the chassis or PC view button to focus, Desk view to return. Escape dismisses the innermost active dialog or object first.

## Light placement

![Top-down layout of the lamp, fill, objects and camera path](lighting.svg)

Use the tabletop at the hinge as the origin, with +X right, +Y up and +Z toward the visitor. One unit equals one lid width. The following values are starting points for visual tuning.

| Source | Position and aim | Visual check |
|---|---|---|
| Brass lamp | Diffuser near (0.70, 0.48, 0.04), 2800 K, aimed at (0.56, 0, 0.15) | Broad amber pool on the right, shadows falling left and a thin rim on the frame |
| Broad fill | (-1.1, 1.2, 0.9), 4200 K, aimed toward the hinge | About 1.5 stops below the key on a neutral surface. Retain texture in foliage and black keys |
| Wall bounce | Soft warm patch behind the frame, tied to lamp intensity | Fade with lamp. No hard second shadow or permanent bright patch |
| Laptop | Faint teal spill on hinge and nearest keys | UI colors stable as lamp toggles. Restrict glow to bright room highlights |

Keep contact shadows tight beneath the coaster, laptop feet, frame and lamp base. Let the lamp bloom gently into nearby surfaces. Add visible fine monochrome grain, a soft vignette and restrained edge color bleed. Use fine scanlines on the screen. Keep the grain static with reduced motion. Keep type sharp while blurring only distant geometry in PC view. Preserve the existing CSS colors, fonts and icon artwork for the real desktop.

## Materials and asset inventory

![Six materials in reading order from walnut to frame glass](materials.png)

Use visibly modeled polygonal silhouettes, broad bevels, painted texture maps and soft baked shadows. Avoid fine photoreal surface detail, mirror reflections and plastic gloss. PBR starting values below use a 0–1 scale. Tune against the sheet under the room lighting.

| Study | Geometry and surface | Roughness / metalness |
|---|---|---|
| 01 Walnut | Beveled desktop with grain along the long edge, broad painted grain, soft amber pool | 0.68 / 0 |
| 02 Laptop | Chunky warm gray matte shell, hinge, recessed trackpad, individual matte keys and dark bezel | 0.72 / 0.12 shell, 0.62 / 0 keys |
| 03 Lamp | Round weighted base, articulated arms, pivot hardware, brass bar with separate diffuser | 0.55 / 0.65 aged bronze |
| 04 Mug | Hollow glazed ceramic, rounded lip, left handle, curved NASA decal, coffee disk and cork coaster | 0.48 / 0 glaze, 0.88 / 0 cork |
| 05 Plant | Faceted heart-shaped leaves with painted veins, stems, soil, speckled pot | 0.49 / 0 leaves, 0.78 / 0 pot |
| 06 Keepsake | Wood frame, cream mat, inset photo, restrained glass reflection, curled yellow note | 0.48 / 0 wood, 0.10 / 0 glass |

**Reuse as supplied.** Use the original photobooth-source.webp inside the mat with its existing crop and handwritten note. Keep project previews, demo, profile, favicon and OS icons. For the wall, use the seven original WebPs in this left-to-right order, preserving aspect ratios.

| Print | File in assets | Approximate horizontal center |
|---|---|---|
| Voyager | poster-voyager.webp | 14% |
| Spider-Verse | poster-spiderverse.webp | 26% |
| Reflections | poster-reflections.webp | 38% |
| Cyberpunk | poster-cyberpunk.webp | 50% |
| OG Pinoy Music | poster-pinoy-music.webp | 62% |
| Apricot Princess | poster-mint-apricot.webp | 74% |
| Coding | poster-coding.webp | 86% |

**Build separately.** Use thin curled paper meshes and selective tape. Model the open notebook with stacked pages, wire loops, sketches and a pencil. Use the room photograph and tactile overlays as visual references for the physical props. The mug decal and keyboard legends need clean artwork at close range. Keep the existing photographic fallback available.

**Artwork fidelity.** The desk export composites seven original poster files and the real keepsake over the generated room. The phone preview reuses that composite. Use the photobooth strip at its native 1228 × 2700 size with the same 870 × 530 crop starting at (180, 1370). Fit it with an ivory mat and retain the original aspect ratio. The note sits on the glass as a separate foreground layer. Keep the two-line text “(M)y” and “Wh(y)” from the live site. Preserve the print aspect ratios behind visible paper edges and any laptop occlusion.

For the 3D build, sample original sRGB textures on separate print surfaces with no generative repaint, pixelation, face smoothing or baked grain. Apply paper shading around edges, place faint glass reflection above the photo, then grade the scene and composite grain across it. Keep reflections off faces. Compare with the source crop both with the grade disabled and with it on. Use the same texture when inspecting the frame up close.

**Review limits.** These still concepts use generated room art with original image layers. Small UI glyphs, blurred background fragments, mug branding and hardware are illustrative. Use live HTML for the desktop. Both desktop exports are sized to 1920 × 1080 from 1672 × 941 studies with tighter framing for PC view. The mobile export is 390 × 844. Keep these images in documentation.

## Interaction and review checklist for the next phases

- Start with a working desk-to-PC transition and original posters. Compare at 1920 × 1080 and 1440 × 900. Check projected click alignment at all four corners, app dragging, typing, Paint strokes, scrolling and return with app state preserved.
- At 390 × 844 and 320 × 568, verify all five shortcuts, preview or compact button, Simple Mode and taskbar remain reachable. Check keyboard focus, reduced motion and graphics fallback.
- After the laptop works, let the lamp switch its light, the frame move closer and the notebook lift for reading. Each inspection returns to its starting pose. No essential portfolio content depends on finding a prop.
- Keep print inspection optional. Allow faint steam and small leaf movement only when motion is enabled. Pause idle effects when hidden.
- Compare the first 3D pass against the three studies before detailing small props. Keep the existing custom domain, URL strings, Google verification and deployment settings untouched.

Phase 2 contains design references only. The review above is for future implementation. No browser session, dependency installation or runtime changes are part of this delivery.
