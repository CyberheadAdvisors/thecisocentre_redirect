// How we work: open one part of the building at a time. Without this script every panel shows as a list.
(function () {
  var root = document.getElementById("building");
  if (!root) return;
  root.classList.add("bp-on");
  function open(part) {
    root.querySelectorAll(".bp-panel").forEach(function (p) { p.classList.toggle("show", p.id === "bp-" + part); });
    root.querySelectorAll(".bp-part").forEach(function (b) {
      var on = b.getAttribute("data-part") === part;
      b.classList.toggle("on", on); b.setAttribute("aria-expanded", on ? "true" : "false");
    });
    root.querySelectorAll(".bp-stage").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-part") === part); });
  }
  root.addEventListener("click", function (e) {
    var b = e.target.closest("[data-part]");
    if (!b) return;
    open(b.getAttribute("data-part"));
    var p = document.getElementById("bp-" + b.getAttribute("data-part"));      // on a phone the panel sits below the building
    if (p) { var r = p.getBoundingClientRect(); if (r.top > window.innerHeight * 0.75 || r.bottom < 0) p.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
  });
  open("foundation");
})();
