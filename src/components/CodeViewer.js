import { REACT_CODE_SNIPPET } from '../implementations/ReactTodo.js';
import { ANGULAR_CODE_SNIPPET } from '../implementations/AngularTodo.js';
import { VUE_CODE_SNIPPET } from '../implementations/VueTodo.js';
import { SVELTE_CODE_SNIPPET } from '../implementations/SvelteTodo.js';

export class CodeViewerComponent {
  constructor(container) {
    this.container = container;
    this.activeFramework = 'React';
    this.snippets = {
      React: { filename: 'ReactTodo.jsx', code: REACT_CODE_SNIPPET, lang: 'jsx' },
      Angular: { filename: 'AngularTodo.ts', code: ANGULAR_CODE_SNIPPET, lang: 'typescript' },
      Vue: { filename: 'VueTodo.vue', code: VUE_CODE_SNIPPET, lang: 'vue' },
      Svelte: { filename: 'SvelteTodo.svelte', code: SVELTE_CODE_SNIPPET, lang: 'svelte' }
    };
  }

  render() {
    const active = this.snippets[this.activeFramework];
    this.container.innerHTML = `
      <div class="code-viewer-container">
        <div class="code-header">
          <div>
            <h3 style="font-family:'Outfit',sans-serif; font-size:1.25rem;">Framework Implementation Source Code</h3>
            <p style="font-size:0.85rem; color:var(--text-muted);">Inspect the idiomatic DOM manipulation logic for each framework.</p>
          </div>
          <div class="sub-tabs">
            ${['React', 'Angular', 'Vue', 'Svelte'].map(fw => `
              <button class="sub-tab-btn ${fw === this.activeFramework ? 'active' : ''}" data-fw="${fw}">
                ${fw}
              </button>
            `).join('')}
          </div>
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:0.75rem; font-size:0.8rem; color:var(--text-dim);">
          <span style="font-family:'JetBrains Mono',monospace;">📄 ${active.filename}</span>
          <button id="btn-copy-code" class="btn-action btn-secondary" style="width:auto; padding:0.3rem 0.8rem; font-size:0.75rem;">
            Copy Code
          </button>
        </div>

        <pre class="code-block"><code id="code-content">${this.escapeHtml(active.code)}</code></pre>
      </div>
    `;

    this.bindEvents();
  }

  escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  bindEvents() {
    const btns = this.container.querySelectorAll('.sub-tab-btn');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeFramework = btn.dataset.fw;
        this.render();
      });
    });

    const copyBtn = this.container.querySelector('#btn-copy-code');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const code = this.snippets[this.activeFramework].code;
        navigator.clipboard.writeText(code);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy Code'; }, 2000);
      });
    }
  }
}
