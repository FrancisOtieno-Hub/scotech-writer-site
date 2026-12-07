// The download buttons already point straight at the newest installer
// (releases/latest/download/ScoTechWriter-Setup.exe), so a click downloads at once with no script
// and no GitHub API call. This script only fills in the version, size and checksum when it can: from releases.json on this site, or the GitHub API if that file is missing.
(function () {
  var REPO = "FrancisOtieno-Hub/scotech-writer-site";
  document.getElementById("yr").textContent = new Date().getFullYear();
  function show(ver, size, sha) {
    var mb = (size / 1048576).toFixed(1);
    ["dl-main", "dl-btn"].forEach(function (id) {
      var el = document.getElementById(id);
      el.textContent = "Download for Windows" + (ver ? " (v" + ver + ")" : "");
    });
    document.getElementById("dl-meta").textContent = "Version " + ver + " · " + mb + " MB · Windows 10 or 11 · no account, no ads";
    document.getElementById("dl-info").textContent = "Version " + ver + " · " + mb + " MB · Windows 10 or 11, 64-bit";
    if (sha && /^[0-9a-f]{64}$/i.test(sha)) {
      document.getElementById("sha").textContent = sha.toLowerCase();
      document.getElementById("sha-line").hidden = false;
    }
  }
  // 1. releases.json, written by the release workflow and served from this site: no GitHub limits.
  // 2. Only if that file is missing or unreadable: the GitHub API.
  function fromApi() {
    return fetch("https://api.github.com/repos/" + REPO + "/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (rel) {
        var a = (rel.assets || []).filter(function (x) { return /-\d+\.\d+\.\d+-Setup\.exe$/i.test(x.name); })[0];
        if (!a) return;
        show((rel.tag_name || "").replace(/^v/, ""), a.size, a.digest && /^sha256:/.test(a.digest) ? a.digest.slice(7) : "");
      });
  }
  fetch("releases.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
    .then(function (d) {
      if (!d || !/^\d+\.\d+\.\d+$/.test(d.version) || !(d.size > 0)) return Promise.reject();
      show(d.version, d.size, d.sha256);
    })
    .catch(fromApi)
    .catch(function () {});
})();
