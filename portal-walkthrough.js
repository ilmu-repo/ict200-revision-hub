
(() => {
  const embedded=new URLSearchParams(location.search).get("embedded")==="1";
  document.documentElement.dataset.look=window.ICT200_STORE.getItem("ict200-reading-style")||"classic";
  if(embedded)document.body.classList.add("portal-embedded");
  else window.ICT200_PORTAL.header(true);
})();
