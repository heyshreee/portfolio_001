tailwind.config = {
  theme: {
    extend: {
      colors: {
        // DARK THEME PALETTE (Hacker/Terminal Look)
        "primary-bg": "#121212", // Deep Charcoal Black
        "secondary-bg": "#1E1E1E", // Slightly lighter card background
        accent: "#F59E0B", // Amber/Gold accent
        highlight: "#D1D5DB", // Light Gray text
        "text-primary": "#FFFFFF", // White main text
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
};

// --- JavaScript for Mobile Menu Toggle ---
function toggleMenu() {
  const menu = document.getElementById("mobile-menu");
  menu.classList.toggle("hidden");
}

// --- JavaScript for Load More Projects ---
function loadMoreProjects() {
  const hiddenContainer = document.getElementById("hidden-projects-container");
  const loadButton = document.getElementById("load-more-button");

  // Remove 'hidden' class to show the extra projects
  hiddenContainer.classList.remove("hidden");

  // Hide the 'Load More' button
  loadButton.classList.add("hidden");
}

// --- JavaScript for Project Filtering ---
function filterProjects(category, button) {
  const allProjects = document.querySelectorAll(".project-card");
  const loadButton = document.getElementById("load-more-button");
  const hiddenContainer = document.getElementById("hidden-projects-container");
  const filterButtons = document.querySelectorAll("#filter-buttons button");

  // 1. Set active state on the filter button
  filterButtons.forEach((btn) => {
    btn.classList.remove("bg-accent", "text-primary-bg", "shadow-lg");
    btn.classList.add("bg-gray-800", "text-highlight");
  });
  button.classList.remove("bg-gray-800", "text-highlight");
  button.classList.add("bg-accent", "text-primary-bg", "shadow-lg");

  // 2. Filter logic
  if (category === "all") {
    // Show the first 3 projects, hide the rest, show the Load More button
    loadButton.classList.remove("hidden");

    allProjects.forEach((card, index) => {
      card.style.display = "block";
      // Re-hide projects 4-6 if they were previously loaded
      if (index >= 3) {
        hiddenContainer.classList.add("hidden");
      }
    });
  } else {
    // Show all matching projects, hide non-matching, hide the Load More button
    loadButton.classList.add("hidden");
    hiddenContainer.classList.remove("hidden"); // Ensure all projects are visible for filtering

    allProjects.forEach((card) => {
      const categories = card.getAttribute("data-category").split(" ");
      if (categories.includes(category)) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  }
}

// --- Icon Definitions (Lucide Icons via inline SVG) ---
const icons = {
  github: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3.25-.42 6.5-2 6.5-7.5 0-1.6-.7-3.2-1.9-4.5 0 0-1 0-2.2 0s-2.2 0-3.2 1.5c-1-.3-2.2-.5-3.5-.5s-2.5.2-3.5.5c-1-1.5-2.2-1.5-3.2-1.5s-2.2 0-2.2 0c-1.2 1.3-1.9 2.9-1.9 4.5 0 5.5 3.25 7.1 6.5 7.5a4.8 4.8 0 0 0-1 3.2v4"/></svg>`,
  externalLink: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>`,
  mail: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.83 1.83 0 0 1-2.06 0L2 7"/></svg>`,
  zap: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M15 2l-6 10h5l-6 10"/></svg>`,
  user: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  graduationCap: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M21.42 10.98V17H4V7l8.71 4.35a2 2 0 0 0 1.91 0L21.42 10.98z"/><path d="M14 11V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7"/></svg>`,
};

document.querySelectorAll("[x-html]").forEach((el) => {
  const iconKey = el.getAttribute("x-html").replace("icons.", "");
  if (icons[iconKey]) {
    el.innerHTML = icons[iconKey];
  }
});


// --- Fetch Projects from API ---
document.addEventListener("DOMContentLoaded", () => {
  fetchProjects();
});

let projects = [];
const visibleContainer = document.getElementById("visible-projects-container");
const hiddenContainer = document.getElementById("hidden-projects-container");

async function fetchProjects() {
  try {
    const res = await fetch("https://project-management-mdb.onrender.com/api/v1/projects"); // update URL if needed
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    projects = await res.json();
    renderProjects();
  } catch (err) {
    console.error("Error fetching projects:", err);
    visibleContainer.innerHTML = `<p class="text-red-500 col-span-full">Failed to load projects. Try again later.</p>`;
  }
}

function renderProjects() {
  visibleContainer.innerHTML = "";
  hiddenContainer.innerHTML = "";

  projects.forEach((project, index) => {
    // Ensure all fields have safe defaults
    const title = project.title || "Untitled Project";
    const description = project.description || "No description available.";
    const categories = project.category || "";
    
    // Ensure techs is always an array
    const techsRaw = project.tech || [];
    const techs = Array.isArray(techsRaw) ? techsRaw : techsRaw.split(" ");

    const liveLink = project.liveLink || null;
    const githubLink = project.codeLink || null;
    const imageSrc = project.imageLink || null;

    const card = document.createElement("div");
    card.className =
      "project-card bg-secondary-bg rounded-xl shadow-xl shadow-gray-900/50 p-6 border-2 border-gray-800 transition transform duration-300 hover:scale-[1.03] hover:border-accent";
    card.dataset.category = categories;

    card.innerHTML = `
      <div class="h-40 bg-gray-900 rounded-lg mb-5 flex items-center justify-center text-highlight text-sm border-2 border-dashed border-gray-700">
        ${imageSrc ? `<img src="${imageSrc}" alt="${title}" class="object-cover h-full w-full rounded-lg">` : '[No Image]'}
      </div>
      <h3 class="text-2xl font-semibold ${categories.includes('cyber') ? 'text-accent' : 'text-white'} mb-2">${title}</h3>
      <p class="text-highlight text-sm mb-4">${description}</p>
      <div class="flex flex-wrap gap-2 mb-4">
        ${techs.map(t => `<span class="bg-gray-800 text-accent text-xs px-3 py-1 rounded-full border border-accent/50">${t}</span>`).join('')}
      </div>
      <div class="flex space-x-4 pt-2">
        ${liveLink ? `<a href="${liveLink}" target="_blank" class="text-accent hover:text-white flex items-center space-x-1 font-medium">See Live</a>` : ''}
        ${githubLink ? `<a href="${githubLink}" target="_blank" class="text-highlight hover:text-accent flex items-center space-x-1 font-medium">Code</a>` : ''}
      </div>
    `;

    // Append to visible or hidden container
    if (index < 3) {
      visibleContainer.appendChild(card);
    } else {
      hiddenContainer.appendChild(card);
    }
  });
}
