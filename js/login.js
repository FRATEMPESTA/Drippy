(() => {
  const form = document.getElementById('loginForm');
  const msg = document.getElementById('msg');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const user = document.getElementById('email').value.trim();
    const pass = document.getElementById('password').value;

    if (!user || !pass) {
      msg.style.color = '#f07373';
      msg.textContent = 'Inserisci email/username e password';
      return;
    }

    msg.style.color = '#9ce69c';
    msg.textContent = 'Accesso in corso...';
    // Qui va la chiamata al tuo server di autenticazione
  });
})();