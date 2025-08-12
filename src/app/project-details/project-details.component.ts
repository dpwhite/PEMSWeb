import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-project-details',
  standalone: false,
  templateUrl: './project-details.component.html',
  styleUrl: './project-details.component.scss'
})
export class ProjectDetailsComponent {

  constructor(private router: Router,) {
    // Initialization logic can go here if needed
  }
  gotoProjectList() {
    // Logic to navigate to the project list page
    console.log('Navigating to project list...');
    this.router.navigate(['/projectlist']);
  }

  gotoNewProject(): void {
    this.router.navigate(['/newproject']);
  }
}
