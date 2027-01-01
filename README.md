# SNEHA.OS

A playful, responsive portfolio designed as a tiny early-2000s desktop, using the supplied wallpaper unchanged as its background. Built with semantic HTML, CSS, and vanilla JavaScript—no framework or runtime dependencies.

## Run it

Open `index.html` in a modern browser, or serve the project folder with any static web server. Google Fonts are loaded remotely; the page falls back to system fonts when offline.

## Desktop interactions

- Open an app from its desktop icon, Start menu, welcome buttons, or Computer window.
- Double-click a desktop icon to open it; use Enter or Space when the icon is focused.
- Drag windows by their title bars, bring them forward by selecting them, and use the title-bar controls to minimize, maximize, restore, or close.
- Restore minimized apps from the taskbar. The Start button opens the app menu, and the thin tray edge minimizes visible windows.
- Open a project folder in the Projects window to see its detail panel.
- The contact form is a local-only draft interaction. It does not send or store messages.

On narrow screens, app windows become full-screen panels, desktop shortcuts use a compact grid, and a bottom dock replaces the desktop taskbar. The dock's **More** button opens the Start menu for Computer, Resume, and the other shortcuts while a panel is open.

## Personalize

The wallpaper at `assets/images/wallpaper.webp` is the original supplied image and should not be modified. The supplied project names and technology summaries are included without invented achievements or URLs. The Y2K-style vector avatar in `assets/images/avatar-sneha.svg` is based on the supplied reference photos. Add education details, social links, project links, and a resume when available. Update the project definitions in `js/script.js` and the matching content in `index.html`. The resume download control remains disabled until a real resume file is supplied.

## Structure

```text
sneha-os/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/
│   └── icons/
└── README.md
```

The icons are custom SVG symbols embedded in `index.html`; `assets/images/` and `assets/icons/` are reserved for supplied personal imagery and future standalone artwork.
