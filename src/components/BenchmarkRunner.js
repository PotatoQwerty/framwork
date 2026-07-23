import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export class BenchmarkRunnerComponent {
  constructor(container, engine) {
    this.container = container;
    this.engine = engine;
    this.selectedFrameworks = ['React', 'Angular', 'Vue', 'Svelte'];
    this.chartRender = null;
    this.chartOps = null;
  }

  render() {
    this.container.innerHTML = `
      <div class="dashboard-grid">
        <!-- Control Panel -->
        <div class="panel">
          <div class="panel-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
            Benchmark Configuration
          </div>

          <div class="form-group">
            <label class="form-label">Select Frameworks</label>
            <div class="framework-selector">
              ${['React', 'Angular', 'Vue', 'Svelte'].map(fw => `
                <div class="fw-checkbox-btn selected" data-fw="${fw}">
                  <span style="font-weight:700;">✓</span> ${fw}
                </div>
              `).join('')}
            </div>
          </div>

          <button id="btn-start-benchmark" class="btn-action btn-run">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Run Benchmark Suite
          </button>

          <div class="progress-bar-wrap" style="display:none;" id="progress-container">
            <div class="progress-bar-fill" id="progress-fill"></div>
          </div>
          <div id="status-text" style="font-size:0.8rem; color:var(--text-muted); margin-top:0.5rem; text-align:center; min-height:1.2rem;"></div>

          <div style="margin-top:1.5rem;">
            <label class="form-label">Live DOM Render Container</label>
            <div class="sandbox-container" id="sandbox-container">
              <div style="color:var(--text-dim); text-align:center; padding:2rem; font-size:0.85rem;">
                DOM elements rendered during benchmarking will appear here dynamically.
              </div>
            </div>
          </div>
        </div>

        <!-- Main Metrics & Charts Display -->
        <div class="main-content">
          <!-- Summary Cards -->
          <div class="metrics-summary-grid" id="metrics-summary">
            <div class="metric-card" data-framework="React">
              <div class="metric-header">
                <span class="metric-title">React 18</span>
                <span class="metric-badge react">Virtual DOM</span>
              </div>
              <div class="metric-value" id="card-react-val">-- ms</div>
              <div class="metric-sub">1000 Items Render Time</div>
            </div>
            <div class="metric-card" data-framework="Angular">
              <div class="metric-header">
                <span class="metric-title">Angular 17+</span>
                <span class="metric-badge angular">Signals & trackBy</span>
              </div>
              <div class="metric-value" id="card-angular-val">-- ms</div>
              <div class="metric-sub">1000 Items Render Time</div>
            </div>
            <div class="metric-card" data-framework="Vue">
              <div class="metric-header">
                <span class="metric-title">Vue 3</span>
                <span class="metric-badge vue">Proxy Block Tree</span>
              </div>
              <div class="metric-value" id="card-vue-val">-- ms</div>
              <div class="metric-sub">1000 Items Render Time</div>
            </div>
            <div class="metric-card" data-framework="Svelte">
              <div class="metric-header">
                <span class="metric-title">Svelte 4/5</span>
                <span class="metric-badge svelte">Compile-Time</span>
              </div>
              <div class="metric-value" id="card-svelte-val">-- ms</div>
              <div class="metric-sub">1000 Items Render Time</div>
            </div>
          </div>

          <!-- Charts -->
          <div class="charts-grid">
            <div class="chart-card">
              <div class="panel-title" style="font-size:1rem; margin-bottom:1rem;">Initial Render Time (100, 500, 1000 Items)</div>
              <div class="chart-container">
                <canvas id="chart-render"></canvas>
              </div>
            </div>

            <div class="chart-card">
              <div class="panel-title" style="font-size:1rem; margin-bottom:1rem;">Batch Operations (50 Updates & 50 Deletes)</div>
              <div class="chart-container">
                <canvas id="chart-ops"></canvas>
              </div>
            </div>
          </div>

          <!-- Results Table -->
          <div class="results-table-container">
            <div class="panel-title" style="font-size:1rem; margin-bottom:1rem;">Complete Performance Benchmark Results</div>
            <table class="results-table">
              <thead>
                <tr>
                  <th>Framework</th>
                  <th>Render 100</th>
                  <th>Render 500</th>
                  <th>Render 1000</th>
                  <th>Update 50</th>
                  <th>Delete 50</th>
                  <th>Est. Memory</th>
                </tr>
              </thead>
              <tbody id="results-table-body">
                <tr>
                  <td colspan="7" style="text-align:center; color:var(--text-dim); padding:2rem;">
                    Click "Run Benchmark Suite" to execute test cases and populate metrics.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
    this.initCharts();
  }

  bindEvents() {
    const selectorBtns = this.container.querySelectorAll('.fw-checkbox-btn');
    selectorBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const fw = btn.dataset.fw;
        if (this.selectedFrameworks.includes(fw)) {
          this.selectedFrameworks = this.selectedFrameworks.filter(f => f !== fw);
          btn.classList.remove('selected');
          btn.querySelector('span').textContent = '○';
        } else {
          this.selectedFrameworks.push(fw);
          btn.classList.add('selected');
          btn.querySelector('span').textContent = '✓';
        }
      });
    });

    const startBtn = this.container.querySelector('#btn-start-benchmark');
    startBtn.addEventListener('click', () => this.runSuite());
  }

  initCharts() {
    const ctxRender = this.container.querySelector('#chart-render').getContext('2d');
    const ctxOps = this.container.querySelector('#chart-ops').getContext('2d');

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#9ca3af', font: { family: 'Inter', size: 12 } } },
        tooltip: {
          backgroundColor: '#111827',
          borderColor: 'rgba(255,255,255,0.1)',
          borderWidth: 1,
          titleColor: '#f3f4f6',
          bodyColor: '#9ca3af',
          padding: 10
        }
      },
      scales: {
        x: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' }, title: { display: true, text: 'Time (ms)', color: '#6b7280' } }
      }
    };

    this.chartRender = new Chart(ctxRender, {
      type: 'bar',
      data: {
        labels: ['Render 100', 'Render 500', 'Render 1000'],
        datasets: []
      },
      options: chartOptions
    });

    this.chartOps = new Chart(ctxOps, {
      type: 'bar',
      data: {
        labels: ['Update 50 Items', 'Delete 50 Items'],
        datasets: []
      },
      options: chartOptions
    });
  }

  async runSuite() {
    if (this.selectedFrameworks.length === 0) {
      alert('Please select at least one framework to benchmark!');
      return;
    }

    const sandbox = this.container.querySelector('#sandbox-container');
    this.engine.container = sandbox;

    const startBtn = this.container.querySelector('#btn-start-benchmark');
    const progressContainer = this.container.querySelector('#progress-container');
    const progressFill = this.container.querySelector('#progress-fill');
    const statusText = this.container.querySelector('#status-text');

    startBtn.disabled = true;
    progressContainer.style.display = 'block';
    progressFill.style.width = '0%';

    const totalSteps = this.selectedFrameworks.length * 5;
    let completedSteps = 0;

    const onProgress = (fw, msg) => {
      completedSteps++;
      const pct = Math.round((completedSteps / totalSteps) * 100);
      progressFill.style.width = `${pct}%`;
      statusText.textContent = `[${fw}] ${msg}`;
    };

    const results = await this.engine.runFullBenchmarkSuite(this.selectedFrameworks, onProgress);

    statusText.textContent = 'Benchmark completed successfully!';
    startBtn.disabled = false;

    this.updateUIWithResults(results);
  }

  updateUIWithResults(results) {
    // Colors
    const colors = {
      React: { border: '#61dafb', bg: 'rgba(97, 218, 251, 0.6)' },
      Angular: { border: '#dd0031', bg: 'rgba(221, 0, 49, 0.6)' },
      Vue: { border: '#42b883', bg: 'rgba(66, 184, 131, 0.6)' },
      Svelte: { border: '#ff3e00', bg: 'rgba(255, 62, 0, 0.6)' }
    };

    // Update Cards
    results.forEach(res => {
      const cardVal = this.container.querySelector(`#card-${res.framework.toLowerCase()}-val`);
      if (cardVal) {
        cardVal.textContent = `${res.render1000} ms`;
      }
    });

    // Update Render Chart
    this.chartRender.data.datasets = results.map(res => ({
      label: res.framework,
      data: [res.render100, res.render500, res.render1000],
      backgroundColor: colors[res.framework].bg,
      borderColor: colors[res.framework].border,
      borderWidth: 1.5,
      borderRadius: 4
    }));
    this.chartRender.update();

    // Update Ops Chart
    this.chartOps.data.datasets = results.map(res => ({
      label: res.framework,
      data: [res.update50, res.delete50],
      backgroundColor: colors[res.framework].bg,
      borderColor: colors[res.framework].border,
      borderWidth: 1.5,
      borderRadius: 4
    }));
    this.chartOps.update();

    // Update Table
    const tbody = this.container.querySelector('#results-table-body');
    tbody.innerHTML = results.map(res => `
      <tr>
        <td>
          <span class="fw-tag" style="background:${colors[res.framework].bg}; color:${colors[res.framework].border};">
            ${res.framework}
          </span>
        </td>
        <td>${res.render100} ms</td>
        <td>${res.render500} ms</td>
        <td style="font-weight:700; color:var(--accent-primary);">${res.render1000} ms</td>
        <td>${res.update50} ms</td>
        <td>${res.delete50} ms</td>
        <td>~${res.heapUsedMB} MB</td>
      </tr>
    `).join('');
  }
}
