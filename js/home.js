document.addEventListener("DOMContentLoaded", function () {
    var slides = [
        ["images/homebanner.jpg", "Illustrative pink nail salon interior"],
        ["images/salon-extra-16.jpg", "Illustrative manicure stations"],
        ["images/salon-extra-18.jpg", "Illustrative salon waiting area"]
    ];
    var image = document.getElementById("home-slide");
    var count = document.getElementById("slide-count");
    var pause = document.getElementById("slide-pause");
    var index = 0;
    var timer = null;
    function showSlide(next) {
        index = (next + slides.length) % slides.length;
        image.src = slides[index][0];
        image.alt = slides[index][1];
        count.textContent = (index + 1) + " / " + slides.length;
    }
    function stop() {
        clearInterval(timer);
        timer = null;
        pause.textContent = "Play";
    }
    function start() {
        clearInterval(timer);
        timer = setInterval(function () { showSlide(index + 1); }, 5000);
        pause.textContent = "Pause";
    }
    document.getElementById("slide-prev").onclick = function () { stop(); showSlide(index - 1); };
    document.getElementById("slide-next").onclick = function () { stop(); showSlide(index + 1); };
    pause.onclick = function () { if (timer) { stop(); } else { start(); } };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { stop(); } else { start(); }
});
