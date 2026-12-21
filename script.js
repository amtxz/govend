document.addEventListener("DOMContentLoaded", () => {
  const heroScroll = document.querySelector(".hero-scroll");
  const heroCopy = document.querySelector(".hero-copy");
  const heroSides = document.querySelectorAll(".hero-side");
  const heroActions = document.querySelector(".hero-actions");

  const machineOne = document.querySelector(".machine-one");
  const machineTwo = document.querySelector(".machine-two");
  const machineThree = document.querySelector(".machine-three");

  const machines = [machineOne, machineTwo, machineThree].filter(Boolean);
const machineStage = document.querySelector(".machine-stage");

const catalogTargets = {
  single: document.querySelector(
    '.catalog-card[data-machine="single"] .catalog-machine-image'
  ),
  double: document.querySelector(
    '.catalog-card[data-machine="double"] .catalog-machine-image'
  ),
  generic: document.querySelector(
    '.catalog-card[data-machine="generic"] .catalog-machine-image'
  )
};
  let machineLandingData = null;

function calculateMachineLandingData() {
  if (!machineStage) return;

  const stageRect = machineStage.getBoundingClientRect();

  const getData = (machine, target) => {
    if (!machine || !target) return null;

    const targetRect = target.getBoundingClientRect();

    const startCenterX =
      stageRect.left + machine.offsetLeft + machine.offsetWidth / 2;

    const startCenterY =
      stageRect.top + machine.offsetTop + machine.offsetHeight / 2;

    const targetCenterX =
      targetRect.left + targetRect.width / 2;

    const targetCenterY =
      targetRect.top + targetRect.height / 2;

    return {
      x: targetCenterX - startCenterX,
      y: targetCenterY - startCenterY,
      scale: targetRect.width / machine.offsetWidth
    };
  };

  machineLandingData = {
    single: getData(machineOne, catalogTargets.single),
    double: getData(machineTwo, catalogTargets.double),
    generic: getData(machineThree, catalogTargets.generic)
  };
}

function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function lerp(start, end, progress) {
  return start + (end - start) * progress;
}

/* Hero machines are visual only — clicking them does nothing */
machines.forEach((machine) => {
  machine.style.pointerEvents = "none";
  machine.style.cursor = "default";
});
  /* ------------------------------
     HERO MACHINE FLOATING
  ------------------------------ */

  let time = 0;

  function floatMachines() {
  time += 0.016;

  machines.forEach((machine, index) => {
    const speed = 1 + index * 0.18;

    const isMobile = window.innerWidth <= 700;

    const amplitude = isMobile
      ? 12 + index * 2
      : 5 + index * 1.5;

    const floatY = Math.sin(time * speed) * amplitude;

    machine.style.setProperty("--float-y", `${floatY}px`);
  });

  requestAnimationFrame(floatMachines);
}
  floatMachines();


  /* ------------------------------
     HERO SCROLL TRANSITION
  ------------------------------ */

  function updateHeroScroll() {
    if (!heroScroll) return;

    const rect = heroScroll.getBoundingClientRect();
    const totalScrollable = heroScroll.offsetHeight - window.innerHeight;

    let progress = -rect.top / totalScrollable;

    progress = Math.max(0, Math.min(1, progress));

    const fadeProgress = Math.min(progress / 0.55, 1);

    if (heroCopy) {
      heroCopy.style.opacity = 1 - fadeProgress;
      heroCopy.style.transform =
        `translate(-50%, ${-40 * fadeProgress}px)`;
    }

    heroSides.forEach((side) => {
      side.style.opacity = 1 - fadeProgress;
    });

    if (heroActions) {
      heroActions.style.opacity = 1 - fadeProgress;
      heroActions.style.transform =
        `translateX(-50%) translateY(${30 * fadeProgress}px)`;
    }

    /* --------------------------------
   MACHINES TRAVEL INTO THE CATALOG
-------------------------------- */

const landingProgress = clamp((progress - 0.28) / 0.72);

const transitionMachine = (machine, destination) => {
  if (!machine || !destination) return;

  const moveX = lerp(0, destination.x, landingProgress);
  const moveY = lerp(0, destination.y, landingProgress);
  const scale = lerp(1, destination.scale, landingProgress);

  machine.style.setProperty("--scroll-x", `${moveX}px`);
  machine.style.setProperty("--scroll-y", `${moveY}px`);
  machine.style.setProperty("--scroll-scale", scale);

  const fadeOut = clamp((landingProgress - 0.92) / 0.08);
  machine.style.opacity = 1 - fadeOut;
};
transitionMachine(
  machineOne,
  machineLandingData?.single
);

transitionMachine(
  machineTwo,
  machineLandingData?.double
);

transitionMachine(
  machineThree,
  machineLandingData?.generic
);
  }
calculateMachineLandingData();

window.addEventListener("resize", () => {
  calculateMachineLandingData();
  updateHeroScroll();
});
  window.addEventListener("scroll", updateHeroScroll, { passive: true });
  updateHeroScroll();


  /* ------------------------------
     FADE SECTIONS INTO VIEW
  ------------------------------ */

  const revealElements = document.querySelectorAll(
    ".section-heading, .catalog-card, .why-grid article, .inventory-copy, .inventory-dashboard, .locations-section, .partnership-heading, .partnership-form"
  );

  revealElements.forEach((element) => {
    element.classList.add("reveal");
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    {
      threshold: 0.15
    }
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });


  /* ------------------------------
     INVENTORY BAR ANIMATION
  ------------------------------ */

  const inventoryDashboard = document.querySelector(".inventory-dashboard");
  const stockFills = document.querySelectorAll(".stock-fill");

  let inventoryAnimated = false;

  const inventoryObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !inventoryAnimated) {
          inventoryAnimated = true;

          stockFills.forEach((fill, index) => {
            const level = fill.dataset.level || 0;

            setTimeout(() => {
              fill.style.width = `${level}%`;
            }, index * 180);
          });
        }
      });
    },
    {
      threshold: 0.35
    }
  );

  if (inventoryDashboard) {
    inventoryObserver.observe(inventoryDashboard);
  }

