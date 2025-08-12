import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ProjectService } from '../../services/project.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, startWith, map } from 'rxjs';
import { ClientName } from '../../models/clientName.model';
import { Router } from '@angular/router';
import { ErrorService } from '../../services/error.service';

@Component({
  selector: 'app-new-project-form',
  standalone: false,
  templateUrl: './new-project-form.component.html',
  styleUrl: './new-project-form.component.scss'
})
export class NewProjectFormComponent {
  
  options: string[] = [];
  filteredClients!: Observable<ClientName[]>;
  @Output() projectCreated = new EventEmitter();
  projectStatus: string[] = ['Not Started', 'Started', 'Completed', 'On Hold', 'Cancelled'];

  projectForm!: FormGroup;

  constructor(
    private fb: FormBuilder, 
    private projectService: ProjectService, 
    private snackBar: MatSnackBar, 
    private router: Router,
    private errorService: ErrorService
  ) {
    this.projectForm = this.fb.group({
      projectName: ['', [Validators.required, Validators.minLength(3)]],
      projectDescription: [''],
      salesOrderNumber: ['', [Validators.minLength(10)]],
      quoteNumber: [''],
      projectStartDate: [''],
      projectCompletionDate: ['', [Validators.required]],
      clientName: ['', [Validators.required]],
      vendorPONumber: [''],
      clientPONumber: [''],
      clientId: [null],
      vendorId: [null] // Assuming clientId is optional and can be null
    });
  }

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();
    return this.options.filter(option => option.toLowerCase().includes(filterValue));
  }

  onSubmit() {
    this.validateStartAndCompletionDate();
    this.saveProject('projectList');
    this.router.navigate(['/projectlist']); // Navigate to the projects list or desired route after saving
  }

  saveProject(routeTo: string){
    let projectId = 0;
    if (this.projectForm.valid) {
      console.log('Project Form Value:', this.projectForm.value);
      this.filteredClients.subscribe(clientNames => {
        const clientName = this.projectForm.get('clientName')?.value;
        console.log('Client Name:', clientName);
        const matchedClient = clientNames.find(client => client.name.toLowerCase() === clientName.toLowerCase());
        if (matchedClient) {
          this.projectForm.patchValue({ clientId: matchedClient.id });
        } 
      });
      this.projectForm.patchValue({
        clientId: this.projectForm.get('clientId')?.value || 0,
        vendorId: this.projectForm.get('vendorId')?.value || 0
      });
      this.projectService.saveNewProject(this.projectForm.value).subscribe({
        next: (response) => {
          console.log('Project saved successfully:', response);
          projectId = response.id ?? 0; // Assign 0 if response.id is null
          this.snackBar.open('Project has been created successfully!', 'Close', {
            duration: 2000,
            panelClass: ['snackbar-success']
          });
          this.projectService.emitProjectCreated('A new project has been successfully created!');
          this.resetForm();
          switch (routeTo) {
            case 'projectdetails':
              this.router.navigate(['/projectdetails', projectId]);
              break;
            case 'projectList':
              this.router.navigate(['/projectlist']);
              break;
            default:
                this.resetForm();
              break;
          }
        },
        error: (error) => {
          console.error('Error saving project:', error);
        },
        complete: () => {
          console.log('Project save operation completed');
        }
      });
    } else {
      this.projectForm.markAllAsTouched();
    }

  }

  resetForm() {
    this.projectForm.reset();
  }

  saveAndNext(): void {
    this.validateStartAndCompletionDate();
    let projectId = this.saveProject('projectdetails');
  }

  getErrorMessage(fieldName: string) {
    const field = this.projectForm.get(fieldName);
    let errorMessage = '';
    let minLengthErrorMessage = field?.errors?.['minlength']
      ? `Minimum length is ${field.errors['minlength'].requiredLength}`
      : '';
    errorMessage = this.errorService.getFormFieldErrorMessage(fieldName);

    return field?.hasError('required')
      ? errorMessage
      : field?.hasError('minlength')
      ? minLengthErrorMessage
      : '';
  }

  get projectName() {
    return this.projectForm.get('projectName');
  }

  get salesOrderNumber() {
    return this.projectForm.get('salesOrderNumber');
  }

  get quoteNumber() {
    return this.projectForm.get('quoteNumber');
  }

  get projectCompletionDate() {
    return this.projectForm.get('projectCompletionDate');
  }
  
  get clientName() {
    return this.projectForm.get('clientName');
  }

  get purchaseOrderNumber() {
    return this.projectForm.get('purchaseOrderNumber'); 
  }

  get clientPONumber() {
    return this.projectForm.get('clientPONumber');
  }

  get vendorPONumber() {
    return this.projectForm.get('vendorPONumber');
  }

  onSalesOrderNumberInput(e: Event) {
    // Logic to handle changes in the sales order number input field
    const salesOrderNumber = (e.target as HTMLInputElement).value;
    if (salesOrderNumber.length > 9) {
      this.projectService.validateSalesOrderNumber(salesOrderNumber).subscribe({
        next: (isValid) => {
          if (isValid) {
            console.log('Sales order number is valid:', isValid);
            this.snackBar.open('Sales Order Number has been validated', 'Close', {
              duration: 2000
            });
          } else {
            console.error('Sales order number is invalid.');
          }
        },
        error: (error) => { 
          console.error('Error validating sales order number:', error);
        },
        complete: () => {
          console.log('Sales order number validation completed');
        }
      });
    }
  }

  onClientNameInput(e: Event) {
    const clientName = (e.target as HTMLInputElement).value;
    if (clientName.length > 2) {
      this.projectService.retrieveClientNames(clientName).subscribe({
         next: (clientNames) => {
          if (clientNames && clientNames.length > 0) {
            console.log('Client names received:', clientNames);
            this.filteredClients = new Observable<ClientName[]>(subscriber => {
              subscriber.next(clientNames);});

            this.snackBar.open('Client names retrieved successfully', 'Close', {
              duration: 2000
            });            
          } else {
            console.warn('No client names found for the input.');
            this.snackBar.open('No client names found', 'Close', {
              duration: 2000
            });
          }
        },
        error: (error) => {
          console.error('Error retrieving client names:', error);
          this.snackBar.open('Error retrieving client names', 'Close', {
            duration: 2000
          });
        },
        complete: () => {
          console.log('Client name retrieval completed');
        }
      });
    }
  }

  onPONumberInput(e: Event) {
    const poNumber = (e.target as HTMLInputElement).value;
    if (poNumber.length > 9) {
      this.projectService.validatePONumber(poNumber).subscribe({
        next: (po: number) => {
          if (po > 0) {
            console.log('Purchase order number is valid:', po);
            this.projectForm.patchValue({ vendorId: po }); // Assuming clientId is the ID returned by the validation
            this.snackBar.open('Purchase order number has been validated', 'Close', {
              duration: 2000
            });
          } else {
            console.error('Purchase order number is invalid.');
          }
        },
        error: (error) => { 
          console.error('Error validating purchase order number:', error);
        },
        complete: () => {
          console.log('Purchase order validation completed');
        }
      });
    }
  }

  validateStartAndCompletionDate(): void {
    const startDate = this.projectForm.get('projectStartDate')?.value;
    const sDate = new Date(startDate);
    const completionDate = this.projectForm.get('projectCompletionDate')?.value;
    const cDate = new Date(completionDate);
    if (sDate && cDate && sDate >= cDate) {
      this.projectForm.get('projectCompletionDate')?.setErrors({ invalidDate: true });
      this.snackBar.open('Project Completion Date must be greater than Project Start Date.', 'Close', {
        duration: 3000
      });
    }
  }

  saveAndNew(): void {
    this.validateStartAndCompletionDate();
    this.saveProject('');
  }
}
