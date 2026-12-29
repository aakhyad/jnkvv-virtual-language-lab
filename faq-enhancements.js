/* JNKVV FAQ: show five popular questions first; reveal all 40 on demand. */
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
    const actions = section.querySelector("#faqViewActions");
    let activeCategory = "all";
    let showAll = false;

    const popularTerms = [
      "What is the JNKVV Virtual Language Laboratory?",
      "Who can use the language laboratory?",
      "How do I register as a student?",
      "How do I move to the next activity?",
      "How do I improve my speaking fluency?"
    ];
    const findPopular = term => items.find(item =>
      item.querySelector(":scope > summary")?.textContent.trim().toLowerCase() === term.toLowerCase()
    );
    const popularItems = popularTerms.map(findPopular).filter(Boolean);
    const popular = document.createElement("div");
    popular.className = "faq-popular-list";
    popular.setAttribute("aria-label", "Popular questions");
    popular.innerHTML = "<h3 class='faq-popular-heading'>Popular Questions</h3>";
    popularItems.forEach(item => popular.appendChild(item.cloneNode(true)));
    list.parentNode.insertBefore(popular, list);

    const viewButton = document.createElement("button");
    viewButton.type = "button";
    viewButton.className = "faq-view-all";
    viewButton.textContent = "View all FAQs ↓";
    viewButton.setAttribute("aria-expanded", "false");
    actions.appendChild(viewButton);

    const showLess = document.createElement("button");
    showLess.type = "button";
    showLess.className = "faq-text-action";
    showLess.textContent = "Show Less ↑";
    showLess.hidden = true;
    actions.appendChild(showLess);

    const closeAnswers = () => {
      categories.forEach(category => {
        category.open = false;
        category.querySelectorAll("details[data-category]").forEach(q => q.open = false);
      });
      popular.querySelectorAll("details").forEach(q => q.open = false);
    };

    const update = () => {
      const term = (search.value || "").trim().toLocaleLowerCase();
      const filtered = Boolean(term) || activeCategory !== "all";
      let visible = 0;

      popular.hidden = filtered || showAll;
      list.hidden = !filtered && !showAll;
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
        category.hidden = categoryVisible === 0 || (!filtered && !showAll);
        if ((filtered || showAll) && categoryVisible) category.open = true;
        if (!categoryVisible) category.open = false;
      });

      const shown = filtered ? visible : (showAll ? visible : popularItems.length);
      results.textContent = filtered
        ? `Showing ${visible} matching questions`
        : `Showing ${shown} of ${items.length} questions`;
      empty.hidden = visible !== 0 || (!filtered && !showAll);
      if (filtered && visible === 0) list.hidden = false;
      viewButton.hidden = filtered || showAll;
      showLess.hidden = filtered || !showAll;
      viewButton.setAttribute("aria-expanded", showAll ? "true" : "false");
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

    viewButton.addEventListener("click", () => {
      showAll = true;
      update();
    });

    showLess.addEventListener("click", () => {
      showAll = false;
      activeCategory = "all";
      search.value = "";
      filters.forEach(filter => {
        const selected = filter.dataset.faqFilter === "all";
        filter.classList.toggle("is-active", selected);
        filter.setAttribute("aria-pressed", selected ? "true" : "false");
      });
      closeAnswers();
      update();
    });

    // The outer FAQ panel stays open to show the five popular questions.
    // Students can still collapse it using the section heading.
    update();
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
