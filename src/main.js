import './styles.css';
import { BenchmarkEngine } from './benchmarkEngine.js';
import { BenchmarkRunnerComponent } from './components/BenchmarkRunner.js';
import { CodeViewerComponent } from './components/CodeViewer.js';
import { ReflectionReportComponent } from './components/ReflectionReport.js';

class App {
  constructor() {
    this.mainView = document.querySelector('#main-view');
    this.engine = new BenchmarkEngine(null);
    this.activeTab = 'benchmark';

    this.benchmarkComponent = new BenchmarkRunnerComponent(this.mainView, this.engine);
    this.codeViewerComponent = new CodeViewerComponent(this.mainView);
    this.reflectionComponent = new ReflectionReportComponent(this.mainView);

    this.initNav();
    this.renderCurrentTab();
  }

  initNav() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.activeTab = tab.dataset.tab;
        this.renderCurrentTab();
      });
    });
  }

  renderCurrentTab() {
    if (this.activeTab === 'benchmark') {
      this.benchmarkComponent.render();
    } else if (this.activeTab === 'code') {
      this.codeViewerComponent.render();
    } else if (this.activeTab === 'reflection') {
      this.reflectionComponent.render();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});
