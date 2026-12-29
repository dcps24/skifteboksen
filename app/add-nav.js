// One navigation rule for all app screens: inside the app view, ask the page that holds this screen to switch;
// opened on its own, follow the link. Home is the site root, one level above /app.
document.addEventListener("click", function (e) {
  var b = e.target.closest("[data-go]"); if (!b) return;
  e.preventDefault();
  var view = b.getAttribute("data-go");
  if (window.parent !== window) { window.parent.postMessage({ skifteboksenView: view }, "*"); return; }
  var map = { home: "home.html", add: "add.html", next: "status.html" };
  window.location.href = map[view];
});
