/**
 * M Surya Teja - Portfolio Interactive Behaviors
 * Handles Accordion State (Individual & Collapse/Expand All),
 * Clipboard Copy with Toast, and Print Actions.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const projectCards = Array.from(document.querySelectorAll('.project-tab-card'));
  const toggleAllBtn = document.getElementById('toggleAllTabsBtn');
  const toggleAllLabel = document.getElementById('toggleAllTabsLabel');
  const toast = document.getElementById('toastNotification');
  const printBtn = document.getElementById('printBtn');
  const backToTopBtn = document.getElementById('backToTopBtn');
  const currentYearSpan = document.getElementById('currentYear');

  // Set current year
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  /* ==========================================================================
     0. Theme Switching (Terminal Emerald & Minimal Obsidian)
     ========================================================================== */
  const themeSelect = document.getElementById('themeSelect');
  const themeQuickButtons = Array.from(document.querySelectorAll('.theme-quick-btn'));
  const validThemes = ['emerald', 'obsidian'];
  let savedTheme = localStorage.getItem('surya_portfolio_theme') || 'emerald';
  if (!validThemes.includes(savedTheme)) {
    savedTheme = 'emerald';
  }

  function applyTheme(themeName) {
    document.documentElement.setAttribute('data-theme', themeName);
    if (themeSelect) {
      themeSelect.value = themeName;
    }

    // Update active state on quick buttons
    themeQuickButtons.forEach(btn => {
      if (btn.getAttribute('data-set-theme') === themeName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    localStorage.setItem('surya_portfolio_theme', themeName);
  }

  // Initialize theme
  applyTheme(savedTheme);

  // Dropdown selector change
  if (themeSelect) {
    themeSelect.addEventListener('change', (e) => {
      applyTheme(e.target.value);
      const selectedOptionText = themeSelect.options[themeSelect.selectedIndex].text;
      showToast(`Theme: ${selectedOptionText}`);
    });
  }

  // Quick theme buttons click
  themeQuickButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTheme = btn.getAttribute('data-set-theme');
      applyTheme(targetTheme);
      showToast(`Theme: ${btn.textContent.trim()}`);
    });
  });

  /* ==========================================================================
     1. Accordion Controls: Individual & Global Toggle
     ========================================================================== */

  // Initially collapse all project cards by default
  projectCards.forEach((card) => {
    const header = card.querySelector('.project-tab-header');
    card.classList.remove('is-open');
    header.setAttribute('aria-expanded', 'false');
  });
  updateToggleAllButtonState();

  // Individual Tab Toggle
  projectCards.forEach((card) => {
    const header = card.querySelector('.project-tab-header');
    
    // Click event
    header.addEventListener('click', (e) => {
      // Don't toggle if clicking an interactive link inside header
      if (e.target.closest('a') || e.target.closest('button')) return;
      toggleCard(card);
    });

    // Keyboard accessibility (Enter / Space)
    header.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCard(card);
      }
    });
  });

  function toggleCard(card) {
    const isOpen = card.classList.contains('is-open');
    const header = card.querySelector('.project-tab-header');

    if (isOpen) {
      card.classList.remove('is-open');
      header.setAttribute('aria-expanded', 'false');
    } else {
      card.classList.add('is-open');
      header.setAttribute('aria-expanded', 'true');
    }
    updateToggleAllButtonState();
  }

  // Global "Collapse All" / "Expand All"
  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const anyOpen = projectCards.some(card => card.classList.contains('is-open'));

      if (anyOpen) {
        // Collapse all
        projectCards.forEach(card => {
          card.classList.remove('is-open');
          card.querySelector('.project-tab-header').setAttribute('aria-expanded', 'false');
        });
      } else {
        // Expand all
        projectCards.forEach(card => {
          card.classList.add('is-open');
          card.querySelector('.project-tab-header').setAttribute('aria-expanded', 'true');
        });
      }
      updateToggleAllButtonState();
    });
  }

  function updateToggleAllButtonState() {
    if (!toggleAllBtn || !toggleAllLabel) return;
    const anyOpen = projectCards.some(card => card.classList.contains('is-open'));

    if (anyOpen) {
      toggleAllLabel.textContent = 'Collapse All Tabs';
      toggleAllBtn.setAttribute('aria-expanded', 'true');
    } else {
      toggleAllLabel.textContent = 'Expand All Tabs';
      toggleAllBtn.setAttribute('aria-expanded', 'false');
    }
  }

  /* ==========================================================================
     2. Copy to Clipboard Functionality
     ========================================================================== */
  const copyButtons = document.querySelectorAll('[data-copy]');
  copyButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const textToCopy = btn.getAttribute('data-copy');
      
      try {
        await navigator.clipboard.writeText(textToCopy);
        showToast(`Copied "${textToCopy}" to clipboard!`);
      } catch (err) {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast(`Copied "${textToCopy}" to clipboard!`);
      }
    });
  });

  let toastTimeout = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }

  /* ==========================================================================
     3. Print & Back to Top Actions
     ========================================================================== */
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      // Ensure all tabs are expanded when user triggers print
      projectCards.forEach(card => {
        card.classList.add('is-open');
        card.querySelector('.project-tab-header').setAttribute('aria-expanded', 'true');
      });
      window.print();
    });
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
