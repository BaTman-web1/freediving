(() => {
  "use strict";
  const endpoint = "https://script.google.com/macros/s/AKfycbzO2LFPnsdEVZiyLmc0myHw36jYsboy3umGzPKBOujmARsqN7Lj3gFXXJTMJohUVq8/exec";

  function getVisitorId() {
    let id = localStorage.getItem("visitorId");
    if (!id) {
      id = globalThis.crypto?.randomUUID?.() || `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem("visitorId", id);
    }
    return id;
  }

  function getDevice() {
    const ua = navigator.userAgent;
    if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "Планшет";
    if (navigator.userAgentData?.mobile || /Mobi|Android|iPhone|iPod/i.test(ua)) return "Мобильный";
    return "ПК";
  }

  function countryFromTimeZone() {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const countryByZone = [
      [/^(Europe\/Moscow|Europe\/Kaliningrad|Europe\/Samara|Europe\/Kirov|Europe\/Volgograd|Europe\/Astrakhan|Europe\/Saratov|Asia\/Yekaterinburg|Asia\/Omsk|Asia\/Novosibirsk|Asia\/Krasnoyarsk|Asia\/Irkutsk|Asia\/Yakutsk|Asia\/Vladivostok|Asia\/Sakhalin|Asia\/Magadan|Asia\/Kamchatka|Asia\/Anadyr)/, "Россия"],
      [/^Asia\/Almaty|^Asia\/Qyzylorda|^Asia\/Qostanay|^Asia\/Aqtau|^Asia\/Aqtobe|^Asia\/Atyrau|^Asia\/Oral|^Asia\/Astana/, "Казахстан"],
      [/^Asia\/Bishkek/, "Кыргызстан"], [/^Asia\/Tashkent|^Asia\/Samarkand/, "Узбекистан"],
      [/^Asia\/Shanghai|^Asia\/Urumqi/, "Китай"], [/^Asia\/Tokyo/, "Япония"], [/^Asia\/Seoul/, "Южная Корея"],
      [/^Europe\/London/, "Великобритания"], [/^Europe\/Paris|^Europe\/Berlin|^Europe\/Rome|^Europe\/Madrid|^Europe\/Amsterdam|^Europe\/Brussels/, "Европа"],
      [/^America\//, "Америка"], [/^Australia\//, "Австралия"], [/^Asia\//, "Азия"], [/^Europe\//, "Европа"]
    ];
    return countryByZone.find(([pattern]) => pattern.test(zone))?.[1] || "Не определена";
  }

  async function sendVisit() {
    const page = location.pathname.split("/").filter(Boolean).pop() || "index.html";
    const device = getDevice();
    const visitorId = getVisitorId();
    let country = localStorage.getItem("visitorCountry");
    if (!country) {
      try {
        const response = await Promise.race([
          fetch("https://ipapi.co/json/", { cache: "no-store" }),
          new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 3500))
        ]);
        if (response.ok) {
          const info = await response.json();
          country = info.country_name || info.country || "";
        }
      } catch (_) { /* use timezone fallback */ }
      country ||= countryFromTimeZone();
      localStorage.setItem("visitorCountry", country);
    }
    const body = JSON.stringify({ type: "visit", page, device, country, visitorId });
    const payload = new Blob([body], { type: "text/plain;charset=utf-8" });
    if (navigator.sendBeacon && navigator.sendBeacon(endpoint, payload)) return;
    fetch(endpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body, keepalive: true }).catch(() => {});
  }

  function field(form, ...names) {
    for (const name of names) {
      const element = form.elements.namedItem(name);
      if (element && typeof element.value === "string" && element.value.trim()) return element.value.trim();
    }
    return "";
  }

  function pageDirection() {
    const path = location.pathname.toLowerCase();
    if (path.includes("xwater")) return "X Water";
    if (path.includes("philippines")) return "Philippines";
    if (path.includes("dahab")) return "Dahab";
    if (path.includes("a30")) return "A30";
    return "Не указано";
  }

  function setStatus(form, message, isError = false) {
    let status = form.querySelector("[data-request-status]") || form.querySelector(".form-note, #fMsg");
    if (!status) {
      status = document.createElement("p");
      status.dataset.requestStatus = "true";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      status.style.cssText = "margin:12px 0 0;font-size:14px;line-height:1.5";
      form.append(status);
    }
    status.textContent = message;
    status.style.color = isError ? "#ff7373" : "#8cecff";
  }

  function validContact(value) {
    if (/^@[A-Za-z0-9_]{5,32}$/.test(value)) return true;
    const digits = value.replace(/\D/g, "");
    return /^(?:\+7|7|8|\+)/.test(value) && /^\+?[\d\s()-]+$/.test(value) && digits.length >= 10 && digits.length <= 15;
  }

  document.querySelectorAll("form").forEach(form => {
    const nameInput = form.elements.namedItem("name") || form.querySelector("#fName, #request-name, #departure-name");
    const contactInput = form.elements.namedItem("contact") || form.querySelector("#fContact, #request-contact, #departure-contact");
    if (!nameInput || !contactInput) return;

    form.addEventListener("submit", async event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      const name = nameInput.value.trim();
      const contact = contactInput.value.trim();
      const selectedPlan = field(form, "plan");
      const baseDirection = field(form, "direction", "destination", "trip") || pageDirection();
      const direction = selectedPlan ? `${baseDirection} — ${selectedPlan}` : baseDirection;
      if (!name) {
        setStatus(form, "Введите имя.", true);
        nameInput.focus();
        return;
      }
      if (!validContact(contact)) {
        setStatus(form, "Введите корректный телефон или имя пользователя Telegram.", true);
        contactInput.focus();
        return;
      }
      const submit = form.querySelector('[type="submit"]');
      if (submit) submit.disabled = true;
      setStatus(form, "Отправляем заявку…");
      try {
        await fetch(endpoint, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ name, contact, direction }),
          keepalive: true
        });
        form.reset();
        setStatus(form, "Заявка отправлена! Мы свяжемся с вами в ближайшее время");
      } catch (_) {
        setStatus(form, "Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.", true);
      } finally {
        if (submit) submit.disabled = false;
      }
    }, true);
  });

  sendVisit();
})();