/* ------------------------------
   LIVE INVENTORY SIMULATION
------------------------------ */

const inventoryItems = Array.from(
  document.querySelectorAll(".inventory-item")
);

let inventoryLevels = [82, 61, 34, 18];

  function animatePercentage(element, newValue) {
  const currentValue = parseInt(element.textContent) || newValue;
  const difference = newValue - currentValue;
  const duration = 650;
  const startTime = performance.now();

  function updateNumber(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    const value = Math.round(
      currentValue + difference * progress
    );

    element.textContent = `${value}%`;

    if (progress < 1) {
      requestAnimationFrame(updateNumber);
    }
  }

  requestAnimationFrame(updateNumber);
}

function updateInventoryDisplay() {
  let hasLowInventory = false;

  inventoryItems.forEach((item, index) => {
    const level = inventoryLevels[index];

    const fill = item.querySelector(".stock-fill");
    const percentage = item.querySelector("span");
    if (fill) {
      fill.style.width = `${level}%`;

      if (level < 18) {
        fill.style.background = "#ff3b30";
        hasLowInventory = true;
      } else {
        fill.style.background = "var(--green)";
      }
    }

    if (percentage) {
      animatePercentage(percentage, level);

      if (level < 18) {
        percentage.style.color = "#ff3b30";
      } else {
        percentage.style.color = "#ffffff";
      }
    }
  });

  const restockAlert = document.querySelector(".restock-alert");

  if (restockAlert) {
    if (hasLowInventory) {
      restockAlert.classList.add("is-active");
    } else {
      restockAlert.classList.remove("is-active");
    }
  }
}

function simulateInventoryActivity() {
  inventoryLevels = inventoryLevels.map((level) => {
    const changeAmount = Math.floor(Math.random() * 8) + 2;

    let shouldIncrease;

    if (level < 30) {
      shouldIncrease = Math.random() < 0.7;
    } else if (level > 80) {
      shouldIncrease = Math.random() < 0.3;
    } else {
      shouldIncrease = Math.random() < 0.5;
    }

    if (shouldIncrease) {
      return Math.min(100, level + changeAmount);
    } else {
      return Math.max(5, level - changeAmount);
    }
  });

  updateInventoryDisplay();
}

let inventorySimulationStarted = false;

const liveInventoryObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !inventorySimulationStarted) {
        inventorySimulationStarted = true;

        updateInventoryDisplay();

        setInterval(simulateInventoryActivity, 1100);
      }
    });
  },
  {
    threshold: 0.35
  }
);

