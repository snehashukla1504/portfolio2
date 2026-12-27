(() => {
  "use strict";

  const desktop = document.querySelector("#desktop");
  const taskbarApps = document.querySelector("#taskbar-apps");
  const startButton = document.querySelector("#start-button");
  const startMenu = document.querySelector("#start-menu");
  const clock = document.querySelector("#taskbar-clock");
  const bootScreen = document.querySelector("#boot-screen");
  const openWindows = new Map();
  let highestZIndex = 10;
  let activeWindow = null;
  let previouslyFocused = null;

  const projectDetails = {
    smartspend: {
      title: "SmartSpend",
      type: "PERSONAL EXPENSE TRACKER",
      description: "A personal expense tracker built with Flask and Python.",
      technologies: ["Flask", "Python"],
      note: "Project features and repository/demo links can be added when details are available."
    },
    olist: {
      title: "Olist E-commerce Analysis",
      type: "DATA ANALYSIS",
      description: "An analysis of e-commerce data using Python, Pandas, and SQL.",
      technologies: ["Python", "Pandas", "SQL"],
      note: "Analysis details and repository/demo links can be added when available."
    },
    superstore: {
      title: "Sample Superstore Analysis",
      type: "EXPLORATORY DATA ANALYSIS",
      description: "An exploratory data analysis project using the Sample Superstore dataset.",
      technologies: ["Data analysis"],
      note: "Specific findings and repository/demo links have not been supplied."
    },
    weather: {
      title: "Weather App",
      type: "WEB APPLICATION",
      description: "A weather application built with JavaScript.",
      technologies: ["JavaScript"],
      note: "Project features and repository/demo links can be added when details are available."
    },
    cafe: {
      title: "Daily Grind Café",
      type: "WEBSITE",
      description: "A website project for a café.",
      technologies: [],
      note: "Technology details and repository/demo links can be added when available."
    },
    raman: {
      title: "Raman Motors",
      type: "CLIENT WEBSITE",
      description: "A client website project for Raman Motors.",
      technologies: [],
      note: "Technology details and repository/demo links can be added when available."
    }
  };

  function isMobile() {
    return window.matchMedia("(max-width: 640px)").matches;
  }

  function getTitle(windowElement) {
    return windowElement.dataset.windowTitle || windowElement.id.replace("-window", "");
  }

  function getTaskbarIcon(windowElement) {
    const icon = windowElement.querySelector(".window-app svg use");
    return icon ? icon.getAttribute("href") : null;
  }

  function makeTaskbarButton(windowElement) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "taskbar-app";
    button.dataset.window = windowElement.id;
    button.title = getTitle(windowElement);
    button.setAttribute("aria-label", `Restore ${getTitle(windowElement)}`);
    const iconRef = getTaskbarIcon(windowElement);
    if (iconRef) {
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      icon.setAttribute("class", "taskbar-app-icon");
      use.setAttribute("href", iconRef);
      icon.append(use);
      button.append(icon);
    } else {
      const glyph = document.createElement("span");
      glyph.className = "taskbar-app-icon";
      glyph.textContent = "✿";
      button.append(glyph);
    }
    const label = document.createElement("span");
    label.textContent = getTitle(windowElement);
    button.append(label);
    button.addEventListener("click", () => {
      if (windowElement.hidden || openWindows.get(windowElement.id)?.minimized) {
        restoreWindow(windowElement);
      } else if (activeWindow === windowElement) {
        minimizeWindow(windowElement);
      } else {
        focusWindow(windowElement);
      }
    });
    return button;
  }

  function focusWindow(windowElement) {
    if (!windowElement || windowElement.hidden) return;
    if (activeWindow && activeWindow !== windowElement) {
      activeWindow.classList.remove("is-focused");
      const oldButton = taskbarApps.querySelector(`[data-window="${activeWindow.id}"]`);
      if (oldButton) oldButton.classList.remove("active");
    }
    const record = openWindows.get(windowElement.id);
    if (record) record.minimized = false;
    windowElement.hidden = false;
    windowElement.style.zIndex = String(++highestZIndex);
    windowElement.classList.add("is-focused");
    activeWindow = windowElement;
    const button = taskbarApps.querySelector(`[data-window="${windowElement.id}"]`);
    if (button) {
      button.classList.add("active");
      button.setAttribute("aria-label", `Minimize ${getTitle(windowElement)}`);
    }
  }

  function openWindow(windowElement) {
    if (!windowElement) return;
    if (!openWindows.has(windowElement.id)) {
      const button = makeTaskbarButton(windowElement);
      taskbarApps.append(button);
      openWindows.set(windowElement.id, { button, minimized: false });
    }
    const record = openWindows.get(windowElement.id);
    record.minimized = false;
    windowElement.hidden = false;
    windowElement.classList.remove("is-maximized");
    windowElement.style.zIndex = String(++highestZIndex);
    if (!windowElement.dataset.positioned && !isMobile() && !windowElement.classList.contains("welcome-window")) {
      positionWindow(windowElement);
      windowElement.dataset.positioned = "true";
    }
    if (isMobile()) windowElement.classList.remove("is-maximized");
    focusWindow(windowElement);
    closeStartMenu();
  }

  function positionWindow(windowElement) {
    const desktopRect = desktop.getBoundingClientRect();
    const width = windowElement.offsetWidth;
    const height = windowElement.offsetHeight;
    const sideSpace = window.innerWidth > 900 ? 145 : 15;
    const availableWidth = Math.max(0, desktopRect.width - sideSpace - width);
    const availableHeight = Math.max(0, desktopRect.height - 105 - height);
    const openedCount = openWindows.size;
    const x = Math.min(sideSpace + (openedCount * 31) % Math.max(1, availableWidth + 1), desktopRect.width - width - 8);
    const y = Math.min(30 + (openedCount * 25) % Math.max(1, availableHeight + 1), desktopRect.height - height - 55);
    windowElement.style.left = `${Math.max(8, x)}px`;
    windowElement.style.top = `${Math.max(8, y)}px`;
    windowElement.style.transform = "none";
  }

  function minimizeWindow(windowElement) {
    const record = openWindows.get(windowElement.id);
    if (!record) return;
    record.minimized = true;
    windowElement.hidden = true;
    windowElement.classList.remove("is-focused");
    record.button.classList.remove("active");
    record.button.setAttribute("aria-label", `Restore ${getTitle(windowElement)}`);
    if (activeWindow === windowElement) {
      activeWindow = null;
      const visibleWindows = [...openWindows.keys()]
        .map(id => document.getElementById(id))
        .filter(item => item && !item.hidden)
        .sort((a, b) => Number(b.style.zIndex || 0) - Number(a.style.zIndex || 0));
      if (visibleWindows[0]) focusWindow(visibleWindows[0]);
    }
  }

  function restoreWindow(windowElement) {
    const record = openWindows.get(windowElement.id);
    if (record) record.minimized = false;
    windowElement.hidden = false;
    focusWindow(windowElement);
  }

  function closeWindow(windowElement) {
    const record = openWindows.get(windowElement.id);
    if (!record) {
      windowElement.hidden = true;
      return;
    }
    windowElement.hidden = true;
    windowElement.classList.remove("is-focused", "is-maximized");
    record.button.remove();
    openWindows.delete(windowElement.id);
    if (activeWindow === windowElement) activeWindow = null;
    const visibleWindows = [...openWindows.keys()]
      .map(id => document.getElementById(id))
      .filter(item => item && !item.hidden)
      .sort((a, b) => Number(b.style.zIndex || 0) - Number(a.style.zIndex || 0));
    if (visibleWindows[0]) focusWindow(visibleWindows[0]);
  }

  function toggleMaximize(windowElement) {
    if (isMobile()) return;
    const wasMaximized = windowElement.classList.toggle("is-maximized");
    const button = windowElement.querySelector(".maximize-control");
    button.setAttribute("aria-label", `${wasMaximized ? "Restore" : "Maximize"} ${getTitle(windowElement)}`);
    button.textContent = wasMaximized ? "❐" : "□";
    focusWindow(windowElement);
  }

  function closeStartMenu() {
    startMenu.hidden = true;
    startButton.setAttribute("aria-expanded", "false");
    document.querySelector("#mobile-start-button").setAttribute("aria-expanded", "false");
  }

  function toggleStartMenu() {
    const shouldOpen = startMenu.hidden;
    startMenu.hidden = !shouldOpen;
    startButton.setAttribute("aria-expanded", String(shouldOpen));
    document.querySelector("#mobile-start-button").setAttribute("aria-expanded", String(shouldOpen));
    if (shouldOpen) {
      previouslyFocused = document.activeElement;
      startMenu.querySelector("button")?.focus();
    } else {
      startButton.focus();
    }
  }

  function bindWindow(windowElement) {
    windowElement.addEventListener("pointerdown", () => focusWindow(windowElement));
    windowElement.querySelector(".minimize-control")?.addEventListener("click", event => {
      event.stopPropagation();
      minimizeWindow(windowElement);
    });
    windowElement.querySelector(".close-control")?.addEventListener("click", event => {
      event.stopPropagation();
      closeWindow(windowElement);
    });
    windowElement.querySelector(".maximize-control")?.addEventListener("click", event => {
      event.stopPropagation();
      toggleMaximize(windowElement);
    });
    bindDragging(windowElement);
  }

  function bindDragging(windowElement) {
    const titlebar = windowElement.querySelector(".window-titlebar");
    if (!titlebar) return;
    let drag = null;
    titlebar.addEventListener("pointerdown", event => {
      if (isMobile() || event.target.closest(".window-controls") || windowElement.classList.contains("is-maximized")) return;
      focusWindow(windowElement);
      const rect = windowElement.getBoundingClientRect();
      const desktopRect = desktop.getBoundingClientRect();
      drag = {
        pointerId: event.pointerId,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        minX: desktopRect.left + 4,
        minY: desktopRect.top + 4,
        maxX: desktopRect.right - rect.width - 4,
        maxY: desktopRect.bottom - rect.height - 48
      };
      titlebar.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    titlebar.addEventListener("pointermove", event => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const x = Math.min(drag.maxX, Math.max(drag.minX, event.clientX - drag.offsetX));
      const y = Math.min(drag.maxY, Math.max(drag.minY, event.clientY - drag.offsetY));
      windowElement.style.left = `${x - desktop.getBoundingClientRect().left}px`;
      windowElement.style.top = `${y - desktop.getBoundingClientRect().top}px`;
    });
    const finishDrag = event => {
      if (drag && event.pointerId === drag.pointerId) drag = null;
    };
    titlebar.addEventListener("pointerup", finishDrag);
    titlebar.addEventListener("pointercancel", finishDrag);
  }

  function createProjectWindow(projectKey) {
    const project = projectDetails[projectKey];
    if (!project) return;
    const id = `project-detail-${projectKey}`;
    let windowElement = document.getElementById(id);
    if (!windowElement) {
      windowElement = document.createElement("section");
      windowElement.id = id;
      windowElement.className = "window project-detail";
      windowElement.dataset.windowTitle = project.title;
      windowElement.hidden = true;
      const tags = project.technologies.map(technology => `<span>${escapeHTML(technology)}</span>`).join("");
      windowElement.innerHTML = `
        <header class="window-titlebar title-lavender">
          <div class="window-app"><svg><use href="#icon-folder"></use></svg><span>${escapeHTML(project.title)}.info</span></div>
          <div class="window-controls"><button class="window-control minimize-control" aria-label="Minimize ${escapeHTML(project.title)}">_</button><button class="window-control maximize-control" aria-label="Maximize ${escapeHTML(project.title)}">□</button><button class="window-control close-control" aria-label="Close ${escapeHTML(project.title)}">×</button></div>
        </header>
        <div class="window-content">
          <span class="detail-type">${escapeHTML(project.type)}</span>
          <h2>${escapeHTML(project.title)}</h2>
          <p>${escapeHTML(project.description)}</p>
          <div class="detail-tags">${tags}</div>
          <p>${escapeHTML(project.note)}</p>
          <div class="detail-links"><span>GitHub · link not provided</span><span>Live demo · link not provided</span></div>
        </div>
        <div class="window-status"><span>Project info</span><span>Details as supplied</span></div>`;
      document.querySelector("#project-windows").append(windowElement);
      bindWindow(windowElement);
    }
    openWindow(windowElement);
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  document.querySelectorAll(".window").forEach(bindWindow);

  document.querySelectorAll("[data-open]").forEach(button => {
    button.addEventListener("click", event => {
      event.stopPropagation();
      const windowElement = document.getElementById(button.dataset.open);
      if (windowElement) openWindow(windowElement);
    });
  });

  document.querySelectorAll(".desktop-icon").forEach(icon => {
    icon.addEventListener("click", () => {
      document.querySelectorAll(".desktop-icon").forEach(item => item.classList.remove("selected"));
      icon.classList.add("selected");
    });
  });

  document.querySelector(".project-grid").addEventListener("click", event => {
    const projectButton = event.target.closest("[data-project]");
    if (projectButton) createProjectWindow(projectButton.dataset.project);
  });

  startButton.addEventListener("click", toggleStartMenu);
  document.querySelector("#mobile-start-button").addEventListener("click", toggleStartMenu);
  document.querySelector("#show-desktop").addEventListener("click", () => {
    openWindows.forEach((record, id) => {
      const windowElement = document.getElementById(id);
      if (windowElement && !windowElement.hidden) minimizeWindow(windowElement);
    });
  });
  document.addEventListener("pointerdown", event => {
    if (!startMenu.hidden && !startMenu.contains(event.target) && !startButton.contains(event.target)) closeStartMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !startMenu.hidden) {
      closeStartMenu();
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    }
    if (event.key === "Escape" && activeWindow && activeWindow.id.startsWith("project-detail-")) closeWindow(activeWindow);
  });

  document.querySelector("#contact-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = new FormData(form).get("name").toString().trim();
    document.querySelector("#form-feedback").textContent = `Draft saved in this page, ${name}. No message was sent.`;
    form.reset();
  });

  function updateClock() {
    clock.textContent = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date());
  }
  updateClock();
  window.setInterval(updateClock, 30_000);

  window.setTimeout(() => {
    bootScreen.classList.add("is-done");
    openWindow(document.querySelector("#welcome-window"));
  }, 1350);

  window.addEventListener("resize", () => {
    if (isMobile()) {
      document.querySelectorAll(".window.is-maximized").forEach(windowElement => {
        windowElement.classList.remove("is-maximized");
        const button = windowElement.querySelector(".maximize-control");
        if (button) {
          button.textContent = "□";
          button.setAttribute("aria-label", `Maximize ${getTitle(windowElement)}`);
        }
      });
    }
  });
})();
