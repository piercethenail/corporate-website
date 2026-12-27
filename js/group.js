// Group page only: display actual student photos when available.
document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".am-member-photo img").forEach(function (photo) {
        function displayPhoto() {
            if (photo.naturalWidth > 0) { photo.classList.add("am-loaded"); }
        }
        photo.addEventListener("load", displayPhoto);
        if (photo.complete) { displayPhoto(); }
    });
});
