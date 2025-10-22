import { Component } from '@angular/core';
import { TaskService } from '../../../services/task.service';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss']
})
export class TaskFormComponent {
  newTask = '';

  constructor(private taskService: TaskService) {}

  addTask() {
    if (!this.newTask.trim()) return;
    this.taskService.addTask({ title: this.newTask, completed: false }).subscribe(() => {
      this.newTask = '';
      this.taskService.refreshTasks();
    });
  }
}
