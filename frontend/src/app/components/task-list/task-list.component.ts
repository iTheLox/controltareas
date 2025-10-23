import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';

// OJO: rutas correctas, dos niveles hacia arriba
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';

interface Task {
  _id: string;
  title: string;
  description: string;
  completed: boolean;
  completedAt?: Date;
}

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss'],
})
export class TaskListComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  private taskUpdateSubscription!: Subscription;

  editingTask: Task | null = null;
  newTask: Task = { _id: '', title: '', description: '', completed: false };
  addingTask = false;

  constructor(
    private taskService: TaskService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadTasks();
    this.taskUpdateSubscription = this.taskService.taskUpdated$
      .subscribe(() => this.loadTasks());
  }

  ngOnDestroy(): void {
    if (this.taskUpdateSubscription) this.taskUpdateSubscription.unsubscribe();
  }

  loadTasks(): void {
    this.taskService.getTasks().subscribe(
      // ⚠️ Tipar como any y castear para satisfacer TS sin tocar el servicio
      (data: any) => { this.tasks = data as Task[]; },
      (error: any) => console.error('Error loading tasks:', error)
    );
  }

  addTask(): void {
    if (this.newTask.title.trim()) {
      this.taskService.addTask(this.newTask).subscribe(
        () => {
          this.loadTasks();
          this.newTask = { _id: '', title: '', description: '', completed: false };
          this.addingTask = false;
        },
        (error: any) => console.error('Error adding task:', error)
      );
    }
  }

  updateTask(task: Task): void {
    if (task.completed && !task.completedAt) {
      task.completedAt = new Date();
    } else if (!task.completed) {
      task.completedAt = undefined;
    }
    this.taskService.updateTask(task._id, task).subscribe(
      () => this.loadTasks(),
      (error: any) => console.error('Error updating task:', error)
    );
  }

  deleteTask(id: string): void {
    this.taskService.deleteTask(id).subscribe(
      () => this.loadTasks(),
      (error: any) => console.error('Error deleting task:', error)
    );
  }

  completeTask(task: Task): void {
    task.completed = !task.completed;
    this.updateTask(task);
  }

  startEditing(task: Task): void {
    this.editingTask = { ...task };
  }

  saveEdit(): void {
    if (this.editingTask) {
      this.updateTask(this.editingTask);
      this.editingTask = null;
    }
  }

  cancelEdit(): void {
    this.editingTask = null;
  }

  startAddingTask(): void {
    this.addingTask = true;
  }

  cancelAddingTask(): void {
    this.addingTask = false;
    this.newTask = { _id: '', title: '', description: '', completed: false };
  }

  // trackBy para *ngFor (en la plantilla usa: trackBy: trackById)
  trackById(index: number, item: Task): string {
    return item._id;
  }

  // —— Extra: descargar tareas a CSV (no toca backend) ——
  downloadTasks(): void {
    const headers = ['_id', 'title', 'description', 'completed', 'completedAt'];
    const rows = this.tasks.map(t => [
      t._id,
      this.escapeCsv(t.title ?? ''),
      this.escapeCsv(t.description ?? ''),
      String(!!t.completed),
      t.completedAt ? new Date(t.completedAt).toISOString() : ''
    ]);

    const csv =
      headers.join(',') + '\n' +
      rows.map(r => r.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tareas_${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private escapeCsv(text: string): string {
    return text.replace(/\r?\n/g, ' ').trim();
  }
}

