# 3D rebuild handoff

## Workspace
- Source: https://github.com/yohndev/yohndev.github.io
- Baseline commit: 5ecf2b1 (Create CNAME).
- Stable checkout: C:/Users/YOHAN/OneDrive/Documents/Desktop/Yohan Portfolio/current-repo (main).
- Rebuild checkout: C:/Users/YOHAN/.codex/worktrees/portfolio-3d/yohndev.github.io (rebuild/3d-room).
- The parent Yohan Portfolio folder is an older non-Git workspace, not the deployment source. Do not copy it over the cloned repository.

## User constraints
Use CLI only; no browser control. Preserve URL, DNS, CNAME, Google verification, domain-related metadata and deployment configuration exactly. Do not fix or migrate existing URL strings as part of the rebuild. Do not push, merge or publish during preparation. Preserve original photos and artwork.

## Phase 1 status
Repository cloned; clean main retained; isolated rebuild worktree created. No application files changed. Baseline SHA-256 manifest captures every tracked source file before planning documents were added. No browser-based visual regression was performed, per user instruction. Existing website remains the visual baseline.

## Existing architecture
Static HTML/CSS/JavaScript at repository root; no package.json or build step. The laptop desktop is HTML over photographic room layers, with CSS camera transforms and visual effects.
- index.html: room composition, desktop, windows, controls and metadata.
- app.js: window management, startup, camera controls and mode transitions.
- projects.js / techstack.js: reusable portfolio content.
- simple.js / simple.css: text-first accessible mode.
- mini-apps.js: Notepad, Calculator and Paint.
- media.js: media behavior; visitors.js: visitor counter integration.
- assets/: original room, posters, keepsake, project previews and branding.

## Preserve and verify during the rebuild
Projects, project media and GitHub links; Techstack; About Me; Contacts; startup/replay; window close/minimize/maximize; mini apps; Desk/PC views; Simple Mode and history behavior; mobile layout; keyboard access; reduced motion; visitor counter. Avoid resetting OS state during camera movement. Keep meaningful HTML content available without WebGL.

## Planned phases
1. Preparation (complete): isolated checkout and source/asset baseline.
2. Visual specification: concepts for Desk View, PC View and mobile, using the current warm amber room and teal Yohan OS. Establish proportions and original artwork placement before code.
3. Scene foundation: desk, wall, laptop and simple prop geometry; one coherent warm lighting setup; constrained Desk/PC cameras.
4. OS integration: prove real HTML input, scrolling and click alignment within the laptop screen. Choose the HTML/3D composition approach through a small spike before committing to a renderer integration.
5. Detail pass: detailed lamp, NASA mug, plant, notebook and frame; reuse original poster/photo textures. Existing photographs are references, not complete 3D models.
6. Interaction: restrained object picking, lamp toggle, frame inspection, optional notebook interaction; clear return controls and keyboard equivalents.
7. Validation: performance budgets established against target devices; loading/error/WebGL fallback, touch, reduced motion and feature regression; review before deployment.

## First playable milestone
A convincing desk composition with laptop, warm light and original posters, plus a smooth zoom into a functioning Yohan OS screen. Validate the look and interaction before detailing foliage and small props.

## Technical starting point
Three.js for geometry and lighting; retain HTML content and controls. Do not automatically migrate the entire UI to React. Review archived Three.js code in the older parent workspace as reference only; do not restore it wholesale. Determine tooling and dependencies during implementation. No dependencies installed in Phase 1.

## CLI verification
Run `git status --short` and `git worktree list` from either checkout. Use docs/rebuild/baseline-sha256.json to compare tracked baseline file hashes. Main should remain clean. Future implementation should run from the rebuild checkout.
