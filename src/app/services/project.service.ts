import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { NewProject } from '../models/newproject.model';
import { tap } from 'rxjs/operators';
import { ClientName } from '../models/clientName.model';
import { Subject } from 'rxjs';
import { Project } from '../models/project.model';
import { Materials } from '../project-details/details/details.component';
import { Store } from '@ngxs/store';
import { AppState } from '../shared/app.state';
import { LoginModel } from '../models/login.model';
import { environment } from '../../environments/environment';
import { KeyValue } from '@angular/common';
import { Manager } from '../models/manager';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  user: LoginModel | null = null;
  //private apiUrl = 'https://localhost:7085/'; // Replace with your actual API URL
  private apiUrl = environment.apiUrl; //'https://pmsdev-api-hgg9h6acbnhre5gf.southcentralus-01.azurewebsites.net/';

    constructor(private http: HttpClient, private store: Store) { 
       console.log('Testing the apiurl in Project Service: ', environment.apiUrl);
      this.user = this.store.selectSnapshot(AppState.getUser);
  }

  saveNewProject(project: NewProject): Observable<NewProject> {
    // Simulate a save operation with an HTTP request
    // In a real application, you would replace this with an actual API call
    console.log('Saving new project:', project);
    project.userName = this.user?.userName || '';
    return this.http.post<NewProject>(`${this.apiUrl}api/Projects`, project);
  }

  validateSalesOrderNumber(salesOrderNumber: string): Observable<boolean> {
    console.log('Validating sales order number:', salesOrderNumber);
    return this.http.get<boolean>(`${this.apiUrl}api/Projects/VerifySalesOrder/${salesOrderNumber}`).pipe(
      tap((response) => {
        console.log('Validation response received:', response);
      })
    );
  }

  retrieveClientNames(clientName: string): Observable<ClientName[]> {
    console.log('Fetching client names for:', clientName);
    return this.http.get<ClientName[]>(`${this.apiUrl}api/Projects/GetClientNames/${clientName}`).pipe(
      tap((response) => {
        console.log('Client names received:', response);
      })
    );
  }

  validatePONumber(purchaseOrderNumber: string): Observable<number> {
    console.log('Validating client PO number:', purchaseOrderNumber);
    return this.http.get<number>(`${this.apiUrl}api/Projects/VerifyPurchaseOrder/${purchaseOrderNumber}`).pipe(
      tap((response) => {
        console.log('Validation response received:', response);
      })
    );
  }

  updateProject(projectId: string, project: Project): Observable<Project> {
    console.log('Updating project:', project);
    project.userName = this.user?.userName || '';
    return this.http.put<Project>(`${this.apiUrl}api/Projects/UpdateProjectDetails/${projectId}`, project).pipe(
      tap((response) => {
        console.log('Project updated successfully:', response);
      })
    );
  }

  getProjectById(id: string): Observable<any> {
    console.log('Fetching project by ID:', id);
    return this.http.get<any>(`${this.apiUrl}api/Projects/${id}`).pipe(
      tap((response) => {
        console.log('Project details received:', response);
      })
    );
  } 

  private projectCreatedSource = new Subject<string>();
  projectCreated$ = this.projectCreatedSource.asObservable();

  emitProjectCreated(message: string): void {
    this.projectCreatedSource.next(message);
  }

  getProjects(): Observable<Project[]> {
    console.log('Fetching project list');
    return this.http.get<Project[]>(`${this.apiUrl}api/Projects`).pipe(
      tap((response) => {
        console.log('Project list received:', response);
      })
    );
  }

  getMaterials(): Observable<Materials[]> {
    console.log('Fetching materials');
    return this.http.get<Materials[]>(`${this.apiUrl}api/Projects/GetMaterials`).pipe(
      tap((response) => {
        console.log('Materials received:', response);
      })
    );
  }

  getManagers(): Observable<Manager[]> {
    console.log('Fetching managers');
    return this.http.get<Manager[]>(`${this.apiUrl}api/Projects/GetManagers`).pipe(
      tap((response) => {
        console.log('managers received:', response);
      })
    );
  }
}
