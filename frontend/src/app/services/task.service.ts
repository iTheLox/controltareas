import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TaskService {
  base = 'http://localhost:3000/api/tasks';
  private taskUpdatedSource = new Subject<void>();
  taskUpdated$ = this.taskUpdatedSource.asObservable();

  constructor(private http: HttpClient) {}

  getTasks() {
    return this.http.get(this.base);
  }

  addTask(task: any) {
    return this.http.post(this.base, task).pipe(
      tap(() => this.taskUpdatedSource.next())
    );
  }

  updateTask(id: string, payload: any) {
    return this.http.put(`${this.base}/${id}`, payload).pipe(
      tap(() => this.taskUpdatedSource.next())
    );
  }

  deleteTask(id: string) {
    return this.http.delete(`${this.base}/${id}`).pipe(
      tap(() => this.taskUpdatedSource.next())
    );
  }
}
