// ==============================
// PROJECT MANAGEMENT JS (Clean Build)
// ==============================
document.addEventListener("DOMContentLoaded", () => {
  // --- Cached DOM Elements ---
  const visibleContainer = document.getElementById("visible-projects-container");
  const hiddenContainer = document.getElementById("hidden-projects-container");
  const loadMoreButton = document.getElementById("load-more-button");
  const filterButtons = document.querySelectorAll("#filter-buttons button");
  const mobileMenu = document.getElementById("mobile-menu");

  // --- Global State ---
  let projects = [];
  let currentFilter = "all";

  // --- SVG Icon Definitions ---
  const icons = {
    terminal: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="17" y2="17"/></svg>`,
    code: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    user: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    "graduation-cap": `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.42 10.98V17H4V7l8.71 4.35a2 2 0 0 0 1.91 0L21.42 10.98z"/><path d="M14 11V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7"/></svg>`,
    mail: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    github: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.6c3.25 0 6.8-.9 6.8-7.3A5.5 5.5 0 0 0 20 6.3a5.5 5.5 0 0 0 .1-2.2c-.7-2.2-2.3-3.1-4-3.1-1.6 0-3.3 1-4.3 2.7-1-.6-2.5-1.1-4-1.1-1.5 0-3 .5-4 1.1C6.7 3.9 5 4.8 4.3 7c.1.7 0 1.5.1 2.2a5.5 5.5 0 0 0 1.2 3.6c-3.25.9-4.8 2.5-4.8 7.3v4"/><circle cx="12" cy="12" r="10"/></svg>`,
    "file-text": `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>`,
    externalLink: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>`
  };

  // --- Icon Renderer ---
  function renderIcons() {
    const iconElements = document.querySelectorAll("[data-icon]");
    iconElements.forEach((el) => {
      const name = el.getAttribute("data-icon");
      if (icons[name]) {
        el.innerHTML = icons[name];
        el.removeAttribute("data-icon");
      }
    });
  }

  // --- Mobile Menu Toggle ---
  function toggleMenu() {
    mobileMenu.classList.toggle("hidden");
  }
  window.toggleMenu = toggleMenu; // expose for onclick in HTML

  // --- Fetch Projects from API ---
  async function fetchProjects() {
    try {
      const res = await fetch("https://project-management-mdb.onrender.com/api/v1/projects");
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      projects = data.data;
      renderProjects();
    } catch (err) {
      console.error("Error fetching projects:", err);
      visibleContainer.innerHTML = `
        <div class="col-span-full text-center p-12 bg-secondary-bg rounded-xl border border-red-500/50 text-red-400 font-mono text-xl shadow-lg">
          <p>_ERROR_FAILED_TO_LOAD_PROJECTS_</p>
          <p class="text-sm text-highlight mt-2">Check console for details or try refreshing.</p>
        </div>`;
      loadMoreButton.classList.add("hidden");
    }
  }

  // --- Render Projects ---
  function renderProjects() {
    visibleContainer.innerHTML = "";
    hiddenContainer.innerHTML = "";

    projects.forEach((project, index) => {
      const {
        title = "Untitled Project",
        description = "No description available.",
        category = "",
        tech = [],
        imageLink = null,
        liveLink = null,
        codeLink = null,
        likesCount = 0,
        viewCount = 0,
        createdAt = null
      } = project;

      const techs = Array.isArray(tech)
        ? tech
        : tech.split(" ").filter(Boolean);

      const createdDate = createdAt
        ? new Date(createdAt).toLocaleDateString()
        : "Unknown";

      const card = document.createElement("div");
      card.className =
        "project-card bg-secondary-bg rounded-xl shadow-2xl p-6 border-2 border-gray-800 border-t-4 border-t-accent transition duration-300 hover:scale-[1.03] hover:border-accent";
      card.dataset.category = category;

      card.innerHTML = `
        <div class="h-40 bg-primary-bg rounded-lg mb-5 flex items-center justify-center text-accent/70 border-2 border-dashed border-accent/40">
          ${
            imageLink
              ? `<img src="${imageLink}" alt="${title}" class="object-cover h-full w-full rounded-lg" onerror="this.onerror=null; this.src='https://placehold.co/400x160/1E1E1E/F59E0B?text=PROJECT_IMAGE';">`
              : "<span>_NO_IMAGE_</span>"
          }
        </div>
        <h3 class="text-2xl font-semibold text-accent mb-2">${title}</h3>
        <p class="text-highlight text-sm mb-2">${description}</p>
        <p class="text-xs text-gray-400 mb-4">Created: ${createdDate} | Likes: ${likesCount} | Views: ${viewCount}</p>
        <div class="flex flex-wrap gap-2 mb-4">
          ${techs
            .map(
              (t) =>
                `<span class="bg-gray-800 text-accent text-xs px-3 py-1 rounded-full border border-accent/50">${t}</span>`
            )
            .join("")}
        </div>
        <div class="flex space-x-4 pt-2">
          ${
            liveLink
              ? `<a href="${liveLink}" target="_blank" class="text-accent hover:text-white flex items-center space-x-1 font-medium">
                  <span data-icon="externalLink" class="w-5 h-5"></span><span>Live</span></a>`
              : ""
          }
          ${
            codeLink
              ? `<a href="${codeLink}" target="_blank" class="text-highlight hover:text-accent flex items-center space-x-1 font-medium">
                  <span data-icon="github" class="w-5 h-5"></span><span>Code</span></a>`
              : ""
          }
        </div>
      `;

      if (index < 3) visibleContainer.appendChild(card);
      else hiddenContainer.appendChild(card);
    });

    renderIcons();
    applyFilter(currentFilter);
  }

  // --- Load More Button ---
  function loadMoreProjects() {
    hiddenContainer.classList.remove("hidden");
    loadMoreButton.classList.add("hidden");
  }
  window.loadMoreProjects = loadMoreProjects; // expose for onclick in HTML

  // --- Project Filtering ---
  function applyFilter(category, button = null) {
    currentFilter = category;

    // Update button styles
    filterButtons.forEach((btn) => {
      btn.classList.remove("bg-accent", "text-primary-bg", "shadow-lg");
      btn.classList.add(
        "bg-gray-800",
        "text-highlight",
        "hover:bg-accent",
        "hover:text-primary-bg"
      );
    });
    if (button) {
      button.classList.remove(
        "bg-gray-800",
        "text-highlight",
        "hover:bg-accent",
        "hover:text-primary-bg"
      );
      button.classList.add("bg-accent", "text-primary-bg", "shadow-lg");
    }

    const projectCards = document.querySelectorAll(".project-card");

    if (category === "all") {
      // Show first 3 in visible, keep hiddenContainer hidden
      projectCards.forEach((card) => (card.style.display = "block"));

      if (hiddenContainer.children.length > 0) {
        loadMoreButton.classList.remove("hidden");
        hiddenContainer.classList.add("hidden");
      } else {
        loadMoreButton.classList.add("hidden");
      }
    } else {
      // Show only matching category
      hiddenContainer.classList.remove("hidden");
      loadMoreButton.classList.add("hidden");

      projectCards.forEach((card) => {
        const categories = card.dataset.category.split(" ");
        card.style.display = categories.includes(category) ? "block" : "none";
      });
    }
  }
  window.filterProjects = applyFilter; // expose for onclick in HTML

  // --- Init ---
  renderIcons();
  fetchProjects();
});
