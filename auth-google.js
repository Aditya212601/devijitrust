/* Devi Ji Trust — public browser configuration. Never put secret keys here. */
(() => {
  "use strict";
  const PROJECT_URL = "https://nqvbyjxlzicpqhkyxgsm.supabase.co";
  const PUBLISHABLE_KEY = "sb_publishable_hgPRhVr4eD-yj0_2h2izgQ_x2d1GmTp";
  const SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1";
  const status = document.querySelector("#auth-status");
  const message = document.querySelector("#account-message");
  const guest = document.querySelector("#account-guest");
  const profile = document.querySelector("#account-profile");
  const providers = document.querySelector("#providers");
  const google = guest?.querySelector('[data-provider="google"]');
  const donation = document.querySelector("#don-form")?.elements;
  if (!status || !message || !guest || !profile || !providers || !google || !donation) return;
  if (location.protocol !== "https:" || !["devijitrust.org", "www.devijitrust.org"].includes(location.hostname)) return;
  const returnKey = "trust-auth-return";
  const showMessage = text => { message.textContent = text; };
  const display = user => {
    profile.hidden = !user;
    guest.hidden = !!user;
    if (!user) return;
    const name = user.user_metadata?.full_name || user.user_metadata?.name || "";
    profile.elements.displayName.value = name;
    profile.elements.accountEmail.value = user.email || "";
    if (!donation.donor.value) donation.donor.value = name;
    if (!donation.email.value) donation.email.value = user.email || "";
  };
  function loadSdk() {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SDK_URL;
      script.onload = () => window.supabase?.createClient ? resolve() : reject(new Error("SDK unavailable"));
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  async function providerEnabled() {
    try {
      const response = await fetch(PROJECT_URL + "/auth/v1/settings", {
        headers: { apikey: PUBLISHABLE_KEY }, cache: "no-store"
      });
      if (!response.ok) return false;
      const settings = await response.json();
      return settings.external?.google === true;
    } catch { return false; }
  }
  async function init() {
    status.textContent = "साइन-इन सेवा से जुड़ रहे हैं…";
    try {
      await loadSdk();
      const client = window.supabase.createClient(PROJECT_URL, PUBLISHABLE_KEY, {
        auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true }
      });
      const { data } = await client.auth.getUser();
      display(data?.user);
      if (sessionStorage.getItem(returnKey) === "account") {
        sessionStorage.removeItem(returnKey);
        location.hash = "account-page";
        if (!data?.user) showMessage("साइन-इन पूरा नहीं हुआ। फिर प्रयास करें।");
      }
      const available = await providerEnabled();
      status.textContent = available ? "अपने Google खाते से साइन इन करें।" : "Google साइन-इन की स्थापना अभी जारी है। दान विवरण स्वयं भरें।";
      providers.hidden = !available;
      google.onclick = async () => {
        if (!available) return;
        google.disabled = true;
        showMessage("");
        try {
          sessionStorage.setItem(returnKey, "account");
          const { error } = await client.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: location.origin + "/" }
          });
          if (error) throw error;
        } catch {
          sessionStorage.removeItem(returnKey);
          showMessage("Google साइन-इन शुरू नहीं हो सका। फिर प्रयास करें।");
        } finally { google.disabled = false; }
      };
      profile.onsubmit = async event => {
        event.preventDefault();
        const name = profile.elements.displayName.value.trim();
        if (!name || name.length > 150) { showMessage("कृपया 150 अक्षरों तक का नाम लिखें।"); return; }
        const button = profile.querySelector('[type="submit"]');
        button.disabled = true;
        try {
          const { data, error } = await client.auth.updateUser({ data: { full_name: name } });
          if (error) throw error;
          display(data.user);
          donation.donor.value = name;
          showMessage("नाम सहेजा गया।");
        } catch { showMessage("नाम सहेजा नहीं जा सका।"); }
        finally { button.disabled = false; }
      };
      document.querySelector("#sign-out").onclick = async () => {
        try {
          const { error } = await client.auth.signOut({ scope: "local" });
          if (error) throw error;
          display(null); donation.donor.value = ""; donation.email.value = "";
          showMessage("साइन आउट हो गया।");
        } catch { showMessage("साइन आउट नहीं हो सका।"); }
      };
      client.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT") { display(null); donation.donor.value = ""; donation.email.value = ""; }
        if (event === "SIGNED_IN" || event === "USER_UPDATED") display(session?.user);
      });
    } catch { status.textContent = "साइन-इन सेवा से कनेक्शन नहीं हो सका। दान विवरण स्वयं भरें।"; }
  }
  // Avoid blocking the rest of the website if the remote SDK is unavailable.
  void init();
})();
