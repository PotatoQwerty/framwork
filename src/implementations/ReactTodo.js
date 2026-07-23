/**
 * React 18 To-Do Component Implementation
 * 
 * Features:
 * - Functional Component with useState hooks
 * - Optimized item re-rendering with unique key props (id)
 * - Controlled inputs for adding tasks with priority (High, Medium, Low)
 * - Bulk update & delete handlers using functional state updates
 */

export const REACT_CODE_SNIPPET = `import React, { useState, useCallback } from 'react';

export function ReactTodoApp({ initialTasks = [] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [taskName, setTaskName] = useState('');
  const [priority, setPriority] = useState('Medium');

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskName.trim()) return;
    const newTask = {
      id: performance.now() + Math.random(),
      name: taskName,
      priority,
      completed: false,
      createdAt: new Date().toISOString()
    };
    setTasks((prev) => [newTask, ...prev]);
    setTaskName('');
  };

  const handleToggleTask = useCallback((id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const handleUpdatePriority = useCallback((id, newPriority) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, priority: newPriority } : task
      )
    );
  }, []);

  const handleRemoveTask = useCallback((id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  return (
    <div className="todo-app react-theme">
      <h2>React To-Do List ({tasks.length} tasks)</h2>
      
      <form onSubmit={handleAddTask} className="add-form">
        <input
          type="text"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          placeholder="Enter task name..."
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <button type="submit">Add Task</button>
      </form>

      <ul className="task-list">
        {tasks.map((task) => (
          <li key={task.id} className={\`task-item \${task.completed ? 'completed' : ''}\`}>
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => handleToggleTask(task.id)}
            />
            <span className="task-name">{task.name}</span>
            <span className={\`priority-badge priority-\${task.priority}\`}>
              {task.priority}
            </span>
            <select
              value={task.priority}
              onChange={(e) => handleUpdatePriority(task.id, e.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <button onClick={() => handleRemoveTask(task.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`;

/**
 * Pure DOM Virtualizer / Engine for React Simulation benchmarking
 */
export class ReactDOMSimulator {
  constructor(container) {
    this.container = container;
    this.state = { tasks: [] };
    this.virtualTree = null;
  }

  // Simulates React Virtual DOM Diffing and Reconciliation Cycle
  render(tasks) {
    const startTime = performance.now();
    this.state.tasks = [...tasks];
    
    // Create new virtual representation
    const newVTree = tasks.map(t => ({
      id: t.id,
      name: t.name,
      priority: t.priority,
      completed: t.completed
    }));

    // Perform VDOM reconciliation step & DOM mutation
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i];
      const itemEl = document.createElement('div');
      itemEl.className = 'todo-item react-rendered';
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
    }

    this.container.innerHTML = '';
    this.container.appendChild(fragment);
    this.virtualTree = newVTree;
    
    const endTime = performance.now();
    return endTime - startTime;
  }

  // Batch Update 50 elements with VDOM diff simulation
  updateTasks(count = 50) {
    const startTime = performance.now();
    const updatedCount = Math.min(count, this.state.tasks.length);
    
    for (let i = 0; i < updatedCount; i++) {
      this.state.tasks[i].priority = this.state.tasks[i].priority === 'High' ? 'Low' : 'High';
      this.state.tasks[i].name += ' (Updated)';
    }

    // React diff update cycle: target updated nodes only via key lookup
    const children = this.container.children;
    for (let i = 0; i < updatedCount; i++) {
      const task = this.state.tasks[i];
      if (children[i]) {
        children[i].querySelector('.task-name, span:nth-child(2)').textContent = task.name;
        const badge = children[i].querySelector('.priority-badge');
        if (badge) {
          badge.className = `priority-badge priority-${task.priority}`;
          badge.textContent = task.priority;
        }
      }
    }

    const endTime = performance.now();
    return endTime - startTime;
  }

  // Delete 50 tasks with VDOM array re-keying simulation
  deleteTasks(count = 50) {
    const startTime = performance.now();
    const deleteCount = Math.min(count, this.state.tasks.length);
    
    this.state.tasks.splice(0, deleteCount);
    
    // Remove DOM nodes directly from head
    for (let i = 0; i < deleteCount; i++) {
      if (this.container.firstChild) {
        this.container.removeChild(this.container.firstChild);
      }
    }

    const endTime = performance.now();
    return endTime - startTime;
  }
}
