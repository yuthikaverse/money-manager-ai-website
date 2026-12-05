
/*
 * Money Manager AI — Supabase Magic Link Authentication
 */
(() => {
  const SUPABASE_URL = "https://hrypfdvpauswlrknidiv.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HMXaJS85qLqgJh02RTUUWA_PFZsSZA6";

  const WEBSITE_URL =
    "https://yuthikaverse.github.io/money-manager-ai-website/";

  const authScreen = document.getElementById("authScreen");
  const appShell = document.getElementById("appShell");
  const emailForm = document.getElementById("emailForm");
  const emailInput = document.getElementById("authEmail");
  const message = document.getElementById("authMessage");
  const emailPill = document.getElementById("userEmailPill");

  if (!window.supabase?.createClient) {
    message.textContent = "Supabase library could not be loaded.";
    return;
  }

  if (SUPABASE_PUBLISHABLE_KEY === "YOUR_EXISTING_PUBLISHABLE_KEY") {
    message.textContent = "Please add your existing Supabase publishable key.";
    return;
  }

  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  function showSignedIn(session) {
    if (!session) return;

    authScreen.classList.add("hidden");
    appShell.classList.remove("hidden");

    if (emailPill) {
      emailPill.textContent = session.user.email || "Signed in";
    }
  }

  function showSignedOut() {
    appShell.classList.add("hidden");
    authScreen.classList.remove("hidden");
  }

  emailForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim().toLowerCase();

    if (!email) {
      message.textContent = "Please enter your email address.";
      return;
    }

    message.textContent = "Sending your sign-in link…";

    const button = emailForm.querySelector("button");
    if (button) button.disabled = true;

    try {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: WEBSITE_URL
        }
      });

      if (error) throw error;

      message.textContent =
        "Check your email and click the sign-in link to access your account.";

    } catch (error) {
      message.textContent = error.message;
    } finally {
      if (button) button.disabled = false;
    }
  });

  document.getElementById("signOutBtn").addEventListener(
    "click",
    async () => {
      const { error } = await client.auth.signOut();

      if (error) {
        message.textContent = error.message;
        return;
      }

      showSignedOut();
    }
  );

  client.auth.onAuthStateChange((_event, session) => {
    if (session) showSignedIn(session);
    else showSignedOut();
  });

  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      message.textContent = error.message;
      showSignedOut();
    } else if (data.session) {
      showSignedIn(data.session);
    } else {
      showSignedOut();
    }
  });
})();
