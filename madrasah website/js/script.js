// মোবাইল নেভিগেশন এবং বর্তমান পেজের সক্রিয় লিংক।
const menuToggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".main-nav");

if (menuToggle && menu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন");
  });

  const currentPage = location.pathname.split("/").pop() || "index.html";
  menu.querySelectorAll("a").forEach((link) => {
    const isCurrentPage = link.getAttribute("href") === currentPage;
    link.classList.toggle("active", isCurrentPage);
    if (isCurrentPage) link.setAttribute("aria-current", "page");
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// মাদ্রাসার প্রকৃত যোগাযোগের তথ্য এখানে বসান।
const quickContactPhone = "";
const quickContactFacebook = "";

// নিচের ডানদিকের দ্রুত যোগাযোগ বাটন।
const phoneForLinks = quickContactPhone.trim().replace(/[^\d+]/g, "");
const validPhone = /^\+?\d{7,15}$/.test(phoneForLinks);
const whatsappNumber = phoneForLinks.replace(/\D/g, "");
let facebookUrl = "";

try {
  const parsedFacebookUrl = new URL(quickContactFacebook);
  if (
    parsedFacebookUrl.protocol === "https:" &&
    (parsedFacebookUrl.hostname === "facebook.com" ||
      parsedFacebookUrl.hostname.endsWith(".facebook.com"))
  ) {
    facebookUrl = parsedFacebookUrl.href;
  }
} catch {
  // লিংক সেট না করা থাকলে Facebook বাটন নিষ্ক্রিয় থাকবে।
}

const quickContact = document.createElement("aside");
quickContact.className = "quick-contact";
quickContact.innerHTML = `
  <div class="quick-contact-links" id="quick-contact-links" aria-hidden="true">
    <a class="quick-contact-link" data-contact="whatsapp" aria-label="WhatsApp-এ যোগাযোগ করুন">
      <img src="assets/images/gallery/whatsapp.png" alt="">
      <span>WhatsApp</span>
    </a>
    <a class="quick-contact-link" data-contact="facebook" aria-label="Facebook পেজ খুলুন" target="_blank" rel="noopener noreferrer">
      <img src="assets/images/gallery/facebook.png" alt="">
      <span>Facebook</span>
    </a>
    <a class="quick-contact-link" data-contact="call" aria-label="ফোন করুন">
      <img src="assets/images/gallery/phone-call.png" alt="">
      <span>ফোন করুন</span>
    </a>
  </div>
  <button class="quick-contact-toggle" type="button" aria-expanded="false" aria-controls="quick-contact-links" aria-label="যোগাযোগের অপশন দেখুন">
    <img class="quick-contact-toggle-icon" src="assets/images/gallery/phone-call.png" alt="">
  </button>
`;
document.body.append(quickContact);

const quickContactLinks = quickContact.querySelector(".quick-contact-links");
const quickContactToggle = quickContact.querySelector(".quick-contact-toggle");
const setContactLink = (selector, href, unavailableLabel) => {
  const link = quickContact.querySelector(selector);
  if (href) {
    link.href = href;
  } else {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
    link.title = unavailableLabel;
    link.classList.add("is-unavailable");
    link.tabIndex = -1;
  }
};

setContactLink(
  '[data-contact="whatsapp"]',
  validPhone ? `https://wa.me/${whatsappNumber}` : "",
  "WhatsApp নম্বর যোগ করুন",
);
setContactLink('[data-contact="facebook"]', facebookUrl, "Facebook পেজের লিংক যোগ করুন");
setContactLink(
  '[data-contact="call"]',
  validPhone ? `tel:${phoneForLinks}` : "",
  "ফোন নম্বর যোগ করুন",
);

quickContactToggle.addEventListener("click", () => {
  const isOpen = quickContactToggle.getAttribute("aria-expanded") !== "true";
  quickContactToggle.setAttribute("aria-expanded", String(isOpen));
  quickContactToggle.setAttribute(
    "aria-label",
    isOpen ? "যোগাযোগের অপশন লুকান" : "যোগাযোগের অপশন দেখুন",
  );
  quickContactLinks.setAttribute("aria-hidden", String(!isOpen));
  quickContact.classList.toggle("open", isOpen);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && quickContact.classList.contains("open")) {
    quickContact.classList.remove("open");
    quickContactToggle.setAttribute("aria-expanded", "false");
    quickContactToggle.setAttribute("aria-label", "যোগাযোগের অপশন দেখুন");
    quickContactLinks.setAttribute("aria-hidden", "true");
    quickContactToggle.focus();
  }
});

// স্ক্রিনে আসার সময় কনটেন্টে প্রবেশ অ্যানিমেশন দেখানো।
const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("visible"));
}

// FAQ-তে একবারে একটি উত্তর খোলা রাখা।
document.querySelectorAll(".faq-item button").forEach((button) => {
  button.addEventListener("click", () => {
    const item = button.closest(".faq-item");
    const wasOpen = item.classList.contains("open");

    document.querySelectorAll(".faq-item").forEach((faqItem) => {
      faqItem.classList.remove("open");
      faqItem.querySelector("button").setAttribute("aria-expanded", "false");
      faqItem.querySelector("b").textContent = "+";
    });

    if (!wasOpen) {
      item.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      button.querySelector("b").textContent = "−";
    }
  });
});

// গ্যালারির ছবিকে পূর্ণ আকারে দেখানো এবং Escape/বাইরে ক্লিকে বন্ধ করা।
const lightbox = document.querySelector(".lightbox");
if (lightbox) {
  const lightboxImage = lightbox.querySelector("img");
  const closeButton = lightbox.querySelector(".lightbox-close");
  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll(".gallery-item[data-full]").forEach((item) => {
    item.addEventListener("click", () => {
      lightboxImage.src = item.dataset.full;
      lightboxImage.alt = item.querySelector("img").alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      closeButton.focus();
    });
  });

  closeButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
  });
}

// কপি, নোটিশ ও ভিডিওর জন্য সাময়িক বার্তা।
const toast = document.querySelector(".toast");
let toastTimer;
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      showToast("নম্বরটি কপি হয়েছে");
    } catch {
      showToast("নম্বরটি কপি করা যায়নি");
    }
  });
});

document.querySelectorAll(".notice-detail").forEach((button) => {
  button.addEventListener("click", () => showToast("নোটিশের পূর্ণ বিবরণ এখানে প্রদর্শনের ব্যবস্থা করুন"));
});

document.querySelectorAll(".video-card").forEach((button) => {
  button.addEventListener("click", () => showToast("ভিডিও লিংক যুক্ত করুন"));
});

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = new Date().getFullYear();
