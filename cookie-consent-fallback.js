(function () {
  var KEY = "ians_cookie_consent";
  var EVENT_NAME = "ians:cookie-consent-changed";
  var MAX_AGE = 60 * 60 * 24 * 365;

  function isValue(value) {
    return value === "accepted" || value === "rejected";
  }

  function readCookie() {
    var prefix = KEY + "=";
    var parts = document.cookie.split(";");
    for (var i = 0; i < parts.length; i += 1) {
      var item = parts[i].trim();
      if (item.indexOf(prefix) === 0) {
        var value = item.slice(prefix.length);
        return isValue(value) ? value : null;
      }
    }
    return null;
  }

  function readValue() {
    try {
      var stored = window.localStorage.getItem(KEY);
      if (isValue(stored)) return stored;
    } catch {}
    return readCookie();
  }

  function persistValue(value) {
    try {
      window.localStorage.setItem(KEY, value);
    } catch {}
    document.cookie = KEY + "=" + value + "; Path=/; Max-Age=" + MAX_AGE + "; SameSite=Lax";
    window.dispatchEvent(new Event(EVENT_NAME));
  }

  function hideBanner() {
    var banner = document.getElementById("cookie-consent-banner");
    if (banner) {
      banner.style.display = "none";
    }
  }

  function attach() {
    var current = readValue();
    if (current) {
      hideBanner();
      return;
    }

    var buttons = document.querySelectorAll("[data-cookie-action]");
    buttons.forEach(function (button) {
      button.addEventListener(
        "click",
        function () {
          var action = button.getAttribute("data-cookie-action");
          if (!isValue(action)) return;
          persistValue(action);
          hideBanner();
        },
        { passive: true }
      );
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attach);
  } else {
    attach();
  }
})();
