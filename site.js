// Velg språk: engelsk hvis nettleseren er engelsk, ellers norsk. Brukeren kan bytte når som helst.
(function(){
  const root = document.documentElement;
  function setLang(lang){
    root.classList.toggle("en", lang === "en");
    root.lang = lang === "en" ? "en" : "nb";
    document.querySelectorAll("[data-lang]").forEach(b=>b.classList.toggle("on", b.dataset.lang === lang));
  }
  document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click", ()=>setLang(b.dataset.lang)));
  setLang((navigator.language || "nb").toLowerCase().startsWith("en") ? "en" : "no");
})();
