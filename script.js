(function () {
  'use strict';

  var THEME_STORAGE_KEY = 'pr-portfolio-theme';
  var root = document.documentElement;
  var header = document.getElementById('site-header');
  var themeToggle = document.getElementById('theme-toggle');
  var themeColorMeta = document.getElementById('theme-color-meta');
  var menuToggle = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  var copyEmailBtn = document.getElementById('copy-email-btn');
  var copyStatus = document.getElementById('copy-status');
  var yearEl = document.getElementById('current-year');

  /* ------------------------------------------------------------------------
     Footer Year
     ------------------------------------------------------------------------ */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Light / Dark Mode Toggle
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    var nextTheme = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', nextTheme);

    if (themeColorMeta) {
      themeColorMeta.setAttribute(
        'content',
        nextTheme === 'light' ? '#f8fafc' : '#0a1220'
      );
    }

    if (themeToggle) {
      var label = nextTheme === 'dark'
        ? 'Switch to light mode'
        : 'Switch to dark mode';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
    }
  }

  applyTheme(root.getAttribute('data-theme') || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (err) {
        // Ignore storage errors (e.g. private browsing restrictions)
      }
    });
  }

  /* ------------------------------------------------------------------------
     Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  }

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* ------------------------------------------------------------------------
     Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileMenu.hidden = !isOpen;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      var isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!isExpanded);
    });

    // Close drawer when a mobile link is clicked
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenuOpen(false);
      });
    });

    // Close drawer on Escape key
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    });

    // Close drawer automatically when resizing to desktop width
    window.addEventListener('resize', function () {
      if (window.innerWidth > 720) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Active Navigation Highlighting
     ------------------------------------------------------------------------ */
  var sections = Array.prototype.slice.call(
    document.querySelectorAll('main section[id]')
  );
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-link, .mobile-nav-link')
  );

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      var isMatch = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', isMatch);
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    var activeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      activeObserver.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     Subtle Scroll Fade-in Animations
     ------------------------------------------------------------------------ */
  var revealItems = Array.prototype.slice.call(
    document.querySelectorAll('.reveal')
  );
  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  /* ------------------------------------------------------------------------
     Copy Email Button
     ------------------------------------------------------------------------ */
  var copyTimer = null;

  function fallbackCopy(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch (err) {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }

  function showCopiedState() {
    if (!copyEmailBtn) return;
    var labelEl = copyEmailBtn.querySelector('.copy-label');
    copyEmailBtn.classList.add('is-copied');
    if (labelEl) {
      labelEl.textContent = 'Copied';
    }
    if (copyStatus) {
      copyStatus.textContent = 'Email address copied to clipboard.';
    }

    if (copyTimer) {
      clearTimeout(copyTimer);
    }
    copyTimer = setTimeout(function () {
      copyEmailBtn.classList.remove('is-copied');
      if (labelEl) {
        labelEl.textContent = 'Copy';
      }
      if (copyStatus) {
        copyStatus.textContent = '';
      }
    }, 2200);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      var email = copyEmailBtn.getAttribute('data-email');
      if (!email) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(email)
          .then(showCopiedState)
          .catch(function () {
            if (fallbackCopy(email)) {
              showCopiedState();
            }
          });
      } else if (fallbackCopy(email)) {
        showCopiedState();
      }
    });
  }
})();
