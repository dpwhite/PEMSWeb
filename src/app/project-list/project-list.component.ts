import { Component, OnInit, AfterViewInit, ViewChild, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ProjectService } from '../services/project.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Project } from '../models/project.model';
import { Store } from '@ngxs/store';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort, Sort } from '@angular/material/sort';
import {LiveAnnouncer} from '@angular/cdk/a11y';
import { MatPaginator } from '@angular/material/paginator';
import { filter } from 'rxjs';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-project-list',
  standalone: false,
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.scss'
})
export class ProjectListComponent implements OnInit, AfterViewInit  {
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  searchTerm: string = '';
  dialogRef: any;
  displayedColumns: string[] = ['projectName', 'clientName', 'salesOrderNumber', 'accountManager', 'projectManager', 'dateStarted', 'dateCompleted', 'status'];
  filterColumns: string[] = ['projectName', 'clientName', 'salesOrderNumber', 'accountManager', 'projectManager', 'dateStarted', 'dateCompleted', 'status'];
  filterValues = {
    projectName: '',
    salesOrderNumber: '',
    accountManager: '',
    projectManager: '',
    clientName: '',
    dateStarted: '',
    dateCompleted: '',
    status: '' 
  }

  projectNameFilter = new FormControl('');
  salesOrderNumberFilter = new FormControl('');
  accountManagerFilter = new FormControl('');
  projectManagerFilter = new FormControl('');
  clientNameFilter = new FormControl('');
  dateStartedFilter = new FormControl('');
  dateCompletedFilter = new FormControl('');
  statusFilter = new FormControl('');
  //dataSource: Project[] = [];
  //user$: Observable<string>;
  dataSource = new MatTableDataSource<Project>([]);
private _liveAnnouncer = inject(LiveAnnouncer);

  constructor(private router: Router, private dialog: MatDialog, private projectService: ProjectService, private snackBar: MatSnackBar, private store: Store) {
    this.dataSource.filterPredicate = this.createFilter();
   }
  
  gotoNewProject(): void {
    this.router.navigate(['/newproject']);
  }

  ngOnInit(): void {
    this.projectService.getProjects().subscribe(
      {
        next: (projects: Project[]) => {
          if (projects && projects.length > 0) {
            this.dataSource.data = projects;
            this.dataSource.sort = this.sort;
            this.dataSource.paginator = this.paginator;
            console.log('Projects retrieved successfully:', this.dataSource);
          } else {
        this.snackBar.open('No projects found.', 'Close', {
          duration: 2000,
          panelClass: ['snackbar-info']
        });
      }
        },
        error: (error) => {
          console.error('Error retriev ing projects:', error);
          this.snackBar.open('Error retrieving projects', 'Close', {
            duration: 2000,
            panelClass: ['snackbar-error']
          }); 
      }
    });

    this.projectNameFilter.valueChanges.subscribe(value => {
    this.filterValues.projectName = value ? value.trim().toLowerCase() : '';
    this.dataSource.filter = JSON.stringify(this.filterValues);
    console.log('Project Name Filter:', this.filterValues.projectName);
    console.log('Filter values:', JSON.stringify(this.filterValues));
    console.log('Data source after filter:', this.dataSource.filteredData);
    });

    this.salesOrderNumberFilter.valueChanges.subscribe(value => {
      this.filterValues.salesOrderNumber = value ? value.trim().toLowerCase() : '';
      this.dataSource.filter = JSON.stringify(this.filterValues);
      console.log('Sales Order Number Filter:', this.filterValues.salesOrderNumber);
    });

    this.accountManagerFilter.valueChanges.subscribe(value => {
      this.filterValues.accountManager = value ? value.trim().toLowerCase() : '';
      this.dataSource.filter = JSON.stringify(this.filterValues);
      console.log('Account Manager Filter:', this.filterValues.accountManager);
    });

    this.projectManagerFilter.valueChanges.subscribe(value => {
      this.filterValues.projectManager = value ? value.trim().toLowerCase() : '';
      this.dataSource.filter = JSON.stringify(this.filterValues);
      console.log('Project Manager Filter:', this.filterValues.projectManager);
    });

    this.clientNameFilter.valueChanges.subscribe(value => {
      this.filterValues.clientName = value ? value.trim().toLowerCase() : '';
      this.dataSource.filter = JSON.stringify(this.filterValues);
      console.log('Client Name Filter:', this.filterValues.clientName);
    });

    this.dateStartedFilter.valueChanges.subscribe(value => {
      this.filterValues.dateStarted = value ? value.trim().toLowerCase() : '';
      this.dataSource.filter = JSON.stringify(this.filterValues);
      console.log('Date Started Filter:', this.filterValues.dateStarted);
    });

    this.dateCompletedFilter.valueChanges.subscribe(value => {
      this.filterValues.dateCompleted = value ? value.trim().toLowerCase() : '';
      this.dataSource.filter = JSON.stringify(this.filterValues);
      console.log('Date Completed Filter:', this.filterValues.dateCompleted);
    });

    this.statusFilter.valueChanges.subscribe(value => {
      this.filterValues.status = value ? value.trim().toLowerCase() : '';
      this.dataSource.filter = JSON.stringify(this.filterValues);
      console.log('Status Filter:', this.filterValues.status);
    });

  }
  
  
  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  announceSortChange(sortState: Sort) {
    if (sortState.direction) {
      this._liveAnnouncer.announce(`Sorted ${sortState.direction}ending`);
    } else {
      this._liveAnnouncer.announce('Sorting cleared');
    }
    console.log('Sort state:', sortState);
    console.log('Data source sort:', this.dataSource.sort);
    console.log('Data source:', JSON.stringify(this.dataSource.data));
  }

