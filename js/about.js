document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.getElementById("company-toggle");
    var details = document.getElementById("company-registration");
    if (!toggle || !details) { return; }

    details.hidden = true;
    toggle.setAttribute("aria-controls", "company-registration");
    toggle.setAttribute("aria-expanded", "false");

    toggle.onclick = function () {
        details.hidden = !details.hidden;
        toggle.setAttribute("aria-expanded", String(!details.hidden));
        toggle.textContent = details.hidden ? "Company registration" : "Hide registration";
    };
});