if (inventoryDashboard) {
  liveInventoryObserver.observe(inventoryDashboard);
}
  /* ------------------------------
     MACHINE MODAL
  ------------------------------ */

  const modal = document.getElementById("machineModal");
  const modalClose = document.getElementById("modalClose");
  const modalContent = document.getElementById("modalContent");

  const machineInfo = {

  single: {
    title: "Single Door Smart Vending",
    subtitle: "Smart convenience. Compact design.",
    image: "machine-single.webp",

    text: "A compact, automated vending solution designed for smaller spaces and locations with lower foot traffic.",

    products: "Drinks, snacks, sandwiches, and other grab-and-go items.",

    payment: "Card payments only. No cash required.",

    traffic: "Low to moderate foot traffic.",

    locations: "Small offices, gyms, apartment buildings, and break rooms.",

    operation: "Tap your card to unlock the door, select your desired products, and close the door when finished. The machine automatically processes your purchase."
  },

  double: {
    title: "Double Door Smart Vending",
    subtitle: "More room for everyday favorites.",
    image: "machine-double.webp",

    text: "A high-capacity automated vending solution designed for larger locations with higher foot traffic. Additional shelf space allows for greater product variety and availability.",

    products: "Drinks, snacks, sandwiches, and an expanded selection of grab-and-go items.",

    payment: "Card payments only. No cash required.",

    traffic: "Moderate to high foot traffic.",

    locations: "Large offices, warehouses, apartment communities, gyms, and commercial buildings.",

    operation: "Tap your card to unlock the door, select your desired products, and close the door when finished. The machine automatically processes your purchase."
  },

  generic: {
    title: "Classic Vending",
    subtitle: "Everyday convenience, made simple.",
    image: "machine-classic.webp",

gallery: [
  "machine-classic.webp",
  "classic-combo-01.webp",
  "classic-combo-02.webp",
  "classic-beverage-01.webp",
  "classic-beverage-02.webp"
],

    text: "A traditional vending solution for locations that prefer a familiar and straightforward purchasing experience.",

    products: "Available in dedicated snack-only or beverage-only configurations.",

    payment: "Accepts both cash and card payments.",

    traffic: "Suitable for a variety of foot traffic levels.",

    locations: "Offices, schools, warehouses, retail spaces, and break rooms.",

    operation: "Select your desired product using the machine's selection controls, complete your payment, and collect your item from the dispensing area."
  }

};

