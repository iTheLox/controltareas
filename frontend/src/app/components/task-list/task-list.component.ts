import { Component, OnInit, OnDestroy } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';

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
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  private taskUpdateSubscription: Subscription | undefined;
  editingTask: Task | null = null;
  newTask: Task = { _id: '', title: '', description: '', completed: false };
  addingTask = false;

  constructor(
    private taskService: TaskService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadTasks();
    this.taskUpdateSubscription = this.taskService.taskUpdated$.subscribe(() => this.loadTasks());
  }

  ngOnDestroy() {
    if (this.taskUpdateSubscription) {
      this.taskUpdateSubscription.unsubscribe();
    }
  }

  loadTasks() {
    this.taskService.getTasks().subscribe(
      (data: any) => this.tasks = data as Task[],
      error => console.error('Error loading tasks:', error)
    );
  }

  startAddingTask() {
    this.addingTask = true;
  }

  cancelAddingTask() {
    this.addingTask = false;
    this.newTask = { _id: '', title: '', description: '', completed: false };
  }

  addTask() {
    if (this.newTask.title.trim()) {
      this.taskService.addTask(this.newTask).subscribe(
        () => {
          this.loadTasks();
          this.newTask = { _id: '', title: '', description: '', completed: false };
          this.addingTask = false;
        },
        error => console.error('Error adding task:', error)
      );
    }
  }

  updateTask(task: Task) {
    if (task.completed && !task.completedAt) {
      task.completedAt = new Date();
    } else if (!task.completed) {
      task.completedAt = undefined;
    }
    this.taskService.updateTask(task._id, task).subscribe(
      () => this.loadTasks(),
      error => console.error('Error updating task:', error)
    );
  }

  deleteTask(id: string) {
    this.taskService.deleteTask(id).subscribe(
      () => this.loadTasks(),
      error => console.error('Error deleting task:', error)
    );
  }

  completeTask(task: Task) {
    task.completed = !task.completed;
    this.updateTask(task);
  }

  startEditing(task: Task) {
    this.editingTask = { ...task };
  }

  saveEdit() {
    if (this.editingTask) {
      this.updateTask(this.editingTask);
      this.editingTask = null;
    }
  }

  cancelEdit() {
    this.editingTask = null;
  }
}
