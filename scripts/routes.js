// Built pages share the original hash router. Keep subviews and quote anchors
// in the fragment while exposing a stable document path to link crawlers.
function installRoutes(routes, initial) {
  function pathFor(hash) {
    const [page, part] = hash.split("/");
    const key = page === "#parts" || page === "#hardware" ? "#parts/" + part : page;
    return Object.hasOwn(routes, key) ? routes[key] : "/";
  }
  let currentPath;
  function syncPath() {
    const path = pathFor(location.hash);
    currentPath = path;
    if (path !== location.pathname)
      history.replaceState(history.state, "", path + location.search + location.hash);
  }
  if (!location.hash && initial)
    history.replaceState(history.state, "", location.pathname + location.search + initial);
  syncPath();
  window.addEventListener("hashchange", syncPath);

  // Back/Forward across different paths doesn't fire a native hashchange.
  window.addEventListener("popstate", () => {
    if (currentPath !== location.pathname)
      window.dispatchEvent(new HashChangeEvent("hashchange"));
  });

  // Include the path in copied links and new tabs, including dynamic search results.
  function enhance(node) {
    if (node.nodeType !== 1) return;
    if (node.matches('a[href^="#"]') && pathFor(node.hash) !== "/")
      node.setAttribute("href", pathFor(node.hash) + node.hash);
    node.querySelectorAll('a[href^="#"]').forEach(link => {
      const path = pathFor(link.hash);
      if (path !== "/") link.setAttribute("href", path + link.hash);
    });
  }
  new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(enhance);
  }).observe(document.documentElement, {subtree:true, childList:true});
  window.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || !link.hash || link.origin !== location.origin || link.target ||
        event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    event.preventDefault();
    location.hash = link.hash;
  });
}
