/*
 * Money Manager AI — Supabase email OTP authentication
 * Fill in SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY below.
 * The publishable/anon key is designed for browser use. NEVER put a service_role key here.
 */
(() => {
  const SUPABASE_URL = "https://hrypfdvpauswlrknidiv.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HMXaJS85qLqgJh02RTUUWA_PFZsSZA6";
  const authScreen = document.getElementById("authScreen");
  const appShell = document.getElementById("appShell");
  const emailForm = document.getElementById("emailForm");
  const otpForm = document.getElementById("otpForm");
  const emailInput = document.getElementById("authEmail");
  const otpInput = document.getElementById("authOtp");
  const message = document.getElementById("authMessage");
  const emailPill = document.getElementById("userEmailPill");
  let pendingEmail = "";

  const configured = !SUPABASE_URL.includes("PASTE_") &&
    !SUPABASE_PUBLISHABLE_KEY.includes("PASTE_") &&
    window.supabase?.createClient;

  if (!configured) {
    message.textContent = "Setup required: add your Supabase Project URL and publishable key in supabase-auth.js.";
    emailForm.querySelector("button").disabled = true;
    emailForm.querySelector("button").style.opacity = ".55";
    return;
  }

  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  function showSignedIn(session) {
    authScreen.classList.add("hidden");
    appShell.classList.remove("hidden");
    if (emailPill) emailPill.textContent = session.user.email || "Signed in";
  }

  function showSignedOut() {
    appShell.classList.add("hidden");
    authScreen.classList.remove("hidden");
  }

  emailForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    pendingEmail = emailInput.value.trim().toLowerCase();
    message.textContent = "Sending your verification code…";
    const { error } = await client.auth.signInWithOtp({
      email: pendingEmail,
      options: { shouldCreateUser: true }
    });
    if (error) {
      message.textContent = error.message;
      return;
    }
    emailForm.classList.add("hidden");
    otpForm.classList.remove("hidden");
    message.textContent = "Check your email for the one-time code.";
    otpInput.focus();
  });

  otpForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const token = otpInput.value.trim();
    if (!/^\d{6}$/.test(token)) {
      message.textContent = "Enter the 6-digit code from your email.";
      return;
    }
    message.textContent = "Verifying your code…";
    const { data, error } = await client.auth.verifyOtp({
      email: pendingEmail,
      token,
      type: "email"
    });
    if (error) {
      message.textContent = error.message;
      return;
    }
    if (data.session) showSignedIn(data.session);
  });

  document.getElementById("backToEmail").addEventListener("click", () => {
    otpForm.classList.add("hidden");
    emailForm.classList.remove("hidden");
    otpInput.value = "";
    message.textContent = "";
  });

  document.getElementById("signOutBtn").addEventListener("click", async () => {
    message.textContent = "";
    const { error } = await client.auth.signOut();
    if (error) {
      alert("Could not sign out: " + error.message);
      return;
    }
    showSignedOut();
  });

  client.auth.onAuthStateChange((_event, session) => {
    if (session) showSignedIn(session);
    else showSignedOut();
  });

  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      message.textContent = error.message;
      showSignedOut();
    } else if (data.session) showSignedIn(data.session);
    else showSignedOut();
  });
})();
