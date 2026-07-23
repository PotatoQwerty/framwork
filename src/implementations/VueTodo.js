/**
 * Vue 3 To-Do Component Implementation
 * 
 * Features:
 * - Composition API with <script setup> and ref() reactive primitive
 * - Directive-based DOM rendering (v-for with :key, v-model, v-if)
 * - Optimized Vue block-tree virtual DOM patching
 */

export const VUE_CODE_SNIPPET = `<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  initialTasks: {
    type: Array,
    default: () => []
  }
})

const tasks = ref([...props.initialTasks])
const newTaskName = ref('')
const selectedPriority = ref('Medium')

const addTask = () => {
  if (!newTaskName.value.trim()) return
  tasks.value.unshift({
    id: Date.now() + Math.random(),
    name: newTaskName.value,
    priority: selectedPriority.value,
    completed: false
  })
  newTaskName.value = ''
}

const updatePriority = (id, priority) => {
  const task = tasks.value.find(t => t.id === id)
  if (task) task.priority = priority
}

const removeTask = (id) => {
  tasks.value = tasks.value.filter(t => t.id !== id)
}
</script>

<template>
  <div class="todo-app vue-theme">
    <h2>Vue 3 To-Do List ({{ tasks.length }} tasks)</h2>

    <form @submit.prevent="addTask" class="add-form">
      <input 
        v-model="newTaskName" 
        type="text" 
        placeholder="Enter task name..."
      />
      <select v-model="selectedPriority">
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>
      <button type="submit">Add Task</button>
    </form>

    <ul class="task-list">
      <li 
        v-for="task in tasks" 
        :key="task.id" 
        :class="{ completed: task.completed }"
        class="task-item"
      >
        <input type="checkbox" v-model="task.completed" />
        <span class="task-name">{{ task.name }}</span>
        <span :class="['priority-badge', 'priority-' + task.priority]">
          {{ task.priority }}
        </span>
        <select v-model="task.priority">
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <button @click="removeTask(task.id)">Delete</button>
      </li>
    </ul>
  </div>
</template>
`;

/**
 * Pure DOM Simulator for Vue 3 Reactive System + Block Tree Directives
 */
export class VueDOMSimulator {
  constructor(container) {
    this.container = container;
    this.tasks = [];
    this.domMap = new Map();
  }

  render(tasks) {
    const startTime = performance.now();
    this.tasks = JSON.parse(JSON.stringify(tasks));
    this.domMap.clear();

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i];
      const itemEl = document.createElement('div');
      itemEl.className = 'todo-item vue-rendered';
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
      this.domMap.set(task.id, itemEl);
    }

    this.container.innerHTML = '';
    this.container.appendChild(fragment);

    const endTime = performance.now();
    return endTime - startTime;
  }

  // Vue reactive proxy batch update simulation
  updateTasks(count = 50) {
    const startTime = performance.now();
    const updatedCount = Math.min(count, this.tasks.length);

    for (let i = 0; i < updatedCount; i++) {
      const task = this.tasks[i];
      task.priority = task.priority === 'High' ? 'Low' : 'High';
      task.name += ' (Updated)';

      // Reactive effect trigger targeting direct DOM nodes
      const element = this.domMap.get(task.id);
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
      const element = this.domMap.get(task.id);
      if (element && element.parentNode) {
        element.parentNode.removeChild(element);
      }
      this.domMap.delete(task.id);
    }
    this.tasks.splice(0, deleteCount);

    const endTime = performance.now();
    return endTime - startTime;
  }
}
