import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TaskItem } from '../../../models/taskItem.model';
import { TaskService } from '../../../services/task.service';
import { ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Manager } from '../../../models/manager';
import { KeyValue } from '@angular/common';
import { ProjectService } from '../../../services/project.service';
import { Observable } from 'rxjs';
import { PersonComponent } from '../../../person/person.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-tasks',
  standalone: false,
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.scss'
})
export class TasksComponent implements OnInit {
  taskForm!: FormGroup;
  projectId: string | null = null; // To store the retrieved ID
  taskType: string = 'User'; // the taskType will be emitted from other components when those modules are complete
  priorityList: string[] = ['High', 'Medium', 'Low'];
  taskStatusList: string[] = ['In Progress', 'Completed', 'Canceled'];
  displayedColumns: string[] = ['actions', 'name', 'assignedTo', 'reminderNumDays', 'notificationDate', 'dueDate', 'description', 'status', 'priority', 'taskTypeId'];
    dataSource: TaskItem[] = [];
  isEdit: boolean = false; // Flag to track if the form is in edit mode
  managers: KeyValue<number, string>[] = [];
  dialogRef: any;

  constructor(
    private fb: FormBuilder, 
    private taskService: TaskService, 
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    private projectService: ProjectService,
    private dialog: MatDialog) { }

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id');
    this.taskForm = this.fb.group({
      name: ['', [Validators.required]],
      assignedToId: ['', Validators.required],
      dueDate: ['', [Validators.required, futureDateValidator]],
      reminderNumDays: [0],
      description: [''],
      priority: ['Medium'],
      taskType: [''],
      status: ['In Progress'], 
      id: [], // Add an ID field for editing purposes
      notificationDate: [''], // Optional field for notification date
      assignedTo: ['', Validators.required],
      taskTypeId: [0] // New field for assignedTo
    });

