(function () {
  try {
    var theme = localStorage.getItem('taskflow_theme');
    var isDark =
      theme === 'dark' ||
      (theme === 'system' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.style.colorScheme = 'light';
    }

    if (localStorage.getItem('taskflow_reduced_motion') === 'true') {
      document.documentElement.classList.add('reduce-motion');
    }

    if (localStorage.getItem('taskflow_density') === 'compact') {
      document.documentElement.classList.add('density-compact');
    }
  } catch (e) {}
})();
