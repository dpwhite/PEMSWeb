import { Component } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'Lonestar Electric Supply Project Management System';
  // This is the main component of the application. It serves as the root component that contains the router outlet for navigation.
}
