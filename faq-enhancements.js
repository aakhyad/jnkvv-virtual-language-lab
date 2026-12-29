/* JNKVV FAQ: compact drawer, collapsible categories, searchable questions. */
(() => {
  const init = () => {
    const section = document.getElementById("faq");
    if (!section) return;
    const drawer = section.querySelector(".faq-drawer");
    const search = section.querySelector("#faqSearch");
    const list = section.querySelector("#faqList");
    const results = section.querySelector("#faqResults");
    const empty = section.querySelector("#faqEmpty");
    const filters = [...section.querySelectorAll("[data-faq-filter]")];
    const categories = [...list.querySelectorAll("details.faq-category")];
    const items = [...list.querySelectorAll("details[data-category]")];
    const collapseAll = section.querySelector("#faqCollapseAll");
    const expandAll = section.querySelector("#faqExpandAll");
    let activeCategory = "all";

    const update = () => {
      const term = (search.value || "").trim().toLocaleLowerCase();
      let visible = 0;
      categories.forEach(category => {
        const questions = [...category.querySelectorAll("details[data-category]")];
        let categoryVisible = 0;
        questions.forEach(item => {
          const categoryMatch = activeCategory === "all" || item.dataset.category === activeCategory;
          const textMatch = !term || item.textContent.toLocaleLowerCase().includes(term);
          const show = categoryMatch && textMatch;
          item.hidden = !show;
          if (!show) item.open = false;
          if (show) { visible++; categoryVisible++; }
        });
        category.hidden = categoryVisible === 0;
        if (term && categoryVisible) category.open = true;
        if (!term && activeCategory !== "all" && categoryVisible) category.open = true;
        if (!categoryVisible) category.open = false;
      });
      results.textContent = `Showing ${visible} of ${items.length} questions`;
      empty.hidden = visible !== 0;
      list.hidden = visible === 0;
    };

    filters.forEach(button => button.addEventListener("click", () => {
      activeCategory = button.dataset.faqFilter || "all";
      filters.forEach(filter => {
        const selected = filter === button;
        filter.classList.toggle("is-active", selected);
        filter.setAttribute("aria-pressed", selected ? "true" : "false");
      });
      if (activeCategory !== "all") drawer.open = true;
      update();
    }));
    search.addEventListener("input", () => { if (search.value.trim()) drawer.open = true; update(); });
    collapseAll?.addEventListener("click", () => { categories.forEach(c => { c.open = false; c.querySelectorAll("details[data-category]").forEach(q => q.open = false); }); });
    expandAll?.addEventListener("click", () => { categories.forEach(c => { if (!c.hidden) c.open = true; }); });
    drawer.addEventListener("toggle", () => { if (!drawer.open) categories.forEach(c => { c.open = false; c.querySelectorAll("details[data-category]").forEach(q => q.open = false); }); });
    update();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
