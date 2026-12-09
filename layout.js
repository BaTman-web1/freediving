(() => {
  "use strict";

  const navItems = [
    ["Главная", "index.html"],
    ["Выезды", "trips.html"],
    ["Направления", "directions.html"],
    ["Тренеры", "trainers.html"],
    ["Обучение", "courses.html"]
  ];

  function createHeader() {
    const header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML = `
      <div class="container header-inner">
        <a class="brand" href="index.html" aria-label="WATERSPACE — главная">
          <span class="brand-mark" aria-hidden="true">≈</span>
          <span class="brand-name">WATERSPACE</span>
        </a>
        <button class="menu-toggle" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="main-nav">
          <span></span><span></span>
        </button>
        <nav class="main-nav" id="main-nav" aria-label="Основная навигация">
          ${navItems.map(([label, href]) => `<a href="${href}">${label}</a>`).join("")}
          <button class="button header-cta" type="button" data-open-application>Записаться</button>
        </nav>
      </div>`;
    document.body.prepend(header);

    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    header.querySelectorAll(".main-nav a").forEach((link) => {
      if (link.getAttribute("href") === currentPage) link.setAttribute("aria-current", "page");
    });

    const mobileCta = document.createElement("button");
    mobileCta.className = "button nav-mobile-cta";
    mobileCta.type = "button";
    mobileCta.dataset.openApplication = "";
    mobileCta.textContent = "Записаться";
    header.querySelector(".main-nav").append(mobileCta);

    return header;
  }

  function createFooter() {
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">≈</span><span class="brand-name">WATERSPACE</span></a>
            <p>Школа фридайвинга. Учимся быть свободнее под водой — безопасно, осознанно и в своём темпе.</p>
          </div>
          <div>
            <h2 class="footer-title">Разделы</h2>
            <nav class="footer-links" aria-label="Навигация в подвале">
              ${navItems.map(([label, href]) => `<a href="${href}">${label}</a>`).join("")}
            </nav>
          </div>
          <div>
            <h2 class="footer-title">Связаться</h2>
            <div class="footer-links">
              <a href="https://t.me/" target="_blank" rel="noopener noreferrer">Telegram</a>
              <a href="https://instagram.com/" target="_blank" rel="noopener noreferrer">Социальные сети</a>
              <button class="text-link" type="button" data-open-application>Оставить заявку</button>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© <span data-current-year></span> WATERSPACE. Все права защищены.</span>
          <span>Дышите глубже. Ныряйте осознанно.</span>
        </div>
      </div>`;
    document.body.append(footer);
    footer.querySelector("[data-current-year]").textContent = new Date().getFullYear();
  }

  function createApplicationModal() {
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "application-modal";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="modal-backdrop" data-close-application></div>
      <section class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-description">
        <button class="modal-close" type="button" aria-label="Закрыть окно" data-close-application>×</button>
        <h2 id="modal-title">Сделаем первый вдох</h2>
        <p id="modal-description">Оставьте контакты — обсудим подходящий курс или выезд.</p>
        <form class="modal-form" data-application-form>
          <div class="field"><label for="modal-name">Имя</label><input id="modal-name" name="name" autocomplete="name" placeholder="Как к вам обращаться?" required></div>
          <div class="field"><label for="modal-contact">Телефон или Telegram</label><input id="modal-contact" name="contact" autocomplete="tel" placeholder="+7 или @username" required></div>
          <div class="field">
            <label for="modal-direction">Направление</label>
            <select id="modal-direction" name="direction" required>
              <option value="" selected disabled>Выберите направление</option>
              <option>Курс фридайвинга</option><option>Тренировка в бассейне</option><option>Выезд</option><option>Индивидуальное занятие</option>
            </select>
          </div>
          <button class="button" type="submit">Отправить заявку</button>
          <p class="form-status" role="status" aria-live="polite"></p>
          <p class="form-note">Отправка заявок появится после подключения сервиса обработки формы.</p>
        </form>
      </section>`;
    document.body.append(modal);
    return modal;
  }

  function init() {
    const header = createHeader();
    createFooter();
    const modal = createApplicationModal();
    const menuButton = header.querySelector(".menu-toggle");
    const nav = header.querySelector(".main-nav");
    let previousFocus = null;

    function closeMenu() {
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Открыть меню");
      document.body.classList.remove("menu-open");
    }

    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Открыть меню" : "Закрыть меню");
      nav.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });

    function openModal() {
      previousFocus = document.activeElement;
      closeMenu();
      modal.hidden = false;
      document.body.classList.add("modal-open");
      modal.querySelector("#modal-name").focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    }

    document.addEventListener("click", (event) => {
      const openButton = event.target.closest("[data-open-application]");
      if (openButton) openModal();
      if (event.target.closest("[data-close-application]")) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        if (!modal.hidden) closeModal();
      }
    });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const target = document.querySelector(anchor.getAttribute("href"));
        if (target) {
          event.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    document.querySelectorAll("[data-application-form]").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        form.querySelector(".form-status").textContent = "Форма пока не подключена к отправке. Пожалуйста, свяжитесь с нами напрямую.";
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
