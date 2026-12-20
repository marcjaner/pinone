(() => {
  const config = $("#account-client");
  if (!config || !window.supabase) return;
  const client = window.supabase.createClient(config.dataset.url, config.dataset.key, {
    auth: { flowType: "pkce" },
  });
  const button = $("#account"), panel = $("#account-panel");
  const message = text => { $("#account-message").textContent = text; };
  let registering = false;
  let user, timer, generation = 0, busy = false, again = false;
  function refresh() {
    $("#complete")?.refresh();
    if ($("#expand-all")) contents();
  }
  function schedule(delay = 350) {
    clearTimeout(timer);
    if (user) timer = setTimeout(sync, delay);
  }
  async function sync() {
    if (!user) return;
    if (busy) { again = true; return; }
    busy = true;
    const run = generation;
    const before = JSON.stringify(progress.snapshot());
    message("Syncing…");
    try {
      if (!await progress.sync(client) || run !== generation) return;
      if (before !== JSON.stringify(progress.snapshot())) refresh();
      message("Progress synced");
      if (progress.offerMerge) {
        $("#merge").hidden = false;
        if (!panel.open && !dialog.open) panel.showModal();
      }
    } catch {
      if (run !== generation) return;
      message("Sync failed. Retrying in one minute.");
      schedule(60000);
    } finally {
      if (run === generation) {
        busy = false;
        if (again) { again = false; schedule(); }
      }
    }
  }
  function sessionChanged(session) {
    const next = session?.user || null;
    if (next?.id === user?.id && user !== undefined) return;
    generation++;
    busy = again = false;
    user = next;
    progress.select(user?.id || null);
    finishSessionRestore();
    $("#email-login").reset();
    setMode(false);
    button.hidden = false;
    button.textContent = $("#account-title").textContent = user ? "Account" : "Sign in";
    $("#signed-in").hidden = !user;
    $("#signed-out").hidden = !!user;
    $("#identity").textContent = user?.email || "";
    $("#merge").hidden = true;
    message("");
    refresh();
    schedule(0);
  }
  function setMode(create) {
    registering = create;
    const password = $("#email-login input[type=password]");
    password.autocomplete = create ? "new-password" : "current-password";
    password.placeholder = create ? `Password (${password.minLength}+ characters)` : "Password";
    $("#submit-account").textContent = $("#account-title").textContent =
      create ? "Create account" : "Sign in";
    $("#switch-account").textContent = create ? "Back to sign in" : "Create account";
    $("#recovery").hidden = !create;
    message("");
  }
  async function authenticate(action) {
    const buttons = panel.querySelectorAll("button:not(#account-close)");
    buttons.forEach(b => b.disabled = true);
    message("Please wait…");
    try {
      const { error } = await action();
      if (error) throw error;
      message("");
      panel.close();
    } catch (error) {
      message(error.status === 429 ? "Too many attempts. Try again later."
        : error.code === "invalid_credentials" ? "Incorrect email or password."
        : registering ? "Could not create account. Try signing in or use a different email."
        : "Account request failed. Please try again.");
    } finally {
      buttons.forEach(b => b.disabled = false);
    }
  }
  button.onclick = () => panel.showModal();
  $("#account-close").onclick = () => panel.close();
  panel.onclose = () => { $("#email-login input[type=password]").value = ""; };
  $("#switch-account").onclick = () => setMode(!registering);
  $("#email-login").onsubmit = event => {
    event.preventDefault();
    const credentials = {
      email: $("#email-login input[type=email]").value.trim(),
      password: $("#email-login input[type=password]").value,
    };
    authenticate(() => registering ? client.auth.signUp(credentials)
      : client.auth.signInWithPassword(credentials));
  };
  $("#logout").onclick = () => authenticate(() => client.auth.signOut({ scope: "local" }));
  $("#retry").onclick = sync;
  for (const id of ["combine", "skip"]) {
    $("#" + id).onclick = () => {
      progress.decideMerge(id === "combine");
      $("#merge").hidden = true;
      refresh();
      panel.close();
    };
  }
  window.addEventListener("progress-edit", () => { message("Changes pending"); schedule(); });
  window.addEventListener("online", () => schedule(0));
  window.addEventListener("focus", () => schedule(0));
  client.auth.onAuthStateChange((event, session) => {
    setTimeout(() => sessionChanged(session), 0);
  });
})();
