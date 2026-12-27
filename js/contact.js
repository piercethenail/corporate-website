document.addEventListener("DOMContentLoaded", function () {
    var button = document.getElementById("copy-address");
    var address = document.getElementById("salon-address");
    var result = document.getElementById("copy-result");
    result.setAttribute("role", "status");
    button.onclick = function () {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(address.textContent).then(function () {
                result.textContent = "Address copied.";
            }).catch(selectAddress);
        } else {
            selectAddress();
        }
    };
    function selectAddress() {
        var selection = window.getSelection();
        var range = document.createRange();
        range.selectNodeContents(address);
        selection.removeAllRanges();
        selection.addRange(range);
        result.textContent = "Address selected. Copy it using your device.";
    }
});
