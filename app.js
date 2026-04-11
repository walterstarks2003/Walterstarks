/**
 * VISUAL ANALYSIS SYSTEM — APPLICATION CORE
 * Handles image loading, analysis session management,
 * history persistence, filtering, and UI state.
 */

'use strict';

// ─── STATE ────────────────────────────────────────────────────────────────────

const AppState = {
  currentImage: null,      // { dataUrl, name, width, height, size, type }
  currentTags: [],         // string[]
  currentNotes: '',        // string
  currentPrompt: '',       // generated prompt text
  activeMode: 'full',      // 'full' | 'quick' | 'brand' | 'aesthetic' | 'production' | 'strategy'
  activeModules: [],       // module ids selected
  filterTags: [],          // active filter tags for history
  history: [],             // saved analyses
  stats: {
    total: 0,
    allTags: {},           // tag → count
  }
};

// ─── STORAGE ──────────────────────────────────────────────────────────────────

const Storage = {
  HISTORY_KEY: 'vas_history_v1',

  load() {
    try {
      const raw = localStorage.getItem(this.HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn('Storage load failed:', e);
      return [];
    }
  },

  save(history) {
    try {
      localStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        Toast.show('Storage full — oldest entries removed.', 'warn');
        // Remove oldest 5 entries and retry
        history.splice(0, 5);
        try {
          localStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
        } catch (_) {}
      }
    }
  },

  clear() {
    localStorage.removeItem(this.HISTORY_KEY);
  }
};

// ─── TOAST NOTIFICATIONS ──────────────────────────────────────────────────────

const Toast = {
  container: null,

  init() {
    this.container = document.getElementById('toast-container');
  },

  show(message, type = 'info', duration = 3000) {
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `
      <span>${type === 'success' ? '✓' : type === 'warn' ? '⚠' : 'ℹ'}</span>
      <span>${message}</span>
    `;
    this.container.appendChild(el);

    setTimeout(() => {
      el.style.animation = 'fadeOut 0.3s ease forwards';
      setTimeout(() => el.remove(), 300);
    }, duration);
  }
};

// ─── IMAGE HANDLER ────────────────────────────────────────────────────────────

const ImageHandler = {
  fileInput: null,
  dropZone: null,

  init() {
    this.fileInput = document.getElementById('file-input');
    this.dropZone  = document.getElementById('drop-zone');

    this.fileInput.addEventListener('change', (e) => {
      if (e.target.files[0]) this.processFile(e.target.files[0]);
    });

    this.dropZone.addEventListener('click', () => this.fileInput.click());
    document.getElementById('browse-link').addEventListener('click', (e) => {
      e.stopPropagation();
      this.fileInput.click();
    });

    this.dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.dropZone.classList.add('drag-over');
    });

    this.dropZone.addEventListener('dragleave', () => {
      this.dropZone.classList.remove('drag-over');
    });

    this.dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      this.dropZone.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        this.processFile(file);
      } else {
        Toast.show('Please drop an image file.', 'warn');
      }
    });

    // Paste support
    document.addEventListener('paste', (e) => {
      const items = (e.clipboardData || e.originalEvent?.clipboardData)?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) this.processFile(file);
          break;
        }
      }
    });
  },

  processFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        AppState.currentImage = {
          dataUrl: e.target.result,
          name: file.name || 'pasted-image.png',
          width: img.naturalWidth,
          height: img.naturalHeight,
          size: file.size,
          type: file.type,
          loadedAt: new Date().toISOString()
        };
        UI.showImage(AppState.currentImage);
        Toast.show('Image loaded — ready to analyze.', 'success');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};

// ─── TAGS HANDLER ────────────────────────────────────────────────────────────

