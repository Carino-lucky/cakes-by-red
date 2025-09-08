// Enhanced JavaScript for Bakes by Reds website

document.addEventListener("DOMContentLoaded", function () {
  // Mobile menu functionality
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {
    // Close mobile menu when clicking on a link
    const navLinkItems = navLinks.querySelectorAll("a");
    navLinkItems.forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.checked = false;
      });
    });

    // Close mobile menu when clicking outside
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".navbar") && menuToggle.checked) {
        menuToggle.checked = false;
      }
    });
  }

  // Smooth scrolling for anchor links
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      const targetElement = document.querySelector(targetId);

      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });

  // Enhanced form validation and user experience
  const forms = document.querySelectorAll("form");
  forms.forEach((form) => {
    // Real-time validation
    const inputs = form.querySelectorAll("input, select, textarea");
    inputs.forEach((input) => {
      input.addEventListener("blur", validateField);
      input.addEventListener("input", clearError);
    });

    // Character count for textareas
    const textareas = form.querySelectorAll("textarea[maxlength]");
    textareas.forEach((textarea) => {
      const charCount = form.querySelector(
        `#${textarea.id
          .replace("details", "charCount")
          .replace("message", "charCount")}`
      );
      if (charCount) {
        textarea.addEventListener("input", function () {
          const count = this.value.length;
          const maxLength = parseInt(this.getAttribute("maxlength"));
          charCount.textContent = count;

          if (count > maxLength * 0.9) {
            charCount.parentElement.classList.add("warning");
          } else {
            charCount.parentElement.classList.remove("warning");
          }

          if (count >= maxLength) {
            charCount.parentElement.classList.add("error");
          } else {
            charCount.parentElement.classList.remove("error");
          }
        });
      }
    });

    // Set minimum date for delivery date
    const deliveryDate = form.querySelector('input[type="date"]');
    if (deliveryDate) {
      const today = new Date().toISOString().split("T")[0];
      deliveryDate.setAttribute("min", today);
    }

    // Form submission
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      let isFormValid = true;
      const requiredFields = form.querySelectorAll("[required]");

      requiredFields.forEach((field) => {
        if (!validateField({ target: field })) {
          isFormValid = false;
        }
      });

      if (!isFormValid) {
        showNotification("Please correct the errors and try again.", "error");
        return;
      }

      const submitButton = form.querySelector('button[type="submit"]');
      const buttonText = submitButton
        ? submitButton.querySelector(".btn-text, .btnText")
        : null;
      const buttonLoading = submitButton
        ? submitButton.querySelector(".btn-loading, .btnLoading")
        : null;

      if (submitButton && buttonText && buttonLoading) {
        submitButton.disabled = true;
        buttonText.style.display = "none";
        buttonLoading.style.display = "inline-flex";
      }

      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      })
        .then((response) => {
          if (response.ok) {
            showNotification("Submitted successfully!", "success");
            form.reset();
            const formGroups = form.querySelectorAll(".form-group");
            formGroups.forEach((group) =>
              group.classList.remove("success", "error")
            );
          } else {
            showNotification("Something went wrong. Try again.", "error");
          }
        })
        .catch(() => {
          showNotification("Network error. Please try again.", "error");
        })
        .finally(() => {
          if (submitButton && buttonText && buttonLoading) {
            submitButton.disabled = false;
            buttonText.style.display = "inline";
            buttonLoading.style.display = "none";
          }
        });
    });
  });

  // Field validation function
  function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    const fieldName = field.name || field.id;
    const errorElement = document.getElementById(`${fieldName}Error`);
    const formGroup = field.closest(".form-group");

    let isValid = true;
    let errorMessage = "";

    // Required field validation
    if (field.hasAttribute("required") && !value) {
      isValid = false;
      errorMessage = "This field is required.";
    }

    // Email validation
    if (field.type === "email" && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        errorMessage = "Please enter a valid email address.";
      }
    }

    // Phone validation
    if (field.type === "tel" && value) {
      const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
      if (!phoneRegex.test(value)) {
        isValid = false;
        errorMessage = "Please enter a valid phone number.";
      }
    }

    // Length validation
    if (
      field.hasAttribute("minlength") &&
      value.length < parseInt(field.getAttribute("minlength"))
    ) {
      isValid = false;
      errorMessage = `Minimum ${field.getAttribute(
        "minlength"
      )} characters required.`;
    }

    if (
      field.hasAttribute("maxlength") &&
      value.length > parseInt(field.getAttribute("maxlength"))
    ) {
      isValid = false;
      errorMessage = `Maximum ${field.getAttribute(
        "maxlength"
      )} characters allowed.`;
    }

    // Update UI
    if (errorElement) {
      errorElement.textContent = errorMessage;
    }

    if (formGroup) {
      formGroup.classList.remove("success", "error");
      if (value) {
        formGroup.classList.add(isValid ? "success" : "error");
      }
    }

    return isValid;
  }

  // Clear error function
  function clearError(e) {
    const field = e.target;
    const fieldName = field.name || field.id;
    const errorElement = document.getElementById(`${fieldName}Error`);
    const formGroup = field.closest(".form-group");

    if (errorElement) {
      errorElement.textContent = "";
    }

    if (formGroup) {
      formGroup.classList.remove("error");
    }
  }

  // (Removed duplicate, erroneous global form submission handler and undefined loading simulation)

  // Image lazy loading
  const images = document.querySelectorAll("img[data-src]");
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.classList.remove("lazy");
        imageObserver.unobserve(img);
      }
    });
  });

  images.forEach((img) => imageObserver.observe(img));

  // Gallery lightbox enhancement
  const galleryItems = document.querySelectorAll(".gallery-item a");
  galleryItems.forEach((item) => {
    item.addEventListener("click", function (e) {
      e.preventDefault();
      const imgSrc = this.querySelector("img").src;
      const imgAlt = this.querySelector("img").alt;
      openLightbox(imgSrc, imgAlt);
    });
  });

  // Add loading animation to buttons
  const buttons = document.querySelectorAll(
    ".btn-element, .btn-primary, .btn-submit"
  );
  buttons.forEach((button) => {
    button.addEventListener("click", function () {
      if (this.type === "submit") {
        this.style.opacity = "0.7";
        this.innerHTML = "Processing...";
      }
    });
  });

  // Scroll to top functionality
  const scrollToTopBtn = document.createElement("button");
  scrollToTopBtn.innerHTML = "↑";
  scrollToTopBtn.className = "scroll-to-top";
  scrollToTopBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: var(--primary-color);
        color: white;
        border: none;
        font-size: 20px;
        cursor: pointer;
        opacity: 0;
        transition: all 0.3s ease;
        z-index: 1000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;

  document.body.appendChild(scrollToTopBtn);

  window.addEventListener("scroll", () => {
    if (window.pageYOffset > 300) {
      scrollToTopBtn.style.opacity = "1";
    } else {
      scrollToTopBtn.style.opacity = "0";
    }
  });

  scrollToTopBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  // Add hover effects to product cards
  const productCards = document.querySelectorAll(".product-card");
  productCards.forEach((card) => {
    card.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-8px)";
      this.style.boxShadow = "0 12px 24px rgba(0,0,0,0.15)";
    });

    card.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0)";
      this.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
    });
  });

  // Testimonial carousel (if multiple testimonials)
  const testimonialGrid = document.querySelector(".testimonial-grid");
  if (testimonialGrid && testimonialGrid.children.length > 3) {
    let currentIndex = 0;
    const testimonials = Array.from(testimonialGrid.children);

    function showTestimonials() {
      testimonials.forEach((testimonial, index) => {
        if (index >= currentIndex && index < currentIndex + 3) {
          testimonial.style.display = "block";
        } else {
          testimonial.style.display = "none";
        }
      });
    }

    showTestimonials();

    // Auto-rotate testimonials every 5 seconds
    setInterval(() => {
      currentIndex = (currentIndex + 1) % (testimonials.length - 2);
      showTestimonials();
    }, 5000);
  }

  // Add animation on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  // Observe elements for animation
  const animatedElements = document.querySelectorAll(
    ".product-card, .testimonial-card, .value-card, .gallery-item"
  );
  animatedElements.forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(30px)";
    el.style.transition = "all 0.6s ease";
    observer.observe(el);
  });
});

// Utility functions
function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        background: ${type === "error" ? "#e74c3c" : "#27ae60"};
        color: white;
        border-radius: 8px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease";
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

function openLightbox(src, alt) {
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox-overlay";
  lightbox.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.9);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        cursor: pointer;
    `;

  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  img.style.cssText = `
        max-width: 90%;
        max-height: 90%;
        object-fit: contain;
        border-radius: 8px;
    `;

  lightbox.appendChild(img);
  document.body.appendChild(lightbox);

  lightbox.addEventListener("click", () => {
    document.body.removeChild(lightbox);
  });
}

// Add CSS animations
const style = document.createElement("style");
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .scroll-to-top:hover {
        background: var(--accent-color) !important;
        transform: scale(1.1);
    }
    
    .lazy {
        opacity: 0;
        transition: opacity 0.3s;
    }
    
    .lazy.loaded {
        opacity: 1;
    }
`;
document.head.appendChild(style);
