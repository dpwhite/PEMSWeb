import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { combineLatest, map, Observable, of } from 'rxjs';
import { Store } from '@ngxs/store';
import { AppState } from '../../shared/app.state';
import { ChangePassword } from '../../models/changePassword.model';
import { LoginModel } from '../../models/login.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

@Component({
  selector: 'app-change-password',
  standalone: false,
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss'
})
export class ChangePasswordComponent {
  changePasswordForm: FormGroup;
  errorMessage!: string;
  user$: Observable<LoginModel>;
  changePassword!: ChangePassword;
  constructor(private fb: FormBuilder, private authService: AuthService, private store: Store, private snackBar: MatSnackBar, private router: Router) {
    this.changePasswordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmNewPassword: ['', [Validators.required]]
    });

    this.user$ = this.store.select(AppState.getUser);
    }

  onSubmit() {
    const user = this.store.selectSnapshot(AppState.getUser);

    if (this.changePasswordForm.valid) {
      const { currentPassword, newPassword, confirmNewPassword } = this.changePasswordForm.value;
      this.changePassword = {
        currentPassword: currentPassword,
        newPassword: newPassword,
        userName: user.userName,
        userId: user.userId!
      };

      if (newPassword !== confirmNewPassword) {
        this.errorMessage = 'New passwords do not match.';
        return;
      }

      this.authService.changePassword(this.changePassword).subscribe({
        next: () => {
          // Handle successful password change
          this.snackBar.open('Password changed successfully.', 'Close', {
            duration: 3000,
            panelClass: ['snackbar-success']
          });
          this.router.navigate(['/login']); // Redirect to login page after successful changes
        },
        error: (error: any) => {
          this.errorMessage = 'Failed to change password.';
        }
      });
    } else {
      this.errorMessage = 'Please fill out the form correctly. New password must be at least 6 characters long.';
    }
  }
}
