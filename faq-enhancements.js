/* JNKVV FAQ search and category filters. Scoped to #faq only. */
(() => {
  const init = () => {
    const section = document.getElementById("faq");
    if (!section) return;
    const search = section.querySelector("#faqSearch");
    const list = section.querySelector("#faqList");
    const results = section.querySelector("#faqResults");
    const empty = section.querySelector("#faqEmpty");
    const filters = [...section.querySelectorAll("[data-faq-filter]")];
    const items = [...list.querySelectorAll("details[data-category]")];
    let activeCategory = "all";

    const update = () => {
      const term = (search.value || "").trim().toLocaleLowerCase();
      let visible = 0;
      items.forEach(item => {
        const categoryMatch = activeCategory === "all" || item.dataset.category === activeCategory;
        const textMatch = !term || item.textContent.toLocaleLowerCase().includes(term);
        const show = categoryMatch && textMatch;
        item.hidden = !show;
        if (!show) item.open = false;
        if (show) visible++;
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
      update();
    }));
    search.addEventListener("input", update);
    update();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