document.querySelectorAll(".catalog-card[data-machine]").forEach((button) => {
  button.addEventListener("click", () => {
      const key = button.dataset.machine;
      const info = machineInfo[key];

      if (!info || !modal || !modalContent) return;

      modalContent.innerHTML = `

  <div class="govend-machine-details">

    <p class="machine-detail-eyebrow">
      GOVEND / MACHINE COLLECTION
    </p>

    <h2 class="machine-detail-title">
      ${info.title}
    </h2>

    <p class="machine-detail-subtitle">
      ${info.subtitle}
    </p>

    <div class="machine-detail-grid">

      <div class="machine-detail-visual">

        <div class="machine-detail-glow"></div>

        <img
          src="${info.image}"
          alt="${info.title}"
          class="machine-detail-image"
        >

        <div class="machine-detail-shadow"></div>

${info.gallery ? `
  <button class="gallery-arrow gallery-prev"
          type="button"
          aria-label="Previous machine">
    &#10094;
  </button>

  <button class="gallery-arrow gallery-next"
          type="button"
          aria-label="Next machine">
    &#10095;
  </button>

  <span class="gallery-counter">
    1 / ${info.gallery.length}
  </span>
` : ""}

      </div>

${info.gallery ? `
  <div class="machine-gallery-thumbnails">

    <p class="gallery-label">
EXPLORE THE COLLECTION
</p>

    <div class="gallery-thumbnail-track">

      ${info.gallery.map((image, index) => `
        <button
          type="button"
          class="gallery-thumbnail ${index === 0 ? "is-active" : ""}"
          data-gallery-index="${index}"
          aria-label="View machine ${index + 1}"
          aria-pressed="${index === 0}"
        >
          <img
            src="${image}"
            alt="${info.title} - Model ${index + 1}"
            loading="lazy"
            decoding="async"
          >
        </button>
      `).join("")}

    </div>

  </div>
` : ""}


<div class="machine-detail-information">

  <div class="machine-detail-spec">
    <svg class="machine-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect x="2" y="5" width="20" height="14" rx="3"/>
  <path d="M2 10h20"/>
  <path d="M6 15h4"/>
</svg>
<span>PAYMENTS</span>
    <p>${key === "generic" ? "Cash & card" : "Cashless"}</p>
  </div>

  <div class="machine-detail-spec">
<svg class="machine-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 2 3 7v10l9 5 9-5V7L12 2Z"/>
  <path d="m3 7 9 5 9-5"/>
  <path d="M12 12v10"/>
  <path d="m7.5 4.5 9 5"/>
</svg>
<span>SELECTION</span>   
<p>${key === "generic" ? "Snacks & drinks" : "Food, snacks & drinks"}</p>
  </div>

  <div class="machine-detail-spec">
<svg class="machine-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M8 3H3v5"/>
  <path d="M16 3h5v5"/>
  <path d="M3 16v5h5"/>
  <path d="M21 16v5h-5"/>
</svg>
<span>CAPACITY</span>  
<p>${key === "single" ? "Compact" : key === "double" ? "High capacity" : "Multiple options"}</p>
  </div>

    <div class="machine-detail-spec">
<svg class="machine-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3 3.7-3.7Z"/>
</svg>
<span>SERVICE</span>   
<p>Fully managed</p>
  </div>

</div>

</div>

${key !== "generic" ? `

  <div class="machine-detail-operation">

    <p class="machine-detail-eyebrow">
      THE SMART EXPERIENCE
    </p>

    <div class="govend-purchase-steps">

      <div>
        <span>01</span>
        <h3>Tap.</h3>
        <p>Unlock the door</p>
      </div>

      <div>
        <span>02</span>
        <h3>Grab.</h3>
        <p>Choose your items</p>
      </div>

      <div>
        <span>03</span>
        <h3>Go.</h3>
        <p>Close the door</p>
      </div>

    </div>

  </div>

` : ""}


    <div class="machine-detail-cta">

      <div>

        <h3>READY TO GET VENDING?</h3>

        <p>Bring GOVEND to your location.</p>

      </div>

      <a href="#partnership"
         class="button button-dark govend-cta-primary"
         id="machineInquiryButton">

        <span class="govend-cta-text">GET GOVEND</span>

        <span class="govend-cta-arrow"
              aria-hidden="true"></span>

      </a>

    </div>

  </div>

`;

/* GOVEND MACHINE PHOTO GALLERY */

if (info.gallery && info.gallery.length > 1) {

  let galleryIndex = 0;

  const galleryImage = modalContent.querySelector(
    ".machine-detail-image"
  );

  const galleryCounter = modalContent.querySelector(
    ".gallery-counter"
  );

  const thumbnails = modalContent.querySelectorAll(
    ".gallery-thumbnail"
  );

  function updateGallery(index) {

    galleryIndex =
      (index + info.gallery.length) % info.gallery.length;

    galleryImage.src = info.gallery[galleryIndex];

    galleryImage.alt =
      `${info.title} - Model ${galleryIndex + 1}`;

    galleryCounter.textContent =
      `${galleryIndex + 1} / ${info.gallery.length}`;

    thumbnails.forEach((thumbnail, i) => {

      thumbnail.classList.toggle(
        "is-active",
        i === galleryIndex
      );

      thumbnail.setAttribute(
        "aria-pressed",
        String(i === galleryIndex)
      );

    });

  }

  modalContent.querySelector(".gallery-prev")
    .addEventListener("click", () => {
      updateGallery(galleryIndex - 1);
    });

  modalContent.querySelector(".gallery-next")
    .addEventListener("click", () => {
      updateGallery(galleryIndex + 1);
    });

  thumbnails.forEach((thumbnail) => {

    thumbnail.addEventListener("click", () => {

      updateGallery(
        Number(thumbnail.dataset.galleryIndex)
      );

    });

  });

}

const machineInquiryButton =
  modalContent.querySelector("#machineInquiryButton");

if (machineInquiryButton) {

  machineInquiryButton.addEventListener("click", () => {

    modal.classList.remove("is-open");

  });

}

      modal.classList.add("is-open");
    });
  });

  if (modalClose) {
    modalClose.addEventListener("click", () => {
      modal.classList.remove("is-open");
    });
  }

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        modal.classList.remove("is-open");
      }
    });
  }
});

