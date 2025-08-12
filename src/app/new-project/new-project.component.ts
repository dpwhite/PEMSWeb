import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-new-project',
  standalone: false,
  templateUrl: './new-project.component.html',
  styleUrl: './new-project.component.scss'
})
export class NewProjectComponent {
  @Output() newProjectCreated = new EventEmitter<void>();
  // This component is a placeholder for the new project form
  // It can be used to display the form or handle any additional logic
  // related to creating a new project.
  constructor(private router: Router,) {
    // Initialization logic can go here if needed
  }

  gotoProjectList() {
    // Logic to navigate to the project list page
    console.log('Navigating to project list...');
    this.router.navigate(['/projectlist']);
  }

  // onNewProjectCreated($event: void) {
  //   this.newProjectCreated.emit();  
  // }

  onProjectCreated(e: Event) {
    console.log('New project created event triggered');
    this.newProjectCreated.emit();
  }
}
