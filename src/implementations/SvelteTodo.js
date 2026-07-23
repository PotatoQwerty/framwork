/**
 * Svelte Component Implementation
 * 
 * Features:
 * - Compile-time DOM reactivity (No Virtual DOM overhead)
 * - Keyed {#each tasks as task (task.id)} block for direct element manipulation
 * - Two-way bind:value / bind:checked directives
 * - Minimal runtime overhead with micro-targeted DOM mutations
 */

export const SVELTE_CODE_SNIPPET = `<script>
  export let initialTasks = [];

  let tasks = [...initialTasks];
  let newTaskName = '';
  let selectedPriority = 'Medium';

  function addTask() {
    if (!newTaskName.trim()) return;
    tasks = [
      {
        id: Date.now() + Math.random(),
        name: newTaskName,
        priority: selectedPriority,
        completed: false
      },
      ...tasks
    ];
    newTaskName = '';
  }

  function removeTask(id) {
    tasks = tasks.filter(t => t.id !== id);
  }
</script>

<div class="todo-app svelte-theme">
  <h2>Svelte To-Do List ({tasks.length} tasks)</h2>

  <form on:submit|preventDefault={addTask} class="add-form">
    <input 
      type="text" 
      bind:value={newTaskName} 
      placeholder="Enter task name..."
    />
    <select bind:value={selectedPriority}>
      <option value="High">High</option>
      <option value="Medium">Medium</option>
      <option value="Low">Low</option>
    </select>
    <button type="submit">Add Task</button>
  </form>

  <ul class="task-list">
    {#each tasks as task (task.id)}
      <li class="task-item" class:completed={task.completed}>
        <input type="checkbox" bind:checked={task.completed} />
        <span class="task-name">{task.name}</span>
        <span class="priority-badge priority-{task.priority}">
          {task.priority}
        </span>
        <select bind:value={task.priority}>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <button on:click={() => removeTask(task.id)}>Delete</button>
      </li>
    {/each}
  </ul>
</div>
`;

/**
 * Pure DOM Simulator for Svelte (Compile-time direct DOM binding)
 * Svelte updates compiled directly to element properties without VDOM diffing.
 */
export class SvelteDOMSimulator {
  constructor(container) {
    this.container = container;
    this.tasks = [];
    this.nodeBindings = new Map();
  }

  render(tasks) {
    const startTime = performance.now();
    this.tasks = JSON.parse(JSON.stringify(tasks));
    this.nodeBindings.clear();

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i];
      const itemEl = document.createElement('div');
      itemEl.className = 'todo-item svelte-rendered';
      itemEl.dataset.id = task.id;
      
      // Svelte creates explicit text and element references during compile time
      const wrapper = document.createElement('div');
      wrapper.style.display = 'flex';
      wrapper.style.alignItems = 'center';
      wrapper.style.gap = '0.5rem';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.completed;

      const titleNode = document.createTextNode(task.name);
      wrapper.appendChild(checkbox);
      wrapper.appendChild(titleNode);

      const rightBox = document.createElement('div');
      const badge = document.createElement('span');
      badge.className = `priority-badge priority-${task.priority}`;
      badge.textContent = task.priority;

      const delBtn = document.createElement('button');
      delBtn.className = 'btn-del';
      delBtn.style.cssText = 'background:none;border:none;color:#ef4444;cursor:pointer;margin-left:8px;';
      delBtn.textContent = '✕';

      rightBox.appendChild(badge);
      rightBox.appendChild(delBtn);

      itemEl.appendChild(wrapper);
      itemEl.appendChild(rightBox);

      fragment.appendChild(itemEl);

      // Svelte direct reference binding map
      this.nodeBindings.set(task.id, {
        element: itemEl,
        titleNode: titleNode,
        badgeNode: badge
      });
    }

    this.container.innerHTML = '';
    this.container.appendChild(fragment);

    const endTime = performance.now();
    return endTime - startTime;
  }

  // Svelte compiled direct property assignment (No VDOM search)
  updateTasks(count = 50) {
    const startTime = performance.now();
    const updatedCount = Math.min(count, this.tasks.length);

    for (let i = 0; i < updatedCount; i++) {
      const task = this.tasks[i];
      task.priority = task.priority === 'High' ? 'Low' : 'High';
      task.name += ' (Updated)';

      // Direct variable mutation compiled step
      const bindings = this.nodeBindings.get(task.id);
      if (bindings) {
        bindings.titleNode.data = task.name;
        bindings.badgeNode.className = `priority-badge priority-${task.priority}`;
        bindings.badgeNode.textContent = task.priority;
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
      const bindings = this.nodeBindings.get(task.id);
      if (bindings && bindings.element.parentNode) {
        bindings.element.parentNode.removeChild(bindings.element);
      }
      this.nodeBindings.delete(task.id);
    }
    this.tasks.splice(0, deleteCount);

    const endTime = performance.now();
    return endTime - startTime;
  }
}
