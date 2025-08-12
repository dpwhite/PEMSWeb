import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, Subject } from 'rxjs';
import { TaskItem } from '../models/taskItem.model';
import { tap } from 'rxjs/operators';
import { Store } from '@ngxs/store';
import { AppState } from '../shared/app.state';
import { LoginModel } from '../models/login.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  //private apiUrl = 'https://localhost:7085/api'; // Replace with your actual API URL
  private apiUrl = environment.apiUrl; //'https://pmsdev-api-hgg9h6acbnhre5gf.southcentralus-01.azurewebsites.net/api';
  user: LoginModel | null = null;
  constructor(private http: HttpClient, private store: Store) { 
     console.log('Testing the apiurl in Task Service: ', environment.apiUrl);
    this.user = this.store.selectSnapshot(AppState.getUser);
  }

  saveTaskItem(task: TaskItem): Observable<TaskItem> {
    console.log('saving the task, ', task);
    task.userName = this.user?.userName || '';
    return this.http.post<TaskItem>(`${this.apiUrl}api/Task`, task).pipe(
      tap((response) => {
        console.log('Task saved successfully:', response);
      })
    );
  } 

  getTasksForProject(projectId: string): Observable<TaskItem[]>
  {
    return this.http.get<TaskItem[]>(`${this.apiUrl}api/Task/GetTasksByProjectId/${projectId}`).pipe(
      tap((response) => {
        console.log('Validation response received:', response);
      })
    );
  }

  deleteTask(taskId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}api/Task/${taskId}`).pipe(
      tap(() => {
        console.log(`Task with ID ${taskId} deleted successfully.`);
      })
    );
  }

  updateTaskItem(task: TaskItem): Observable<TaskItem> {
    task.userName = this.user?.userName || '';
    return this.http.put<TaskItem>(`${this.apiUrl}api/Task/${task.id}`, task).pipe(
      tap((response) => {
        console.log('Task updated successfully:', response);
      })
    );
  }
}
