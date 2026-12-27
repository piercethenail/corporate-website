document.addEventListener("DOMContentLoaded", function () {
    var menuButton = document.querySelector(".menu-toggle");
    var navigation = document.querySelector(".main-nav");

    if (menuButton && navigation) {
        menuButton.addEventListener("click", function () {
            navigation.classList.toggle("active");
            menuButton.classList.toggle("active");
            var isExpanded = menuButton.getAttribute("aria-expanded") === "true";
            menuButton.setAttribute("aria-expanded", String(!isExpanded));
        });
    }

    var dropdownButtons = document.querySelectorAll(".dropdown-toggle");
    dropdownButtons.forEach(function (button) {
        button.addEventListener("click", function (event) {
            var dropdown = button.closest(".dropdown");
            if (dropdown) {
                event.preventDefault();
                dropdown.classList.toggle("active");
                button.setAttribute("aria-expanded", String(dropdown.classList.contains("active")));
            }
        });
    });

    document.addEventListener("click", function (event) {
        document.querySelectorAll(".dropdown.active").forEach(function (dropdown) {
            if (!dropdown.contains(event.target)) {
                dropdown.classList.remove("active");
                var toggle = dropdown.querySelector(".dropdown-toggle");
                if (toggle) { toggle.setAttribute("aria-expanded", "false"); }
            }
        });
    });

    var currentPage = window.location.pathname.split("/").pop();
    if (currentPage === "") {
        currentPage = "index.html";
    }
    document.querySelectorAll("#navigation a").forEach(function (link) {
        var linkPage = link.getAttribute("href");
        if (linkPage === currentPage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }
    });

    var yearElements = document.querySelectorAll(".current-year");
    yearElements.forEach(function (element) {
        element.textContent = new Date().getFullYear();
    });

    var backToTop = document.querySelector(".back-to-top");
    if (backToTop) {
        window.addEventListener("scroll", function () {
            if (window.scrollY > 400) {
                backToTop.classList.add("show");
            } else {
                backToTop.classList.remove("show");
            }
        });
        backToTop.addEventListener("click", function (event) {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    var progressBar = document.createElement("div");
    progressBar.className = "scroll-progress";
    document.body.appendChild(progressBar);

    function updateProgressBar() {
        var scrollTop = window.scrollY || document.documentElement.scrollTop;
        var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        var scrollPercent = 0;
        if (docHeight > 0) {
            scrollPercent = (scrollTop / docHeight) * 100;
        }
        progressBar.style.width = scrollPercent + "%";
    }

    window.addEventListener("scroll", updateProgressBar);
    updateProgressBar();

    var forms = document.querySelectorAll("form");
    forms.forEach(function (form) {
        form.addEventListener("submit", function (event) {
            var requiredFields = form.querySelectorAll("[required]");
            var isValid = true;
            requiredFields.forEach(function (field) {
                if (!field.value.trim()) {
                    isValid = false;
                    field.setCustomValidity("Please complete this field.");
                } else {
                    field.setCustomValidity("");
                }
            });
            if (!isValid) {
                event.preventDefault();
                form.reportValidity();
                return;
            }
            var emailFields = form.querySelectorAll('input[type="email"]');
            emailFields.forEach(function (field) {
                if (field.value.trim() && !field.checkValidity()) {
                    isValid = false;
                }
            });
            if (!isValid) {
                event.preventDefault();
                form.reportValidity();
            }
        });
        form.querySelectorAll("input, textarea, select").forEach(function (field) {
            field.addEventListener("input", function () {
                field.setCustomValidity("");
            });
            field.addEventListener("change", function () {
                field.setCustomValidity("");
            });
        });
    });

    var bookingDate = document.querySelectorAll('input[type="date"]');
    bookingDate.forEach(function (field) {
        var today = new Date();
        var year = today.getFullYear();
        var month = String(today.getMonth() + 1).padStart(2, "0");
        var day = String(today.getDate()).padStart(2, "0");
        field.min = year + "-" + month + "-" + day;
    });

    var phoneFields = document.querySelectorAll('input[type="tel"]');
    phoneFields.forEach(function (field) {
        field.addEventListener("input", function () {
            field.value = field.value.replace(/[^0-9+\-\s]/g, "");
        });
    });

    var characterCounters = document.querySelectorAll("[data-character-limit]");
    characterCounters.forEach(function (field) {
        var limit = Number(field.getAttribute("data-character-limit"));
        var counter = document.querySelector('[data-counter-for="' + field.id + '"]');
        if (counter && limit > 0) {
            function updateCounter() {
                counter.textContent = field.value.length + " / " + limit;
            }
            field.addEventListener("input", updateCounter);
            updateCounter();
        }
    });

    var galleryImages = document.querySelectorAll(".gallery-image");
    galleryImages.forEach(function (image) {
        image.addEventListener("click", function () {
            var imageSource = image.getAttribute("src");
            var imageAlt = image.getAttribute("alt") || "Gallery image";
            var overlay = document.createElement("div");
            overlay.className = "image-lightbox";
            var enlargedImage = document.createElement("img");
            enlargedImage.src = imageSource;
            enlargedImage.alt = imageAlt;
            var closeButton = document.createElement("button");
            closeButton.className = "lightbox-close";
            closeButton.type = "button";
            closeButton.textContent = "\u00D7";
            closeButton.setAttribute("aria-label", "Close image");
            overlay.appendChild(closeButton);
            overlay.appendChild(enlargedImage);
            document.body.appendChild(overlay);
            function closeLightbox() {
                overlay.remove();
                document.removeEventListener("keydown", handleEscape);
            }
            function handleEscape(event) {
                if (event.key === "Escape") {
                    closeLightbox();
                }
            }
            closeButton.addEventListener("click", closeLightbox);
            overlay.addEventListener("click", function (event) {
                if (event.target === overlay) {
                    closeLightbox();
                }
            });
            document.addEventListener("keydown", handleEscape);
        });
    });
});
// Remove retired artist links from older group pages and display group photo fallbacks.
document.addEventListener("DOMContentLoaded", function () {
    var oldArtistLinks = document.querySelectorAll('#navigation a[href="artist.html"], #footer a[href="artist.html"]');
    oldArtistLinks.forEach(function (link) {
        if (link.closest("#navigation")) {
            var item = link.closest("li");
            var menu = item.parentNode;
            var dropdown = menu.parentNode;
            if (dropdown.classList.contains("dropdown")) {
                var aboutLink = dropdown.querySelector('a[href="about.html"]');
                if (aboutLink) {
                    aboutLink.classList.remove("dropdown-toggle");
                    var direct = aboutLink.cloneNode(true);
                    dropdown.replaceChild(direct, aboutLink);
                    dropdown.classList.remove("dropdown");
                    menu.remove();
                    return;
                }
            }
            item.remove();
        } else {
            link.remove();
        }
    });
    document.querySelectorAll(".am-member-photo img").forEach(function (photo) {
        function displayPhoto() {
            if (photo.naturalWidth > 0) { photo.classList.add("am-loaded"); }
        }
        photo.addEventListener("load", displayPhoto);
        if (photo.complete) { displayPhoto(); }
    });
});
