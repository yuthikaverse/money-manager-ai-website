const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// This is intentionally a demo-only form. Connect a form provider or backend before launch.
const form = document.getElementById('signupForm');
const message = document.getElementById('formMessage');
form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = document.getElementById('email').value.trim();
  const interest = document.getElementById('interest').value;
  const text = `Money Manager AI early access request\nEmail: ${email}\nInterested in: ${interest}`;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      message.textContent = 'Request details copied. The site owner must connect an email-list service to receive signups.';
    }).catch(() => {
      message.textContent = 'This demo does not send or store your request yet. Please contact the site owner directly.';
    });
  } else {
    message.textContent = 'This demo does not send or store your request yet. Please contact the site owner directly.';
  }
});
