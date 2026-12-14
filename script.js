document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector("header");
  const navLinks = document.querySelectorAll('header nav a[href^="#"]');
  const sections = document.querySelectorAll("section[id]");
  const heroBtn = document.querySelector('.hero .btn[href^="#"]');
  const roomCards = document.querySelectorAll(".room-card");
  const form = document.querySelector("#ariza form");
  const ismInput = document.querySelector("#ism");
  const telefonInput = document.querySelector("#telefon");
  const fakultetInput = document.querySelector("#fakultet");
  const xonaSelect = document.querySelector("#xona");

  // 1. Silliq scroll funksiyasi (sticky header hisobga olingan holda)
  function scrollToTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;

    const headerHeight = header ? header.offsetHeight : 0;
    const targetPosition =
      target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: "smooth",
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const href = link.getAttribute("href");
      scrollToTarget(href);
    });
  });

  if (heroBtn) {
    heroBtn.addEventListener("click", (e) => {
      e.preventDefault();
      scrollToTarget(heroBtn.getAttribute("href"));
    });
  }

  // 2. Scroll paytida faol menyu bandini belgilash
  function updateActiveNavLink() {
    const scrollPos = window.scrollY + (header ? header.offsetHeight + 80 : 140);

    let currentSectionId = "";
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentSectionId = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${currentSectionId}`;
      if (isMatch) {
        link.style.backgroundColor = "#f59e0b";
        link.style.color = "#0b1d3a";
      } else {
        link.style.backgroundColor = "";
        link.style.color = "";
      }
    });
  }

  window.addEventListener("scroll", updateActiveNavLink, { passive: true });
  updateActiveNavLink();

  // 3. Xona kartochkasini bosganda formadagi xona turini avtomatik tanlash
  roomCards.forEach((card, index) => {
    card.style.cursor = "pointer";
    card.addEventListener("click", () => {
      const roomValue = String(index + 2); // 2, 3, 4
      if (xonaSelect) {
        xonaSelect.value = roomValue;
        xonaSelect.style.borderColor = "#f59e0b";
        setTimeout(() => {
          xonaSelect.style.borderColor = "";
        }, 1200);
      }
      scrollToTarget("#ariza");
      setTimeout(() => {
        if (ismInput) ismInput.focus();
      }, 500);
    });
  });

  // 4. Telefon raqamni +998 XX XXX XX XX formatida tartiblash
  if (telefonInput) {
    telefonInput.addEventListener("input", () => {
      let digits = telefonInput.value.replace(/\D/g, "");

      if (digits.startsWith("998")) {
        digits = digits.slice(3);
      }
      digits = digits.slice(0, 9);

      let formatted = "+998";
      if (digits.length > 0) formatted += " " + digits.slice(0, 2);
      if (digits.length > 2) formatted += " " + digits.slice(2, 5);
      if (digits.length > 5) formatted += " " + digits.slice(5, 7);
      if (digits.length > 7) formatted += " " + digits.slice(7, 9);

      telefonInput.value = formatted;
    });
  }

  // 5. Xabar ko'rsatish elementi yaratish
  const statusBox = document.createElement("div");
  statusBox.id = "form-status-message";
  statusBox.style.cssText = `
    display: none;
    margin-top: 1.25rem;
    padding: 1rem 1.25rem;
    border-radius: 8px;
    font-weight: 600;
    font-size: 0.95rem;
    line-height: 1.5;
  `;

  if (form) {
    form.appendChild(statusBox);

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const ism = ismInput ? ismInput.value.trim() : "";
      const telefon = telefonInput ? telefonInput.value.trim() : "";
      const fakultet = fakultetInput ? fakultetInput.value.trim() : "";
      const xonaVal = xonaSelect ? xonaSelect.value : "2";
      const xonaText =
        xonaSelect && xonaSelect.selectedOptions[0]
          ? xonaSelect.selectedOptions[0].textContent.trim()
          : `${xonaVal} kishilik xona`;

      const phoneDigitsOnly = telefon.replace(/\D/g, "");

      if (ism.length < 3) {
        showMessage(
          "error",
          "Iltimos, F.I.SH. ni to'liq kiriting (kamida 3 ta belgi)."
        );
        ismInput?.focus();
        return;
      }

      if (phoneDigitsOnly.length < 12) {
        showMessage(
          "error",
          "Iltimos, telefon raqamni to'liq kiriting (+998 XX XXX XX XX)."
        );
        telefonInput?.focus();
        return;
      }

      if (fakultet.length < 2) {
        showMessage("error", "Iltimos, fakultet va kursingizni kiriting.");
        fakultetInput?.focus();
        return;
      }

      // Arizani localStorage ga saqlash
      const application = {
        id: "TTJ-" + Date.now().toString().slice(-6),
        ism,
        telefon,
        fakultet,
        xona: xonaText,
        sana: new Date().toLocaleString("uz-UZ"),
      };

      const savedApps = JSON.parse(
        localStorage.getItem("kokand_ttj_applications") || "[]"
      );
      savedApps.push(application);
      localStorage.setItem(
        "kokand_ttj_applications",
        JSON.stringify(savedApps)
      );

      showMessage(
        "success",
        `Arizangiz qabul qilindi! Ariza raqami: #${application.id}. ` +
          `${ism} (${fakultet}) — ${xonaText} bo'yicha ma'muriyat tez orada ${telefon} raqamiga bog'lanadi.`
      );

      form.reset();
    });
  }

  function showMessage(type, message) {
    if (type === "success") {
      statusBox.style.backgroundColor = "#fef3c7";
      statusBox.style.color = "#0b1d3a";
      statusBox.style.border = "2px solid #f59e0b";
    } else {
      statusBox.style.backgroundColor = "#fee2e2";
      statusBox.style.color = "#991b1b";
      statusBox.style.border = "2px solid #ef4444";
    }
    statusBox.textContent = message;
    statusBox.style.display = "block";
    statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
});