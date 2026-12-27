document.addEventListener("DOMContentLoaded", function () {
    var buttons = document.querySelectorAll(".am-fold-toggle");
    buttons.forEach(function (button, index) {
        var panel = button.parentNode.nextElementSibling;
        panel.id = "about-panel-" + index;
        button.setAttribute("aria-controls", panel.id);
        function setOpen(open) {
            panel.hidden = !open;
            button.setAttribute("aria-expanded", String(open));
            button.querySelector("span").textContent = open ? "−" : "+";
        }
        setOpen(index === 0);
        button.onclick = function () { setOpen(panel.hidden); };
    });
});
