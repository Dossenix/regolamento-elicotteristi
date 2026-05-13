const searchInput = document.querySelector("#searchInput");
const clearButton = document.querySelector('[data-action="clear"]');
const printButton = document.querySelector('[data-action="print"]');
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const sections = [...document.querySelectorAll(".regulation-section")];
const navLinks = [...document.querySelectorAll("[data-nav]")];
const noResults = document.querySelector("#noResults");

const originalText = new Map();
sections.forEach((section) => {
  section.querySelectorAll("h2, h3, p, strong, span, em").forEach((node) => {
    if (node.children.length === 0) {
      originalText.set(node, node.textContent);
    }
  });
});

let activeFilter = "all";

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function resetHighlights() {
  originalText.forEach((text, node) => {
    node.textContent = text;
  });
}

function highlightMatches(query) {
  if (!query) {
    return;
  }

  const pattern = new RegExp(`(${escapeRegExp(query)})`, "gi");
  originalText.forEach((text, node) => {
    if (!text.toLowerCase().includes(query.toLowerCase())) {
      return;
    }

    const fragment = document.createDocumentFragment();
    text.split(pattern).forEach((part) => {
      if (!part) {
        return;
      }

      if (part.toLowerCase() === query.toLowerCase()) {
        const mark = document.createElement("mark");
        mark.textContent = part;
        fragment.append(mark);
      } else {
        fragment.append(document.createTextNode(part));
      }
    });

    node.replaceChildren(fragment);
  });
}

function sectionMatches(section, query) {
  const filterMatches = activeFilter === "all" || section.dataset.section === activeFilter;
  const searchMatches = !query || section.textContent.toLowerCase().includes(query);
  return filterMatches && searchMatches;
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  resetHighlights();

  sections.forEach((section) => {
    const visible = sectionMatches(section, query);
    section.classList.toggle("is-hidden", !visible);
    if (visible) {
      visibleCount += 1;
    }
  });

  highlightMatches(query);
  noResults.hidden = visibleCount > 0;
}

function setActiveFilter(filter) {
  activeFilter = filter;
  filterButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.filter === filter);
  });
  applyFilters();

  if (filter !== "all") {
    const target = document.querySelector(`[data-section="${filter}"]`);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setActiveFilter(button.dataset.filter));
});

searchInput.addEventListener("input", applyFilters);

clearButton.addEventListener("click", () => {
  searchInput.value = "";
  setActiveFilter("all");
  searchInput.focus();
});

printButton.addEventListener("click", () => {
  window.print();
});

const observer = new IntersectionObserver(
  (entries) => {
    const visibleEntry = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visibleEntry) {
      return;
    }

    const id = visibleEntry.target.id;
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.nav === id);
    });
  },
  {
    rootMargin: "-25% 0px -60% 0px",
    threshold: [0.15, 0.4, 0.7],
  }
);

sections.forEach((section) => observer.observe(section));
