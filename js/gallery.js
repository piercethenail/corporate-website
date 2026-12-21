// Gallery-specific controls; the group's script.js remains unchanged.
document.addEventListener("DOMContentLoaded", function () {
    "use strict";
    if (!document.body.classList.contains("gallery-page")) { return; }

    // Prefer the original group logo if the image is available.
    document.querySelectorAll(".gallery-original-logo").forEach(function (image) {
        function showLogo() {
            if (image.naturalWidth > 0) {
                image.classList.add("is-loaded");
                image.previousElementSibling.classList.add("is-hidden");
            }
        }
        if (image.complete) { showLogo(); }
        image.addEventListener("load", showLogo);
    });

    // Pause / resume the moving promotional announcement.
    var announcement = document.getElementById("gallery-announcement");
    var promoToggle = document.getElementById("gallery-promo-toggle");
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updatePromo() {
        if (reduceMotion.matches) {
            promoToggle.textContent = "Static";
            promoToggle.disabled = true;
            promoToggle.setAttribute("aria-label", "Animation disabled for reduced motion");
            return;
        }
        promoToggle.disabled = false;
        var paused = announcement.classList.contains("is-paused");
        promoToggle.textContent = paused ? "Play" : "Pause";
        promoToggle.setAttribute("aria-pressed", paused ? "true" : "false");
        promoToggle.setAttribute("aria-label", paused ? "Play promotional banner" : "Pause promotional banner");
    }
    updatePromo();
    promoToggle.addEventListener("click", function () {
        announcement.classList.toggle("is-paused");
        updatePromo();
    });
    if (reduceMotion.addEventListener) { reduceMotion.addEventListener("change", updatePromo); }

    // Reveal six designs at a time. Filters reset to their first six results.
    var cards = Array.from(document.querySelectorAll(".portfolio-card"));
    var filters = Array.from(document.querySelectorAll(".portfolio-filter"));
    var result = document.getElementById("portfolio-count");
    var loadMore = document.getElementById("portfolio-load-more");
    var activeCategory = "all";
    var limit = 6;
    var visibleCards = [];
    function renderGallery() {
        var matched = cards.filter(function (card) {
            return activeCategory === "all" || card.classList.contains(activeCategory);
        });
        visibleCards = matched.slice(0, limit);
        cards.forEach(function (card) {
            card.classList.toggle("is-hidden", visibleCards.indexOf(card) === -1);
        });
        filters.forEach(function (filter) {
            var selected = filter.value === activeCategory;
            filter.classList.toggle("selected", selected);
            filter.setAttribute("aria-pressed", selected ? "true" : "false");
        });
        result.textContent = "Showing " + visibleCards.length + " of " + matched.length + " designs";
        var done = visibleCards.length >= matched.length;
        loadMore.classList.toggle("is-hidden", done);
        loadMore.disabled = done;
    }
    filters.forEach(function (button) {
        button.addEventListener("click", function () {
            activeCategory = button.value;
            limit = 6;
            renderGallery();
        });
    });
    loadMore.addEventListener("click", function () {
        var previousCount = visibleCards.length;
        limit += 6;
        renderGallery();
        if (loadMore.disabled && visibleCards[previousCount]) {
            visibleCards[previousCount].querySelector(".portfolio-photo").focus();
        }
    });
    renderGallery();


    // Featured Collection: three original, uncropped gallery photos.
    var featured = document.getElementById("featured-collection");
    if (featured) {
        var featuredSlides = ["nail-06.jpg", "nail-01.jpg", "nail-04.jpg"].map(function (name) {
            var card = cards.find(function (item) {
                return item.querySelector(".portfolio-photo").getAttribute("href") === "images/" + name;
            });
            return {
                src: "images/" + name,
                alt: card.querySelector("img").alt,
                title: card.querySelector("h3").textContent,
                category: card.querySelector(".portfolio-category").textContent,
                description: card.querySelector(".portfolio-description").textContent,
                price: card.querySelector(".portfolio-price").textContent
            };
        });
        var featuredImage = document.getElementById("featured-image");
        var featuredTitle = document.getElementById("featured-title");
        var featuredCategory = document.getElementById("featured-category");
        var featuredDescription = document.getElementById("featured-description");
        var featuredPrice = document.getElementById("featured-price");
        var featuredDots = Array.from(featured.querySelectorAll(".featured-dot"));
        var featuredPreviews = Array.from(featured.querySelectorAll(".featured-preview"));
        var featuredPause = document.getElementById("featured-pause");
        var featuredIndex = 0;
        var featuredTimer = null;
        var featuredPaused = false;
        var featuredHover = false;
        var featuredFocus = false;

        function showFeatured(index) {
            featuredIndex = (index + featuredSlides.length) % featuredSlides.length;
            var item = featuredSlides[featuredIndex];
            featuredImage.src = item.src;
            featuredImage.alt = item.alt;
            featuredTitle.textContent = item.title;
            featuredCategory.textContent = item.category.toUpperCase() + " COLLECTION";
            featuredDescription.textContent = item.description;
            featuredPrice.textContent = item.price;
            featuredDots.forEach(function (dot, i) {
                dot.classList.toggle("selected", i === featuredIndex);
                dot.setAttribute("aria-pressed", i === featuredIndex ? "true" : "false");
            });
            featuredPreviews.forEach(function (button, i) {
                var target = (featuredIndex + i + 1) % featuredSlides.length;
                var slide = featuredSlides[target];
                button.value = target;
                button.querySelector("img").src = slide.src;
                button.querySelector("img").alt = slide.title;
                button.title = "Show " + slide.title;
                button.setAttribute("aria-label", "Show " + slide.title);
            });
        }
        function setFeaturedTimer() {
            window.clearInterval(featuredTimer);
            featuredTimer = null;
            if (!featuredPaused && !featuredHover && !featuredFocus &&
                !reduceMotion.matches && !document.hidden) {
                featuredTimer = window.setInterval(function () {
                    showFeatured(featuredIndex + 1);
                }, 5000);
            }
        }
        function updateFeaturedPause() {
            featuredPause.disabled = reduceMotion.matches;
            featuredPause.textContent = reduceMotion.matches ? "Static" :
                (featuredPaused ? "Play" : "Pause");
            featuredPause.setAttribute("aria-label", reduceMotion.matches ?
                "Autoplay disabled for reduced motion" :
                (featuredPaused ? "Play slideshow" : "Pause slideshow"));
            setFeaturedTimer();
        }
        function selectFeatured(index) {
            showFeatured(index);
            setFeaturedTimer();
        }
        document.getElementById("featured-prev").addEventListener("click", function () {
            selectFeatured(featuredIndex - 1);
        });
        document.getElementById("featured-next").addEventListener("click", function () {
            selectFeatured(featuredIndex + 1);
        });
        featuredDots.forEach(function (button, i) {
            button.addEventListener("click", function () { selectFeatured(i); });
        });
        featuredPreviews.forEach(function (button) {
            button.addEventListener("click", function () { selectFeatured(Number(button.value)); });
        });
        featuredPause.addEventListener("click", function () {
            featuredPaused = !featuredPaused;
            updateFeaturedPause();
        });
        featured.addEventListener("mouseenter", function () {
            featuredHover = true; setFeaturedTimer();
        });
        featured.addEventListener("mouseleave", function () {
            featuredHover = false; setFeaturedTimer();
        });
        featured.addEventListener("focusin", function () {
            featuredFocus = true; setFeaturedTimer();
        });
        featured.addEventListener("focusout", function (event) {
            if (!featured.contains(event.relatedTarget)) {
                featuredFocus = false; setFeaturedTimer();
            }
        });
        document.addEventListener("visibilitychange", setFeaturedTimer);
        if (reduceMotion.addEventListener) {
            reduceMotion.addEventListener("change", updateFeaturedPause);
        }
        showFeatured(0);
        updateFeaturedPause();
    }

    // In-page lightbox, with next / previous and keyboard navigation.
    var lightbox = document.getElementById("portfolio-lightbox");
    var enlarged = document.getElementById("portfolio-enlarged");
    var title = document.getElementById("portfolio-lightbox-title");
    var description = document.getElementById("portfolio-lightbox-description");
    var count = document.getElementById("portfolio-lightbox-count");
    var lightboxPrice = document.getElementById("portfolio-lightbox-price");
    var close = document.getElementById("portfolio-close");
    var previous = document.getElementById("portfolio-prev");
    var next = document.getElementById("portfolio-next");
    var position = 0;
    var lastFocused = null;
    var previousOverflow = "";
    function showImage() {
        var card = visibleCards[position];
        var link = card.querySelector(".portfolio-photo");
        enlarged.src = link.getAttribute("href");
        enlarged.alt = link.querySelector("img").alt;
        title.textContent = card.querySelector("h3").textContent;
        description.textContent = card.querySelector(".portfolio-description").textContent;
        lightboxPrice.textContent = card.querySelector(".portfolio-price").textContent;
        count.textContent = (position + 1) + " / " + visibleCards.length;
    }
    function openImage(card, link) {
        position = visibleCards.indexOf(card);
        if (position < 0) { return; }
        lastFocused = link;
        previousOverflow = document.body.style.overflow;
        showImage();
        lightbox.classList.remove("is-hidden");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        close.focus();
    }
    function closeImage() {
        lightbox.classList.add("is-hidden");
        lightbox.setAttribute("aria-hidden", "true");
        document.body.style.overflow = previousOverflow;
        if (lastFocused) { lastFocused.focus(); }
    }
    function moveImage(step) {
        position = (position + step + visibleCards.length) % visibleCards.length;
        showImage();
    }
    cards.forEach(function (card) {
        var link = card.querySelector(".portfolio-photo");
        link.addEventListener("click", function (event) {
            event.preventDefault();
            openImage(card, link);
        });
    });
    previous.addEventListener("click", function () { moveImage(-1); });
    next.addEventListener("click", function () { moveImage(1); });
    close.addEventListener("click", closeImage);
    lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) { closeImage(); }
    });
    document.addEventListener("keydown", function (event) {
        if (lightbox.classList.contains("is-hidden")) { return; }
        if (event.key === "Escape") { closeImage(); }
        if (event.key === "ArrowLeft") { event.preventDefault(); moveImage(-1); }
        if (event.key === "ArrowRight") { event.preventDefault(); moveImage(1); }
        if (event.key === "Tab") {
            var controls = [close, previous, next];
            var current = controls.indexOf(document.activeElement);
            event.preventDefault();
            var target = current < 0 ? 0 : (current + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
            controls[target].focus();
        }
    });
});
