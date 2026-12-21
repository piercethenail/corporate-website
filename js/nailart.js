// Nail Art page controls only. The shared js/script.js remains unchanged.
document.addEventListener("DOMContentLoaded", function () {
    "use strict";
    if (!document.body.classList.contains("nailart-page")) { return; }

    // Preserve the group's official logo when the image is available.
    document.querySelectorAll(".nailart-original-logo").forEach(function (image) {
        function showLogo() {
            if (image.naturalWidth > 0) {
                image.classList.add("is-loaded");
                image.previousElementSibling.classList.add("is-hidden");
            }
        }
        if (image.complete) { showLogo(); }
        image.addEventListener("load", showLogo);
    });

    var tones = {
        "light": "Light",
        "medium-light": "Light-medium",
        "tan": "Tan",
        "deep": "Deep"
    };
    var views = {
        "1": "Editorial view",
        "2": "Nail detail"
    };

    var filters = Array.from(document.querySelectorAll(".nailart-filter"));
    var categoryCount = document.getElementById("nailart-category-count");
    var visibleCount = document.getElementById("nailart-visible-count");
    var loadMore = document.getElementById("nailart-load-more");
    var category = "all";
    var limit = 6;
    var pageSize = 6;

    var lightbox = document.getElementById("nailart-lightbox");
    var enlarged = document.getElementById("nailart-enlarged");
    var caption = document.getElementById("nailart-lightbox-caption");
    var close = document.getElementById("nailart-lightbox-close");
    var lightboxPrev = document.getElementById("nailart-lightbox-prev");
    var lightboxNext = document.getElementById("nailart-lightbox-next");
    var currentCard = null;
    var lastFocused = null;
    var previousOverflow = "";

    // Add accessible names/state without changing the XHTML document's basic structure.
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Enlarged virtual nail preview");
    lightbox.setAttribute("aria-hidden", "true");
    categoryCount.setAttribute("aria-live", "polite");
    visibleCount.setAttribute("aria-live", "polite");

    function imagePath(card) {
        return "images/" + card.slug + "-look-" +
            ("0" + card.slide).slice(-2) + ".jpg";
    }
    function selectAtlasTone(image, tone) {
        Object.keys(tones).forEach(function (name) { image.classList.toggle("tone-position-" + name, name === tone); });
    }
    function imageDescription(card) {
        return card.title + " — " + tones[card.tone] + " skin tone — " + views[String(card.slide)];
    }
    function updateLightbox() {
        if (!currentCard) { return; }
        var path = imagePath(currentCard);
        if (enlarged.getAttribute("src") !== path) { enlarged.src = path; }
        selectAtlasTone(enlarged, currentCard.tone);
        enlarged.alt = imageDescription(currentCard);
        caption.textContent = imageDescription(currentCard) + " (AI preview, " + currentCard.slide + "/2)";
    }
    function renderCard(card) {
        card.swatches.forEach(function (button) {
            var selected = button.value === card.tone;
            button.classList.toggle("selected", selected);
            button.setAttribute("aria-pressed", selected ? "true" : "false");
        });
        card.dots.forEach(function (button) {
            var selected = Number(button.value) === card.slide;
            button.classList.toggle("selected", selected);
            button.setAttribute("aria-pressed", selected ? "true" : "false");
        });
        card.toneName.textContent = tones[card.tone];
        card.slideCount.textContent = card.slide + "/2";
        selectAtlasTone(card.image, card.tone);
        card.image.alt = imageDescription(card);
        card.imageButton.setAttribute("aria-label", "Enlarge " + imageDescription(card));
        // Each sprite sheet is requested only when its card and slide become visible.
        if (!card.element.classList.contains("is-hidden")) {
            var source = imagePath(card);
            if (card.image.getAttribute("src") !== source) {
                card.element.classList.remove("image-missing");
                card.image.src = source;
            }
        }
        if (currentCard === card) { updateLightbox(); }
    }
    function selectView(card, number) {
        card.slide = ((number - 1 + 2) % 2) + 1;
        renderCard(card);
    }
    function moveView(card, direction) { selectView(card, card.slide + direction); }

    function openPreview(card) {
        if (card.element.classList.contains("is-hidden")) { return; }
        currentCard = card;
        lastFocused = card.imageButton;
        previousOverflow = document.body.style.overflow;
        updateLightbox();
        lightbox.classList.remove("is-hidden");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        close.focus();
    }
    function closePreview() {
        if (!currentCard) { return; }
        lightbox.classList.add("is-hidden");
        lightbox.setAttribute("aria-hidden", "true");
        document.body.style.overflow = previousOverflow;
        currentCard = null;
        // Release the enlarged variant when the overlay closes.
        enlarged.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
        if (lastFocused) { lastFocused.focus(); }
    }

    // Keep independent slide and skin-tone state for every design.
    var cards = Array.from(document.querySelectorAll(".nailart-preview-card")).map(function (element) {
        var selectedTone = element.querySelector(".nailart-swatch.selected");
        var selectedSlide = element.querySelector(".nailart-slide-dot.selected");
        var imageButton = element.querySelector(".nailart-preview-image");
        var card = {
            element: element,
            slug: element.id.replace("nailart-design-", ""),
            title: element.querySelector("h3").textContent,
            slide: Number(selectedSlide.value),
            tone: selectedTone.value,
            imageButton: imageButton,
            image: imageButton.querySelector("img"),
            toneName: element.querySelector(".nailart-tone-name"),
            slideCount: element.querySelector(".nailart-slide-count"),
            swatches: Array.from(element.querySelectorAll(".nailart-swatch")),
            dots: Array.from(element.querySelectorAll(".nailart-slide-dot")),
            previous: element.querySelector(".nailart-slide-prev"),
            next: element.querySelector(".nailart-slide-next")
        };
        card.image.setAttribute("loading", "lazy");
        card.image.setAttribute("decoding", "async");
        card.toneName.setAttribute("aria-live", "polite");
        card.slideCount.setAttribute("aria-live", "polite");

        var errorLabel = document.createElement("span");
        errorLabel.className = "nailart-image-error";
        errorLabel.textContent = "Preview unavailable";
        imageButton.appendChild(errorLabel);
        card.image.addEventListener("load", function () {
            card.element.classList.remove("image-missing");
        });
        card.image.addEventListener("error", function () {
            card.element.classList.add("image-missing");
        });

        card.swatches.forEach(function (button) {
            button.addEventListener("click", function () {
                if (!Object.prototype.hasOwnProperty.call(tones, button.value)) { return; }
                card.tone = button.value;
                // Keep the viewing angle unchanged when choosing a different skin tone.
                renderCard(card);
            });
        });
        card.dots.forEach(function (button) {
            button.addEventListener("click", function () { selectView(card, Number(button.value)); });
        });
        card.previous.addEventListener("click", function () { moveView(card, -1); });
        card.next.addEventListener("click", function () { moveView(card, 1); });

        // Touch swipe and keyboard navigation also preserve the selected skin tone.
        var startX = null;
        var startY = null;
        var blockClickUntil = 0;
        imageButton.addEventListener("touchstart", function (event) {
            if (event.touches.length !== 1) { startX = null; startY = null; return; }
            startX = event.touches[0].clientX;
            startY = event.touches[0].clientY;
        }, { passive: true });
        imageButton.addEventListener("touchend", function (event) {
            if (startX === null || startY === null || !event.changedTouches.length) { return; }
            var dx = event.changedTouches[0].clientX - startX;
            var dy = event.changedTouches[0].clientY - startY;
            startX = null; startY = null;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                blockClickUntil = Date.now() + 550;
                moveView(card, dx < 0 ? 1 : -1);
            }
        }, { passive: true });
        imageButton.addEventListener("touchcancel", function () { startX = null; startY = null; });
        imageButton.addEventListener("keydown", function (event) {
            if (event.key === "ArrowLeft") { event.preventDefault(); moveView(card, -1); }
            if (event.key === "ArrowRight") { event.preventDefault(); moveView(card, 1); }
        });
        imageButton.addEventListener("click", function () {
            if (Date.now() < blockClickUntil) { return; }
            openPreview(card);
        });

        return card;
    });

    // Filters and Load More show a small number of designs; other variants are lazy-loaded.
    function renderCatalogue() {
        var matched = cards.filter(function (card) {
            return category === "all" || card.element.classList.contains("cat-" + category);
        });
        var visible = matched.slice(0, limit);
        cards.forEach(function (card) {
            var show = visible.indexOf(card) !== -1;
            card.element.classList.toggle("is-hidden", !show);
            if (show) { renderCard(card); }
        });
        filters.forEach(function (button) {
            var selected = button.value === category;
            button.classList.toggle("selected", selected);
            button.setAttribute("aria-pressed", selected ? "true" : "false");
        });
        categoryCount.textContent = matched.length + (matched.length === 1 ? " design" : " designs");
        visibleCount.textContent = "Showing " + visible.length + " of " + matched.length + " designs";
        var done = visible.length >= matched.length;
        loadMore.classList.toggle("is-hidden", done);
        loadMore.disabled = done;
        return visible;
    }
    filters.forEach(function (button) {
        button.addEventListener("click", function () {
            category = button.value;
            limit = pageSize;
            renderCatalogue();
        });
    });
    loadMore.addEventListener("click", function () {
        var oldLimit = limit;
        limit += pageSize;
        var newVisible = renderCatalogue();
        // If the final click hides the button, focus the first newly revealed design.
        if (loadMore.disabled && newVisible[oldLimit]) { newVisible[oldLimit].imageButton.focus(); }
    });

    close.addEventListener("click", closePreview);
    lightboxPrev.addEventListener("click", function () { if (currentCard) { moveView(currentCard, -1); } });
    lightboxNext.addEventListener("click", function () { if (currentCard) { moveView(currentCard, 1); } });
    lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) { closePreview(); }
    });
    document.addEventListener("keydown", function (event) {
        if (!currentCard) { return; }
        if (event.key === "Escape") { event.preventDefault(); closePreview(); }
        else if (event.key === "ArrowLeft") { event.preventDefault(); moveView(currentCard, -1); }
        else if (event.key === "ArrowRight") { event.preventDefault(); moveView(currentCard, 1); }
        else if (event.key === "Tab") {
            var controls = [close, lightboxPrev, lightboxNext];
            var active = controls.indexOf(document.activeElement);
            var direction = event.shiftKey ? -1 : 1;
            event.preventDefault();
            controls[(active + direction + controls.length) % controls.length].focus();
        }
    });
    renderCatalogue();
    document.body.classList.add("nailart-ready");
});
