import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { LoginModel } from '../models/login.model';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SetUser } from '../shared/app.action';
import { Store } from '@ngxs/store';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  loginFailed = false;

  constructor(private router: Router, private authService: AuthService, private readonly store: Store) {
    // Initialize your form and observable here
  }

  ngOnInit(): void {
    // Logic to run on component initialization
  }

  onSubmit(creds: LoginModel): void {
    // Logic to handle form submission
    this.loginFailed = false;
    this.authService.login(creds).subscribe({
      next: (response: any) => {
        console.log('Login successful:', response);
        this.store.dispatch(new SetUser(creds)); // Dispatch action to set user in the store
        this.authService.setAuthCookie(response.token); // Assuming the response contains a token
        if (response.user.isPasswordChangeRequired) {
          this.router.navigate(['/changepassword']); // Navigate to change password page
        } else {
          this.router.navigate(['/projectlist']); // Navigate to project list on successful login
        }
      },
      error: (error: any) => {
        console.error('Login failed:', error);
        this.loginFailed = true; // Set loginFailed to true if login fails
      }
    });
  }

  onCancel(): void {
    // Logic to handle cancel action
  }

}
