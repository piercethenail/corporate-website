document.addEventListener("DOMContentLoaded", function () {
    // If the official logo is missing or misnamed, show the text wordmark instead.
    Array.prototype.forEach.call(document.querySelectorAll(".tips-brand-original"), function (img) {
        var fallback = img.previousElementSibling;
        function showLogo() {
            if (img.naturalWidth > 0) {
                img.classList.add("is-loaded");
                if (fallback) { fallback.classList.add("is-hidden"); }
            }
        }
        function showFallback() {
            img.classList.remove("is-loaded");
            if (fallback) { fallback.classList.remove("is-hidden"); }
        }
        img.addEventListener("load", showLogo);
        img.addEventListener("error", showFallback);
        if (img.complete) { if (img.naturalWidth > 0) { showLogo(); } else { showFallback(); } }
    });
    // Pause the other tutorial when a different video starts.
    var videos = document.querySelectorAll(".care-video-frame video");
    Array.prototype.forEach.call(videos, function (video) {
        video.addEventListener("play", function () {
            Array.prototype.forEach.call(videos, function (other) {
                if (other !== video) { other.pause(); }
            });
        });
    });
});
