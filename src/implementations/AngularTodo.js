/**
 * Angular 17+ To-Do Component Implementation
 * 
 * Features:
 * - Standalone Component with Angular Signals
 * - Directive-based DOM rendering (*ngFor with trackBy for fast identity tracking)
 * - Two-way data binding with [(ngModel)]
 * - Optimized DOM ChangeDetectionStrategy.OnPush
 */

export const ANGULAR_CODE_SNIPPET = `import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Task {
  id: number;
  name: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
}

@Component({
  selector: 'app-todo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <div class="todo-app angular-theme">
      <h2>Angular To-Do List ({{ tasks().length }} tasks)</h2>

      <div class="add-form">
        <input 
          type="text" 
          [(ngModel)]="newTaskName" 
          placeholder="Enter task name..."
        />
        <select [(ngModel)]="selectedPriority">
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <button (click)="addTask()">Add Task</button>
      </div>

      <ul class="task-list">
        <li 
          *ngFor="let task of tasks(); trackBy: trackByTaskId" 
          [class.completed]="task.completed"
          class="task-item"
        >
          <input 
            type="checkbox" 
            [(ngModel)]="task.completed" 
          />
          <span class="task-name">{{ task.name }}</span>
          <span [class]="'priority-badge priority-' + task.priority">
            {{ task.priority }}
          </span>
          <select [(ngModel)]="task.priority">
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <button (click)="removeTask(task.id)">Delete</button>
        </li>
      </ul>
    </div>
  \`
})
export class AngularTodoComponent {
  tasks = signal<Task[]>([]);
  newTaskName = '';
  selectedPriority: 'High' | 'Medium' | 'Low' = 'Medium';

  trackByTaskId(index: number, task: Task): number {
    return task.id;
  }

  addTask(): void {
    if (!this.newTaskName.trim()) return;
    const newTask: Task = {
      id: Date.now() + Math.random(),
      name: this.newTaskName,
      priority: this.selectedPriority,
      completed: false
    };
    this.tasks.update(current => [newTask, ...current]);
    this.newTaskName = '';
  }

  removeTask(id: number): void {
    this.tasks.update(current => current.filter(t => t.id !== id));
  }
}
`;

/**
 * Pure DOM Simulator for Angular (*ngFor trackBy + ChangeDetection strategy)
 */
export class AngularDOMSimulator {
  constructor(container) {
    this.container = container;
    this.tasks = [];
    this.trackByMap = new Map();
  }

  render(tasks) {
    const startTime = performance.now();
    this.tasks = [...tasks];
    this.trackByMap.clear();

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i];
      const itemEl = document.createElement('div');
      itemEl.className = 'todo-item angular-rendered';
      itemEl.dataset.id = task.id;
      itemEl.innerHTML = `
        <div style="display:flex; align-items:center; gap:0.5rem;">
          <input type="checkbox" ${task.completed ? 'checked' : ''}>
          <span>${task.name}</span>
        </div>
        <div>
          <span class="priority-badge priority-${task.priority}">${task.priority}</span>
          <button class="btn-del" style="background:none;border:none;color:#ef4444;cursor:pointer;margin-left:8px;">✕</button>
        </div>
      `;
      fragment.appendChild(itemEl);
      this.trackByMap.set(task.id, itemEl);
    }

    this.container.innerHTML = '';
    this.container.appendChild(fragment);

    const endTime = performance.now();
    return endTime - startTime;
  }

  updateTasks(count = 50) {
    const startTime = performance.now();
    const updatedCount = Math.min(count, this.tasks.length);

    for (let i = 0; i < updatedCount; i++) {
      const task = this.tasks[i];
      task.priority = task.priority === 'High' ? 'Low' : 'High';
      task.name += ' (Updated)';

      // Angular trackBy fast element retrieval
      const element = this.trackByMap.get(task.id);
      if (element) {
        element.querySelector('span').textContent = task.name;
        const badge = element.querySelector('.priority-badge');
        if (badge) {
          badge.className = `priority-badge priority-${task.priority}`;
          badge.textContent = task.priority;
        }
      }
    }

    const endTime = performance.now();
    return endTime - startTime;
  }

  deleteTasks(count = 50) {
    const startTime = performance.now();
    const deleteCount = Math.min(count, this.tasks.length);

    for (let i = 0; i < deleteCount; i++) {
      const task = this.tasks[i];
      const element = this.trackByMap.get(task.id);
      if (element && element.parentNode) {
        element.parentNode.removeChild(element);
      }
      this.trackByMap.delete(task.id);
    }
    this.tasks.splice(0, deleteCount);

    const endTime = performance.now();
    return endTime - startTime;
  }
}