/* ------------------------------
   ROTATING HERO TITLE
------------------------------ */

const rotatingWord = document.getElementById("rotatingWord");

const rotatingWords = [
  "AUTOMATED",
  "CASHLESS",
  "SMART",
  "CONNECTED",
  "STOCKED",
  "24/7",
  "VEND"
];

let rotatingWordIndex = 0;

if (rotatingWord) {
  setInterval(() => {
    rotatingWord.classList.add("word-out");

    setTimeout(() => {
      rotatingWordIndex =
        (rotatingWordIndex + 1) % rotatingWords.length;

      rotatingWord.textContent =
        rotatingWords[rotatingWordIndex];

      rotatingWord.classList.remove("word-out");
      rotatingWord.classList.add("word-in");

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          rotatingWord.classList.remove("word-in");
        });
      });
    }, 350);
  }, 2200);
}
/* ========================================
   GOVEND - INTERACTIVE SNACK PRODUCTS
======================================== */

document.querySelectorAll(".snack-flip").forEach((product) => {

  product.addEventListener("click", (event) => {

    if (
      product.classList.contains("is-flipped") &&
      event.target.closest(".snack-nutrition")
    ) {
      return;
    }

    const isFlipped = product.classList.toggle("is-flipped");

    product.setAttribute("aria-pressed", String(isFlipped));

  });

});
/* ========================================
   GOVEND - PARTNERSHIP FORM SUBMISSION
======================================== */

const govendForm = document.querySelector(".partnership-form");

const govendSuccessPopup =
  document.getElementById("govendSuccessPopup");

const govendSuccessClose =
  document.getElementById("govendSuccessClose");

const govendSuccessBack =
  document.getElementById("govendSuccessBack");

/* GENERATE CONFETTI */

function launchGovendConfetti() {

  const container = document.querySelector(
    ".govend-success-confetti"
  );

  if (!container) return;

  container.innerHTML = "";

  const colors = [
    "#39e600",
    "#ffce19",
    "#ffffff",
    "#ffe675"
  ];

  for (let i = 0; i < 40; i++) {

    const piece = document.createElement("span");

    const angle = Math.random() * Math.PI * 2;
    const distance = 70 + Math.random() * 150;

    piece.style.setProperty(
      "--x",
      `${Math.cos(angle) * distance}px`
    );

    piece.style.setProperty(
      "--y",
      `${Math.sin(angle) * distance}px`
    );

    piece.style.setProperty(
      "--rotation",
      `${Math.random() * 720 - 360}deg`
    );

    piece.style.setProperty(
      "--delay",
      `${Math.random() * 0.3}s`
    );

    piece.style.setProperty(
      "--confetti-color",
      colors[Math.floor(Math.random() * colors.length)]
    );

    container.appendChild(piece);

  }

}

/* SUBMIT PARTNERSHIP FORM */

if (govendForm && govendSuccessPopup &&
    typeof govendSuccessPopup.showModal === "function") {

  const submitButton = govendForm.querySelector(
    'button[type="submit"], input[type="submit"], button:not([type])'
  );

  let isSubmitting = false;

  const formStatus = document.createElement("p");

  formStatus.setAttribute("role", "status");
  formStatus.setAttribute("aria-live", "polite");
  formStatus.style.marginTop = "15px";
  formStatus.style.fontSize = "14px";

  govendForm.appendChild(formStatus);

  govendForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (isSubmitting) return;

    isSubmitting = true;

    const originalText = submitButton
      ? submitButton.innerHTML
      : "";

    const originalValue = submitButton
      ? submitButton.value
      : "";

    formStatus.textContent = "";

    if (submitButton) {

      submitButton.disabled = true;
      submitButton.style.opacity = "0.6";

      if (submitButton.tagName === "INPUT") {
        submitButton.value = "SENDING...";
      } else {
        submitButton.textContent = "SENDING...";
      }

    }

    let submissionSucceeded = false;

    try {

      const response = await fetch(govendForm.action, {

        method: "POST",

        body: new FormData(govendForm),

        headers: {
          Accept: "application/json"
        }

      });

      if (response.ok) {

        submissionSucceeded = true;

      } else {

        formStatus.style.color = "#ff3b30";

        formStatus.textContent =
          "Your inquiry could not be submitted. Please try again.";

      }

    } catch (error) {

      formStatus.style.color = "#ff3b30";

      formStatus.textContent =
        "Unable to confirm submission. Please check your connection or contact itsgovend@gmail.com.";

    } finally {

      isSubmitting = false;

      if (submitButton) {

        submitButton.disabled = false;
        submitButton.style.opacity = "";

        if (submitButton.tagName === "INPUT") {
          submitButton.value = originalValue;
        } else {
          submitButton.innerHTML = originalText;
        }

      }

    }

    if (submissionSucceeded) {

      govendForm.reset();

      formStatus.textContent = "Inquiry successfully received.";
      formStatus.style.color = "inherit";

      govendSuccessPopup.showModal();

      launchGovendConfetti();

    }

  });

}

