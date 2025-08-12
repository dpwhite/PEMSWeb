import { Component, OnInit, OnChanges, ChangeDetectorRef, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Project } from '../../models/project.model';
import { ErrorService } from '../../services/error.service';
import { ProjectService } from '../../services/project.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ConfirmationDialogComponent } from '../../modals/confirmation-dialog/confirmation-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { KeyValue } from '@angular/common';
import { PersonComponent } from '../../person/person.component';
import { Manager } from '../../models/manager';

export interface Materials {
  name: string;
  checked: boolean;
}

@Component({
  selector: 'app-details',
  standalone: false,
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss']
})
export class DetailsComponent implements OnInit {
  projectForm!: FormGroup;
  otherMaterialChecked: boolean = false;
  otherMaterialText: string = '';
  projectId: string | null = null; // To store the retrieved ID
  projectTypes: string[] = ['Undefined', 'Solar', 'Wind', 'Data Center', 'Power Generation', 'Oil & Gas', 'Chemical'];
  projectStatus: string[] = ['Draft', 'In Progress', 'On Hold', 'Completed', 'Cancelled'];
  accountManagers: KeyValue<string, string>[] = [];
  salesManagers: KeyValue<string, string>[] = [];
  projectManagers: KeyValue<string, string>[] = [];
  poNumber: string = '';
  dialogRef: any;
  materials: Materials[] = [
    { name: 'High Voltage Circuit', checked: false },
    { name: 'Breaker', checked: false },
    { name: 'MPT/GSU', checked: false },
    { name: 'MV Cable', checked: false },
    { name: 'MV Transformer', checked: false },
    { name: 'Switchboard/Panelboard', checked: false },
    { name: 'Low Voltage Circuit', checked: false },
    { name: 'Other', checked: false }
  ];


  constructor(
    private fb: FormBuilder,
    private errorService: ErrorService,
    private projectService: ProjectService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Retrieve the 'id' parameter from the query string
    this.projectId = this.route.snapshot.paramMap.get('id');
    console.log('Retrieved project ID:', this.projectId);
    // Optionally, load the project details using the ID

    this.projectForm = this.fb.group({
      projectName: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      salesOrderNumber: ['', [Validators.required, Validators.minLength(10)]],
      quoteNumber: [''],
      startDate: [''],
      completionDate: ['', [Validators.required]],
      projectManager: [''],
      accountManager: [''],
      salesManager: [''],
      status: [''],
      internalProjectName: ['', [Validators.minLength(3)]],
      projectType: [''],
      projectOwner: ['', [Validators.minLength(3)]],
      otherMaterial: [''],
      materialsProvided: [[]],
      projectManagerId: [''],
      accountManagerId: [''],
      salesManagerId: [''],
      selectedOption: [''],
      purchaseOrderNumber: ['']
    });

    this.getManagers();

    if (this.projectId) {
      this.loadProjectDetails(this.projectId);
    }
    
  }

  loadProjectDetails(id: string): void {
    this.projectService.getProjectById(id).subscribe({
      next: (project: any) => {
      
        console.log('Loaded project details:', project);
        project.materialsProvided.forEach((material: string) => {
          const foundMaterial = this.materials.find(m => m.name === material);
          if (foundMaterial) {
            foundMaterial.checked = true; // Mark the material as checked
            if (material === 'Other') {
              this.otherMaterialChecked = true;
              this.otherMaterialText = material; // Store the custom material name
            }
          }
        });
        this.projectForm.patchValue(project); // Populate the form with project details
        this.poNumber = project.purchaseOrderNumber || '';
        //Set accountManager dropdown to the correct key by matching the name
        if (project.accountManager !== null) {
          const found = this.accountManagers.find(mgr => mgr.value === project.accountManager);
          if (found) {
            //this.projectForm.get('accountManagerId')?.setValue(found.key);
            this.projectForm.get('accountManager')?.setValue(found.key);
          }
        }
        
        if (project.projectManager !== null) {
          const found = this.projectManagers.find(mgr => mgr.value === project.projectManager);
          if (found) {
            //this.projectForm.get('projectManagerId')?.setValue(found.key);
            this.projectForm.get('projectManager')?.setValue(found.key);
          }
        }
        if (project.salesManager !== null) {
          const found = this.salesManagers.find(mgr => mgr.value === project.salesManager);
          if (found) {
            //this.projectForm.get('salesManagerId')?.setValue(found.key);
            this.projectForm.get('salesManager')?.setValue(found.key);
          }
        }
        if ((project.startDate !== null) && (project.startDate !== '')) {
          const startDate = new Date(project.startDate);
          this.projectForm.get('startDate')?.setValue(startDate.toISOString().substring(0, 10)); // Format to YYYY-MM-DD
        }
        if ((project.completionDate !== null) && (project.completionDate !== '')) {
          const completionDate = new Date(project.completionDate);
          this.projectForm.get('completionDate')?.setValue(completionDate.toISOString().substring(0, 10)); // Format to YYYY-MM-DD
        }
      },
      error: (error) => {
        console.error('Error loading project details:', error);
      }
    });
    console.log('Project form values:', this.projectForm.value);
  }