  applyFilter(event: Event) {
    const filterValue = event.toString().toLowerCase();
    this.dataSource.filter = filterValue.trim().toLowerCase();
    console.log('Filter applied:', filterValue);
    console.log('Data source after filter:', this.dataSource.filteredData);
  }

  newApplyFilter(column: string, e: Event) {
    console.log('Data source before filter:', this.dataSource.filteredData);
    var index = this.filterColumns.indexOf(column);
    if (index !== -1) {
      let filterValue = (e.target as HTMLInputElement).value.trim().toLowerCase();
      
      //console.log('Filter value for column:', column, 'is:', filterValue)
      //this.filterValues[index] = filterValue;
      console.log('Filter values:', this.filterValues);
      this.dataSource.filter = JSON.stringify(filterValue);
      //this.dataSource.filter = filterValue;
      console.log('Data source after filter:', this.dataSource.filteredData);
    }
    //console.log('Filter applied for column:', column, 'with value:', this.filterValues[index]);
  }

  clearFilter() {
    this.dataSource.filter = '';
    this.searchTerm = '';
    this.projectNameFilter.setValue('');
    this.salesOrderNumberFilter.setValue('');
    this.accountManagerFilter.setValue('');
    this.projectManagerFilter.setValue('');
    this.clientNameFilter.setValue('');
    this.dateStartedFilter.setValue('');
    this.dateCompletedFilter.setValue('');
    this.statusFilter.setValue('');
  }

onIconClick() {
  this.searchTerm = '';
  this.dataSource.filter = '';
}

createFilter(): (data: any, filter: string) => boolean {
    let filterFunction = function(data: any, filter: any): boolean {
      let searchTerms = JSON.parse(filter);
      let projectName = data.projectName ? data.projectName.toLowerCase() : '';
      let salesOrderNumber = data.salesOrderNumber ? data.salesOrderNumber.toString().toLowerCase() : '';
      let accountManager = data.accountManager ? data.accountManager.toLowerCase() : '';  
      let projectManager = data.projectManager ? data.projectManager.toLowerCase() : '';
      let clientName = data.clientName ? data.clientName.toLowerCase() : '';
      let dateStarted = data.startDate ? data.startDate.toLowerCase() : '';
      let dateCompleted = data.completionDate ? data.completionDate.toLowerCase() : '';
      let status = data.status ? data.status.toLowerCase() : '';

      return projectName.indexOf(searchTerms.projectName) !== -1
        && salesOrderNumber.indexOf(searchTerms.salesOrderNumber) !== -1
        && accountManager.indexOf(searchTerms.accountManager) !== -1
        && projectManager.indexOf(searchTerms.projectManager) !== -1
        && clientName.indexOf(searchTerms.clientName) !== -1
        && dateStarted.indexOf(searchTerms.dateStarted) !== -1
        && dateCompleted.indexOf(searchTerms.dateCompleted) !== -1
        && status.indexOf(searchTerms.status) !== -1;

      return data.projectName.toLowerCase().indexOf(searchTerms.projectManager) !== -1
        && data.salesOrderNumber.toString().toLowerCase().indexOf(searchTerms.salesOrderNumber) !== -1
        && data.accountManager.toLowerCase().indexOf(searchTerms.accountManager) !== -1
        && data.projectManager.toLowerCase().indexOf(searchTerms.projectManager) !== -1
        && data.clientName.toLowerCase().indexOf(searchTerms.clientName) !== -1
        && data.dateStarted.toLowerCase().indexOf(searchTerms.dateStarted) !== -1
        && data.dateCompleted.toLowerCase().indexOf(searchTerms.dateCompleted) !== -1
        && data.status.toLowerCase().indexOf(searchTerms.status) !== -1;
    }
    return filterFunction;
  }

}