    // Custom validator for dueDate
    function futureDateValidator(control: any) {
      const value = control.value;
      if (!value) return null;
      const date = value instanceof Date ? value : new Date(value);
      const now = new Date();
      // Remove time for comparison
      date.setHours(0,0,0,0);
      now.setHours(0,0,0,0);
      return date > now ? null : { notFutureDate: true };
    }
    this.getManagers();
    if (this.projectId) {
      this.taskService.getTasksForProject(this.projectId).subscribe(
        {
          next: (tasks: TaskItem[]) => {
            this.dataSource = tasks;
            console.log('retrieved tasks for project ', this.dataSource);
          },
          error: (error: any) => {
            console.log('errors retrieving tasks: ', error);
          }
        }
      );
    } else {
      console.log('Project ID is null. Cannot retrieve tasks.');
    }
  }

  addTask(): void {
    console.log('add a task');
    this.taskForm.controls['taskType'].setValue(this.taskType);
    // const email = this.taskForm.controls['assignedToEmail'].value;
    // const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    // if (!emailPattern.test(email)) {
    //   this.snackBar.open('Please enter a valid email address.', 'Close', {
    //     duration: 2000,
    //     panelClass: ['snackbar-error']
    //   });
    //   return; // Exit if the email is invalid
    // }
    
    if (this.taskForm.valid) {
      const taskItem: TaskItem = this.taskForm.value;      
      taskItem.projectId = this.projectId || '';
      taskItem.isDefault = false;
      console.log('Task Items: ', taskItem);
      // var reminderInDays = this.taskForm.controls['reminderNumDays'].value;
      // const dueDate = this.taskForm.controls['dueDate'].value;
      // if (reminderInDays && reminderInDays > 0) {
      //   let notificationDate = Date.now() + (reminderInDays * 24 * 60 * 60 * 1000); // Set notification date to reminder days before due date
      //   taskItem.notificationDate = new Date(notificationDate);
      // } else {
      //   taskItem.notificationDate = dueDate; // send reminder on the due date if no reminder days are specified
      // }
      this.taskService.saveTaskItem(taskItem).subscribe(
        {
          next: (response)=> {
            console.log('save task: ', response);
            this.snackBar.open('Task has been created successfully!', 'Close', {
            duration: 2000,
            panelClass: ['snackbar-success']
          });
          },
          error: (error) => {
            console.log('error saving task: ', error);
          },
          complete: () => {
            this.taskForm.reset();
            // Refresh the task list after adding a new task
            if (this.projectId) {
              this.taskService.getTasksForProject(this.projectId).subscribe(
                (tasks: TaskItem[]) => {
                  this.dataSource = tasks;
                },
                (error) => {
                  console.log('Error retrieving tasks after adding a new task:', error);
                }
              );
            }
          }
        }
      );
    }
  }
  
  editTask(task: TaskItem): void {
    console.log('edit task: ', task);
    this.isEdit = true; // Set the flag to indicate edit mode
    this.taskForm.controls['taskType'].setValue(task.taskType);
    this.taskForm.controls['id'].setValue(task.id); // Set the ID for the task being edited
    this.taskForm.controls['assignedTo'].setValue(task.assignedToId);
    this.taskForm.patchValue({
      name: task.name,
      assignedToId: task.assignedToId,
      dueDate: task.dueDate ? new Date(task.dueDate) : null,
      reminderNumDays: task.reminderNumDays,
      description: task.description,
      priority: task.priority,
      status: task.status,
      notificationDate: task.notificationDate ? new Date(task.notificationDate) : null,
      taskTypeId: task.taskTypeId // Set the taskTypeId for the task being edited
    });
  }

  deleteTask(task: TaskItem): void {
    console.log('delete task: ', task);
    // Implement the delete logic here, e.g., call a service to delete the task
    // After deletion, refresh the task list
    this.dataSource = this.dataSource.filter(t => t !== task);
    this.snackBar.open('Task has been deleted successfully!', 'Close', {
      duration: 2000,
      panelClass: ['snackbar-success']
    });
    // Optionally, you can also call the service to delete the task from the backend
    this.taskService.deleteTask(task.id!).subscribe(
      {
        next: () => {
          console.log('Task deleted successfully');
        },
        error: (error) => {
          console.log('Error deleting task:', error);
        }
      }
    );
  }

  updateTask(): void {
    console.log('update task');
    if (this.taskForm.valid) {
      const updatedTask: TaskItem = this.taskForm.value;
      updatedTask.projectId = this.projectId || '';
      updatedTask.isDefault = false;
      var reminderInDays = this.taskForm.controls['reminderNumDays'].value;
      // const dueDate = this.taskForm.controls['dueDate'].value;
      // if (reminderInDays && reminderInDays > 0) {
      //   let notificationDate = Date.now() + (reminderInDays * 24 * 60 * 60 * 1000); // Set notification date to reminder days before due date
      //   updatedTask.notificationDate = new Date(notificationDate);
      // } else {
      //   updatedTask.notificationDate = dueDate; // send reminder on the due date if no reminder days are specified
      // }
      console.log('Updated Task Items: ', updatedTask);
      this.taskService.updateTaskItem(updatedTask).subscribe(
        {
          next: (response) => {
            console.log('Task updated successfully:', response);
            this.snackBar.open('Task has been updated successfully!', 'Close', {
              duration: 2000,
              panelClass: ['snackbar-success']
            });
            // Reset the form and exit edit mode
            this.taskForm.reset();
            this.isEdit = false; // Reset the edit mode flag
          },
          error: (error) => {
            console.log('Error updating task:', error);
          },
          complete: () => {
            this.taskForm.reset();
            // Refresh the task list after adding a new task
            if (this.projectId) {
              this.taskService.getTasksForProject(this.projectId).subscribe(
                (tasks: TaskItem[]) => {
                  this.dataSource = tasks;
                },
                (error) => {
                  console.log('Error retrieving tasks after adding a new task:', error);
                }
              );
            }
          }
        });
    }
  }  

  cancelEdit(): void {
    console.log('cancel edit');
    this.taskForm.reset();
    this.isEdit = false; // Reset the edit mode flag
  }

  getManagers(): void {
    this.projectService.getManagers().subscribe(
      {
        next: (managers: Manager[]) => {
          this.managers = managers.map(manager => ({
            key: manager.id,
            value: `${manager.firstName} ${manager.lastName}`
          }));
        this.managers = [...this.managers, { key: 0, value: 'Create New' }];

          console.log('Retrieved managers:', this.managers);
        },  
        error: (error) => {
          console.error('Error retrieving managers:', error);
          this.snackBar.open('Error retrieving managers', 'Close', {
            duration: 2000,
            panelClass: ['snackbar-error']
          });
        }
      }
    );
    this.cdr.detectChanges(); // Ensure the view is updated with the new managers
  }

  onManagerSelected(event: any): void {
    console.log('Selected manager:', event.value);
    if (event.value === 0) {
      // Logic to handle "Create New" option
      console.log('Create new manager selected');
      this.dialogRef = this.dialog.open(PersonComponent, {
        data: { Manager: 'Account Manager' },
        width: '700px',
        height: '450px',
        maxWidth: '90vw',
        maxHeight: '90vh'
      });
      this.dialogRef.afterClosed().subscribe(
        {
          next: (response: any) => {
            if (response) {
              // Handle the response from UserInfoComponent
              console.log('New account manager created:', response);
              // Optionally, you can refresh the account managers list or update the form
              this.getManagers();
            }
          }, 
          error: () => {
            console.log('error');
          }
        }
      );
      // You can open a dialog or navigate to a new page to create a new manager
    } else {
      this.taskForm.controls['assignedToId'].setValue(event.value);
    }
    this.cdr.markForCheck(); // Ensure the view is updated
  }
}