const TagsHandler = {
  init() {
    const input = document.getElementById('tag-input');

    input.addEventListener('keydown', (e) => {
      if (['Enter', ',', 'Tab'].includes(e.key)) {
        e.preventDefault();
        const val = input.value.trim().toLowerCase().replace(/[^a-z0-9-_ ]/g, '');
        if (val && !AppState.currentTags.includes(val)) {
          AppState.currentTags.push(val);
          this.render();
        }
        input.value = '';
      } else if (e.key === 'Backspace' && input.value === '' && AppState.currentTags.length) {
        AppState.currentTags.pop();
        this.render();
      }
    });
  },

  render() {
    const container = document.getElementById('tags-container');
    const input = document.getElementById('tag-input');

    // Clear existing chips (not the input)
    container.querySelectorAll('.tag-chip').forEach(el => el.remove());

    AppState.currentTags.forEach((tag, i) => {
      const chip = document.createElement('span');
      chip.className = 'tag-chip';
      chip.innerHTML = `${tag}<button class="tag-remove" aria-label="Remove tag">×</button>`;
      chip.querySelector('.tag-remove').addEventListener('click', () => {
        AppState.currentTags.splice(i, 1);
        this.render();
      });
      container.insertBefore(chip, input);
    });
  },

  addFromSuggestion(tag) {
    if (!AppState.currentTags.includes(tag)) {
      AppState.currentTags.push(tag);
      this.render();
    }
  }
};

// ─── PROMPT BUILDER ──────────────────────────────────────────────────────────

const PromptBuilder = {
  init() {
    // Module toggles
    document.querySelectorAll('.module-toggle input').forEach(cb => {
      cb.addEventListener('change', () => {
        this.syncActiveModules();
        cb.closest('.module-toggle').classList.toggle('active', cb.checked);
      });
    });

    // Mode buttons
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        AppState.activeMode = btn.dataset.mode;
        this.applyMode(AppState.activeMode);
      });
    });

    // Generate button
    document.getElementById('generate-btn').addEventListener('click', () => this.generate());

    // Init module state
    this.selectAll();
  },

  syncActiveModules() {
    AppState.activeModules = Array.from(
      document.querySelectorAll('.module-toggle input:checked')
    ).map(cb => cb.dataset.module);
  },

  selectAll() {
    document.querySelectorAll('.module-toggle input').forEach(cb => {
      cb.checked = true;
      cb.closest('.module-toggle').classList.add('active');
    });
    this.syncActiveModules();
  },

  selectNone() {
    document.querySelectorAll('.module-toggle input').forEach(cb => {
      cb.checked = false;
      cb.closest('.module-toggle').classList.remove('active');
    });
    this.syncActiveModules();
  },

  applyMode(mode) {
    const presets = {
      full:       null, // all modules
      quick:      [],
      brand:      ['metadata', 'brand', 'psychology', 'strategy'],
      aesthetic:  ['aesthetic', 'composition', 'environment', 'patterns'],
      production: ['environment', 'composition', 'replication'],
      strategy:   ['strategy', 'psychology', 'patterns']
    };

    if (mode === 'full') {
      this.selectAll();
      return;
    }

    this.selectNone();
    const selected = presets[mode] || [];
    selected.forEach(id => {
      const cb = document.querySelector(`.module-toggle input[data-module="${id}"]`);
      if (cb) {
        cb.checked = true;
        cb.closest('.module-toggle').classList.add('active');
      }
    });
    this.syncActiveModules();
  },

  generate() {
    if (!AppState.currentImage) {
      Toast.show('Upload an image first.', 'warn');
      return;
    }

    const mode = AppState.activeMode;
    let prompt;

    // Get existing tags and aesthetics from history for context
    const existingTags = Object.keys(AppState.stats.allTags).sort(
      (a, b) => AppState.stats.allTags[b] - AppState.stats.allTags[a]
    ).slice(0, 20);

    const context = { existingTags };

    if (mode === 'quick') {
      prompt = PromptEngine.buildQuickPrompt();
    } else if (['brand', 'aesthetic', 'production', 'strategy'].includes(mode)) {
      prompt = PromptEngine.buildDeepDivePrompt(mode, context);
    } else {
      prompt = PromptEngine.buildPrompt(AppState.activeModules, context);
    }

    // Append user notes to prompt if present
    const notes = document.getElementById('notes-field').value.trim();
    if (notes) {
      prompt += `\n\n---\n## CREATOR CONTEXT NOTES\n${notes}`;
    }

    // Append current tags
    if (AppState.currentTags.length) {
      prompt += `\n\n**My tags for this image**: ${AppState.currentTags.join(', ')}`;
    }

    AppState.currentPrompt = prompt;
    UI.showPrompt(prompt);
    Toast.show('Prompt generated.', 'success', 2000);
  }
};

