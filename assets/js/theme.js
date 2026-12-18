(function () {
  var saved = localStorage.getItem('kunuz-theme');
  var theme = saved || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;

  function updateButton() {
    var b = document.getElementById('theme-toggle');
    if (!b) return;
    var dark = document.documentElement.dataset.theme === 'dark';
    b.textContent = dark ? '☀' : '☾';
    b.setAttribute('aria-label', dark ? 'Light mode' : 'Dark mode');
  }

  window.toggleTheme = function () {
    var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('kunuz-theme', next);
    updateButton();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateButton);
  } else {
    updateButton();
  }
})();
