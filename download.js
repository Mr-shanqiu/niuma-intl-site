/* Platform recommendation + soft follow gate (no verification: we only prompt). */
(function () {
  var FOLLOW_URL = "https://x.com/Shanqiuwong";
  var STORAGE_KEY = "ccm_follow_clicked";
  /* Real installer URLs are filled in when the signed 0.9.6 release is published. */
  var DOWNLOADS = {
    windows: "https://merit.zqscreen.cn/downloads/niuma-merit-0.9.6-windows.exe",
    macos: "https://merit.zqscreen.cn/downloads/niuma-merit-0.9.6-macos.zip"
  };

  function lang() { return document.documentElement.lang || "en"; }
  function text(key, fallback) {
    var dict = window.CCM_I18N || {};
    var d = dict[lang()] || dict.en || {};
    return d[key] || (dict.en && dict.en[key]) || fallback;
  }
  function detectPlatform() {
    var platform = "";
    try {
      platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    } catch (e) {}
    var signature = (platform + " " + (navigator.userAgent || "")).toLowerCase();
    if (signature.indexOf("win") !== -1) return "windows";
    if (signature.indexOf("mac") !== -1) return "macos";
    return null;
  }

  function applyGate() {
    var unlocked = false;
    try { unlocked = window.localStorage.getItem(STORAGE_KEY) === "1"; } catch (e) {}
    var ready = document.getElementById("download-ready");
    if (ready) ready.hidden = !unlocked;
    document.querySelectorAll("[data-real-download]").forEach(function (link) {
      var platform = link.getAttribute("data-real-download");
      var url = DOWNLOADS[platform] || "";
      if (url) {
        link.href = url;
        link.removeAttribute("aria-disabled");
      } else {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var detected = detectPlatform();
    document.querySelectorAll("[data-platform]").forEach(function (card) {
      var platform = card.getAttribute("data-platform");
      var recommended = platform === detected;
      card.setAttribute("data-recommended", recommended ? "true" : "false");
      var status = card.querySelector("[data-platform-status]");
      if (status) {
        var key = recommended ? "download.detected" : "download." + platform + "Req";
        status.setAttribute("data-i18n", key);
        status.textContent = text(key, status.textContent);
      }
    });

    document.querySelectorAll("[data-follow-link]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        var ok = window.confirm(text("download.gateBody",
          "This will open our X profile (@Shanqiuwong) in a new tab. Follow us, then come back to this page to download."));
        if (!ok) { event.preventDefault(); return; }
        try { window.localStorage.setItem(STORAGE_KEY, "1"); } catch (e) {}
        applyGate();
      });
    });

    applyGate();
    window.addEventListener("focus", applyGate);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) applyGate();
    });
  });
})();