// ─── HISTORY MANAGER ─────────────────────────────────────────────────────────

const HistoryManager = {
  init() {
    AppState.history = Storage.load();
    this.recomputeStats();
    this.render();

    document.getElementById('save-btn').addEventListener('click', () => this.save());
    document.getElementById('clear-history-btn').addEventListener('click', () => this.confirmClear());
  },

  save() {
    if (!AppState.currentImage) {
      Toast.show('No image to save.', 'warn');
      return;
    }
    if (!AppState.currentPrompt) {
      Toast.show('Generate a prompt first.', 'warn');
      return;
    }

    const entry = {
      id: `vas_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString(),
      image: AppState.currentImage,
      tags: [...AppState.currentTags],
      notes: document.getElementById('notes-field').value.trim(),
      prompt: AppState.currentPrompt,
      mode: AppState.activeMode
    };

    AppState.history.unshift(entry);
    Storage.save(AppState.history);
    this.recomputeStats();
    this.render();
    UI.updateStats();

    Toast.show('Analysis saved to library.', 'success');
  },

  delete(id) {
    AppState.history = AppState.history.filter(e => e.id !== id);
    Storage.save(AppState.history);
    this.recomputeStats();
    this.render();
    UI.updateStats();
    Toast.show('Entry removed.', 'info', 2000);
  },

  confirmClear() {
    if (AppState.history.length === 0) return Toast.show('Library already empty.', 'info');
    if (confirm(`Delete all ${AppState.history.length} saved analyses? This cannot be undone.`)) {
      AppState.history = [];
      Storage.clear();
      this.recomputeStats();
      this.render();
      UI.updateStats();
      Toast.show('Library cleared.', 'warn');
    }
  },

  recomputeStats() {
    AppState.stats.total = AppState.history.length;
    AppState.stats.allTags = {};
    AppState.history.forEach(entry => {
      entry.tags.forEach(tag => {
        AppState.stats.allTags[tag] = (AppState.stats.allTags[tag] || 0) + 1;
      });
    });
  },

  getFiltered() {
    if (!AppState.filterTags.length) return AppState.history;
    return AppState.history.filter(entry =>
      AppState.filterTags.every(ft => entry.tags.includes(ft))
    );
  },

  load(entry) {
    AppState.currentImage = entry.image;
    AppState.currentTags = [...entry.tags];
    AppState.currentNotes = entry.notes;
    AppState.currentPrompt = entry.prompt;

    UI.showImage(entry.image);
    TagsHandler.render();
    document.getElementById('notes-field').value = entry.notes;

    if (entry.prompt) UI.showPrompt(entry.prompt);

    Toast.show('Analysis loaded.', 'success');
    window.scrollTo(0, 0);
  },

  render() {
    const container = document.getElementById('history-grid');
    const filtered = this.getFiltered();

    // Render filter tags
    this.renderFilterBar();

    if (filtered.length === 0) {
      container.innerHTML = `<div class="history-empty">${
        AppState.history.length === 0
          ? 'No saved analyses yet.<br>Generate and save your first.'
          : 'No entries match your filter.'
      }</div>`;
      return;
    }

    container.innerHTML = '';
    filtered.forEach(entry => {
      const card = document.createElement('div');
      card.className = 'history-card';
      card.title = `Saved ${new Date(entry.savedAt).toLocaleDateString()} · ${entry.tags.join(', ') || 'no tags'}`;

      const tagsHtml = entry.tags.slice(0, 3)
        .map(t => `<span class="history-mini-tag">${t}</span>`)
        .join('');

      card.innerHTML = `
        <img src="${entry.image.dataUrl}" alt="saved analysis" loading="lazy">
        <div class="history-card-overlay">
          <div class="history-card-tags">${tagsHtml}</div>
        </div>
        <button class="history-delete" title="Delete" aria-label="Delete entry">×</button>
      `;

      card.querySelector('.history-delete').addEventListener('click', (e) => {
        e.stopPropagation();
        this.delete(entry.id);
      });

      card.addEventListener('click', () => this.openModal(entry));

      container.appendChild(card);
    });
  },

  renderFilterBar() {
    const bar = document.getElementById('filter-bar');
    const allTags = Object.entries(AppState.stats.allTags)
      .sort(([,a],[,b]) => b - a)
      .slice(0, 12);

    if (allTags.length === 0) {
      bar.innerHTML = '';
      return;
    }

    bar.innerHTML = `<span class="filter-label">Filter:</span>`;
    allTags.forEach(([tag, count]) => {
      const btn = document.createElement('button');
      btn.className = `filter-tag${AppState.filterTags.includes(tag) ? ' active' : ''}`;
      btn.textContent = `${tag} ${count > 1 ? `(${count})` : ''}`;
      btn.addEventListener('click', () => {
        if (AppState.filterTags.includes(tag)) {
          AppState.filterTags = AppState.filterTags.filter(t => t !== tag);
        } else {
          AppState.filterTags.push(tag);
        }
        this.render();
      });
      bar.appendChild(btn);
    });

    if (AppState.filterTags.length) {
      const clear = document.createElement('button');
      clear.className = 'filter-tag active';
      clear.textContent = '× clear';
      clear.style.background = 'rgba(251,113,133,0.15)';
      clear.style.borderColor = 'rgba(251,113,133,0.3)';
      clear.style.color = 'var(--rose)';
      clear.addEventListener('click', () => {
        AppState.filterTags = [];
        this.render();
      });
      bar.appendChild(clear);
    }
  },

  openModal(entry) {
    const modal = document.getElementById('history-modal');
    modal.querySelector('.modal-title').textContent =
      `Saved ${new Date(entry.savedAt).toLocaleString()} · ${entry.mode || 'full'} mode`;

    modal.querySelector('#modal-image').src = entry.image.dataUrl;
    modal.querySelector('#modal-tags').textContent =
      entry.tags.length ? entry.tags.join(', ') : '(no tags)';
    modal.querySelector('#modal-notes').textContent =
      entry.notes || '(no notes)';
    modal.querySelector('#modal-prompt').textContent = entry.prompt;

    modal.querySelector('#modal-copy-btn').onclick = () => {
      navigator.clipboard.writeText(entry.prompt)
        .then(() => Toast.show('Prompt copied.', 'success'))
        .catch(() => Toast.show('Copy failed.', 'warn'));
    };

    modal.querySelector('#modal-load-btn').onclick = () => {
      this.load(entry);
      modal.classList.remove('open');
    };

    modal.classList.add('open');
  }
};

// ─── UI CONTROLLER ────────────────────────────────────────────────────────────

const UI = {
  init() {
    // Close modal
    document.getElementById('history-modal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
    });
    document.getElementById('modal-close-btn').addEventListener('click', () => {
      document.getElementById('history-modal').classList.remove('open');
    });

    // Clear image button
    document.getElementById('clear-image-btn')?.addEventListener('click', () => {
      AppState.currentImage = null;
      AppState.currentTags = [];
      AppState.currentPrompt = '';
      document.getElementById('notes-field').value = '';
      TagsHandler.render();
      this.hideImage();
      this.hidePrompt();
      document.getElementById('file-input').value = '';
    });

    // Copy prompt button
    document.getElementById('copy-prompt-btn').addEventListener('click', () => {
      this.copyPrompt();
    });

    // Export prompt as .txt
    document.getElementById('export-btn').addEventListener('click', () => {
      this.exportPrompt();
    });

    // Select all / none
    document.getElementById('select-all-btn').addEventListener('click', () => {
      PromptBuilder.selectAll();
    });
    document.getElementById('select-none-btn').addEventListener('click', () => {
      PromptBuilder.selectNone();
    });

    this.updateStats();
  },

  showImage(imgData) {
    const container = document.getElementById('image-container');
    const meta = document.getElementById('image-meta');
    const previewImg = document.getElementById('preview-image');
    const dropZone = document.getElementById('drop-zone');

    previewImg.src = imgData.dataUrl;
    dropZone.style.display = 'none';
    container.classList.add('visible');
    meta.classList.add('visible');

    // Update meta strip
    document.getElementById('meta-size').textContent =
      imgData.width + '×' + imgData.height;
    document.getElementById('meta-format').textContent =
      (imgData.type || 'image').split('/')[1]?.toUpperCase() || '—';
    document.getElementById('meta-aspect').textContent =
      this.getAspectLabel(imgData.width, imgData.height);

    // Enable action buttons
    document.getElementById('generate-btn').disabled = false;
    document.getElementById('save-btn').disabled = false;
  },

  hideImage() {
    const container = document.getElementById('image-container');
    const meta = document.getElementById('image-meta');
    const dropZone = document.getElementById('drop-zone');

    container.classList.remove('visible');
    meta.classList.remove('visible');
    dropZone.style.display = '';
    document.getElementById('preview-image').src = '';

    document.getElementById('generate-btn').disabled = true;
    document.getElementById('save-btn').disabled = true;
  },

  showPrompt(text) {
    const wrapper = document.getElementById('prompt-output-wrapper');
    const body = document.getElementById('prompt-body');
    wrapper.classList.add('visible');
    body.textContent = text;

    // Module count badge
    const count = AppState.activeModules.length;
    document.getElementById('prompt-module-count').textContent =
      AppState.activeMode === 'quick'
        ? 'Quick Snapshot'
        : `${count} module${count !== 1 ? 's' : ''}`;

    body.scrollTop = 0;
  },

  hidePrompt() {
    document.getElementById('prompt-output-wrapper').classList.remove('visible');
  },

  copyPrompt() {
    if (!AppState.currentPrompt) return Toast.show('Nothing to copy.', 'warn');

    navigator.clipboard.writeText(AppState.currentPrompt).then(() => {
      const feedback = document.getElementById('copy-feedback');
      feedback.classList.add('show');
      Toast.show('Prompt copied to clipboard.', 'success');
      setTimeout(() => feedback.classList.remove('show'), 2000);
    }).catch(() => {
      // Fallback for older browsers
      const ta = document.createElement('textarea');
      ta.value = AppState.currentPrompt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      Toast.show('Prompt copied.', 'success');
    });
  },

  exportPrompt() {
    if (!AppState.currentPrompt) return Toast.show('Nothing to export.', 'warn');

    const blob = new Blob([AppState.currentPrompt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visual-analysis-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    Toast.show('Prompt exported as .txt', 'success');
  },

  updateStats() {
    document.getElementById('stat-total').textContent = AppState.stats.total;
    const tagCount = Object.keys(AppState.stats.allTags).length;
    document.getElementById('stat-tags').textContent = tagCount;

    // Most used aesthetic tag
    const top = Object.entries(AppState.stats.allTags)
      .sort(([,a],[,b]) => b - a)[0];
    document.getElementById('stat-top-tag').textContent = top ? top[0] : '—';
  },

  getAspectLabel(w, h) {
    const ratio = w / h;
    if (Math.abs(ratio - 1) < 0.05) return '1:1';
    if (Math.abs(ratio - 4/5) < 0.05) return '4:5';
    if (Math.abs(ratio - 9/16) < 0.05) return '9:16';
    if (Math.abs(ratio - 16/9) < 0.05) return '16:9';
    if (ratio < 0.8) return 'Portrait';
    if (ratio > 1.2) return 'Landscape';
    return 'Square';
  }
};

// ─── KEYBOARD SHORTCUTS ───────────────────────────────────────────────────────

const Shortcuts = {
  init() {
    document.addEventListener('keydown', (e) => {
      // Cmd/Ctrl + Enter → Generate
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        PromptBuilder.generate();
      }
      // Cmd/Ctrl + S → Save
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        HistoryManager.save();
      }
      // Cmd/Ctrl + C when prompt is focused → handled by browser
      // Escape → Close modal
      if (e.key === 'Escape') {
        document.getElementById('history-modal').classList.remove('open');
      }
    });
  }
};

// ─── BOOTSTRAP ────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  Toast.init();
  ImageHandler.init();
  TagsHandler.init();
  PromptBuilder.init();
  HistoryManager.init();
  UI.init();
  Shortcuts.init();

  // Disable buttons initially
  document.getElementById('generate-btn').disabled = true;
  document.getElementById('save-btn').disabled = true;

  console.log('[VAS] Visual Analysis System initialized.');
});