  onSubmit(): void {
    if (this.projectForm.valid) {
      const project: Project = this.projectForm.value;
      project.projectManagerId = this.projectForm.get('projectManager')?.value.toString(); 
      project.accountManagerId = this.projectForm.get('accountManager')?.value.toString();
      project.salesManagerId = this.projectForm.get('salesManager')?.value.toString();
      this.projectService.updateProject(this.projectId!, project).subscribe({
        next: (response) => {
          console.log('Project updated successfully:', response);
          // Handle success, e.g., show a success message or navigate to another page
          this.snackBar.open('Project has been updated successfully!', 'Close', {
              duration: 2000
            });
        },
        error: (error) => {
          console.error('Error updating project:', error);
          // Handle error, e.g., show an error message
          this.snackBar.open('There was a problem updating the project', 'Close', {
            duration: 2000
          });
        }
      });
    }
    else {
      console.log('Form is invalid');
      // Handle form validation errors
    }
  }

  onMaterialChange(material: Materials, isChecked: boolean): void {
    const materialsProvided = this.projectForm.get('materialsProvided')?.value as string[];

    this.projectForm.markAsTouched();
    if (isChecked) {
      // Add the material to the array
      materialsProvided.push(material.name);
      if (material.name === 'Other') {
        this.otherMaterialChecked = true;
      }
    } else if (material.name === 'Other') {
      this.otherMaterialChecked = false;
      // If "Other" is unchecked, remove it and the custom material name
      const otherMaterialIndex = materialsProvided.indexOf(material.name);
      if (otherMaterialIndex > -1) {
        materialsProvided.splice(otherMaterialIndex, 1);
      }
      this.otherMaterialText = ''; // Clear the custom material name
      this.projectForm.get('otherMaterial')?.setValue(this.otherMaterialText);
      const customMaterialIndex = materialsProvided.findIndex(item => item === material.name);
      if (customMaterialIndex > -1) {
        materialsProvided.splice(customMaterialIndex, 1);
      }
    } else if (materialsProvided.includes(material.name)) {
      // If the material is already in the array, remove it
      const index = materialsProvided.indexOf(material.name);
      if (index > -1) {
        materialsProvided.splice(index, 1);
      }
    } else {
      // Remove the material from the array
      const index = materialsProvided.indexOf(material.name);
      if (index > -1) {
        materialsProvided.splice(index, 1);
      }
    }

    // Update the form control value
    this.projectForm.get('materialsProvided')?.setValue(materialsProvided);
    console.log('Updated materialsProvided:', materialsProvided);
  }

  onOtherMaterialChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.otherMaterialText = input.value;
    // const materialsProvided = this.projectForm.get('materialsProvided')?.value as string[];
    // const otherMaterialIndex = materialsProvided.indexOf('Other');
    // if (otherMaterialIndex > -1) {
    //   materialsProvided[otherMaterialIndex] = this.otherMaterialText;
    // } else {
    //   materialsProvided.push(this.otherMaterialText);
    // }
    this.projectForm.get('otherMaterial')?.setValue(this.otherMaterialText);
  }

  cancel(): void { 
    // Logic to handle cancel action
    if (this.projectForm.dirty || this.projectForm.touched) {
      // If the form is dirty, show a confirmation dialog
      this.dialogRef = this.dialog.open(ConfirmationDialogComponent, {maxWidth: '100vw', maxHeight: '100vw'});
      this.dialogRef.afterClosed().subscribe(
        {
          next: (response: any) => {
            if (response === true) {
              this.router.navigate(['/projectlist']);
            }
          }, 
          error: () => {
            console.log('error');
          }
        }
      ) 
    }
    else {
      this.router.navigate(['/projectlist']);
    }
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
    return this.projectForm.get('completionDate');
  }

  get purchaseOrderNumber() {
    return this.projectForm.get('purchaseOrderNumber'); 
  }

  get internalProjectName() {
    return this.projectForm.get('internalProjectName');
  }

  get accountManager() {
    return this.projectForm.get('accountManager');
  }

  get salesManager() {
    return this.projectForm.get('salesManager');
  }

  get projectOwner() {
    return this.projectForm.get('projectOwner');
  } 

  get projectManager() {
    return this.projectForm.get('projectManager');
  }

  get projectStartDate() {
    return this.projectForm.get('startDate');
  }

  onAccountManagerSelected(event: any): void {
    const selectedKey = event.value;
    const selectedManager = this.accountManagers.find(mgr => mgr.key === selectedKey);
    console.log('Selected Account Manager:', selectedManager);
    // You can add additional logic here if needed
    if (selectedKey === '0') {
      // Logic to handle "Create New" option
      console.log('Create New Account Manager selected');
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
      // You can navigate to a different route or open a dialog to create a new account manager
    }    
  }

onSalesManagerSelected(event: any): void {
    const selectedKey = event.value;
    const selectedManager = this.salesManagers.find(mgr => mgr.key === selectedKey);
    console.log('Selected Sales Manager:', selectedManager);
    // You can add additional logic here if needed
    if (selectedKey === '0') {
      // Logic to handle "Create New" option
      console.log('Create New Account Manager selected');
      this.dialogRef = this.dialog.open(PersonComponent, {
        data: { Manager: 'Outside Sales' },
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
      // You can navigate to a different route or open a dialog to create a new account manager
    }    
  }

  onProjectManagerSelected(event: any): void {
    const selectedKey = event.value;
    const selectedManager = this.projectManagers.find(mgr => mgr.key === selectedKey);
    console.log('Selected Project Manager:', selectedManager);
    // You can add additional logic here if needed
    if (selectedKey === '0') {
      console.log('Create New Project Manager selected');
      this.dialogRef = this.dialog.open(PersonComponent, {
        data: { Manager: 'Project Manager' },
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
              console.log('New project manager created:', response);
              // Optionally, you can refresh the account managers list or update the form
              this.getManagers();
            }
          }, 
          error: () => {
            console.log('error');
          }
        }
      );
    }
  }

  getManagers(): void {
    this.projectService.getManagers().subscribe({
      next: (managers: Manager[]) => {        
        this.accountManagers = managers
          .filter(mgr => mgr.title === "Account Manager")
          .map(mgr => ({ key: mgr.id.toString(), value: mgr.fullName }));
        this.accountManagers = [...this.accountManagers, { key: '0', value: 'Create New' }];
        this.salesManagers = managers
          .filter(mgr => mgr.title === "Outside Sales")
          .map(mgr => ({ key: mgr.id.toString(), value: mgr.fullName }));
        this.salesManagers = [...this.salesManagers, { key: '0', value: 'Create New' }];
        this.projectManagers = managers
          .filter(mgr => mgr.title === 'Project Manager')
          .map(mgr => ({ key: mgr.id.toString(), value: mgr.fullName }));
        this.projectManagers = [...this.projectManagers, { key: '0', value: 'Create New' }];
        console.log('Managers loaded:', this.accountManagers, this.salesManagers, this.projectManagers);
        // Update the form controls with the loaded managers
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error fetching managers:', error);
        this.snackBar.open('Failed to load account managers', 'Close', {
          duration: 2000
        });
      }
    });
  }

  ngOnChanges(): void {
    // This method can be used to handle changes in input properties if needed
    console.log('Changes detected in DetailsComponent');
  }
}