/* CLOSE CONFIRMATION POPUP */

if (govendSuccessClose && govendSuccessPopup) {

  govendSuccessClose.addEventListener("click", () => {

    govendSuccessPopup.close();

  });

}

if (govendSuccessBack && govendSuccessPopup) {

  govendSuccessBack.addEventListener("click", () => {

    govendSuccessPopup.close();

  });

}

/* CLOSE WHEN CLICKING OUTSIDE */

if (govendSuccessPopup) {

  govendSuccessPopup.addEventListener("click", (event) => {

    if (event.target === govendSuccessPopup) {

      govendSuccessPopup.close();

    }

  });

}
/* ========================================
   GOVEND - MOBILE NAVIGATION MENU
======================================== */

const govendMenuToggle =
  document.getElementById("govendMenuToggle");

const govendMobileMenu =
  document.getElementById("govendMobileMenu");

if (govendMenuToggle && govendMobileMenu) {

  const mobileBreakpoint =
    window.matchMedia("(max-width: 1000px)");

  function setGovendMenu(isOpen) {

    govendMobileMenu.hidden = !isOpen;

    govendMenuToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    govendMenuToggle.setAttribute(
      "aria-label",
      isOpen
        ? "Close navigation menu"
        : "Open navigation menu"
    );

  }

  function updateGovendNavigation() {

    govendMenuToggle.hidden =
      !mobileBreakpoint.matches;

    setGovendMenu(false);

  }

  /* OPEN AND CLOSE MENU */

  govendMenuToggle.addEventListener("click", () => {

    const isOpen =
      govendMenuToggle.getAttribute("aria-expanded")
      === "true";

    setGovendMenu(!isOpen);

  });

  /* CLOSE WHEN A NAVIGATION LINK IS CLICKED */

  govendMobileMenu.querySelectorAll("a").forEach((link) => {

    link.addEventListener("click", () => {

      setGovendMenu(false);

    });

  });

  /* CLOSE WHEN GET GOVEND IS CLICKED */

  document.querySelectorAll(".navbar .nav-cta")
    .forEach((link) => {

      link.addEventListener("click", () => {

        setGovendMenu(false);

      });

    });

  /* CLOSE WHEN CLICKING OUTSIDE */

  document.addEventListener("click", (event) => {

    if (
      !govendMobileMenu.hidden &&
      !event.target.closest(".navbar")
    ) {

      setGovendMenu(false);

    }

  });

  /* CLOSE USING ESCAPE KEY */

  document.addEventListener("keydown", (event) => {

    if (
      event.key === "Escape" &&
      !govendMobileMenu.hidden
    ) {

      setGovendMenu(false);
      govendMenuToggle.focus();

    }

  });

  /* RESPONSIVE SCREEN SIZE DETECTION */

  mobileBreakpoint.addEventListener(
    "change",
    updateGovendNavigation
  );

  updateGovendNavigation();

}
/* GOVEND - MACHINE SPECIFICATION ICONS */

.machine-spec-icon {
  display: block;
  width: 30px;
  height: 30px;
  color: #ffffff;
  margin-bottom: 16px;
}

.machine-detail-spec {
  padding: 20px 0;
}

.machine-detail-spec span {
  margin-bottom: 8px;
}

@media (max-width: 700px) {
  .machine-spec-icon {
    width: 26px;
    height: 26px;
    margin-bottom: 12px;
  }

  .machine-detail-spec {
    padding: 16px 0;
  }
}
