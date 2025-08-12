import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Form, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngxs/store';
import { AppState } from '../shared/app.state';
import { LoginModel } from '../models/login.model';
import { AuthService } from '../services/auth.service';
import { Observable, Subscription } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { ChangePasswordFormComponent } from '../login/change-password-form/change-password-form.component';

@Component({
  selector: 'app-user-info',
  standalone: false,
  templateUrl: './user-info.component.html',
  styleUrl: './user-info.component.scss'
})
export class UserInfoComponent implements OnInit { 
   user$: Observable<LoginModel>;
  userInfoForm!: FormGroup;
  titles: string[] = ['Account Manager', 'Project Manager'];
  user: LoginModel | null = null;
  dialogRef: any;
  private changePasswordSuccessSub?: Subscription;
   constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router, 
    private store: Store,
    private authService: AuthService,  
    private dialog: MatDialog) {
       this.userInfoForm = this.fb.group({
          firstName:  [''],
          lastName:  [''],
          email:  [''],
          phone:  [''],
          title: 'Account Manager'
        });
            this.user$ = this.store.select(AppState.getUser);

          this.user = this.store.selectSnapshot(AppState.getUser);
    }

  updateUserInfo() {
    // Add logic to save/update user info here
    console.log('User info updated:', this.user);
    // You can add service calls or other logic as needed
    this.authService.updateUserInfo({      
      userName: this.user?.userName!, 
      emailAddress: this.userInfoForm.value.emailAddress || '',
      firstName: this.userInfoForm.value.firstName || '',
      lastName: this.userInfoForm.value.lastName || '',
      phone: this.userInfoForm.value.phone || '',
      title: this.userInfoForm.value.title || '',
    }).subscribe((response: any) => {
      console.log('Password changed successfully:', response);
    }, (error: any) => {
      console.error('Error changing password:', error);
    }
    );
    // After updating user info, navigate to the project list
    this.router.navigate(['/projectlist']); // Navigate to the projects list or desired route after saving
  }

  gotoProjectList() {
    // Logic to navigate to the project list page
    console.log('Navigating to project list...');
    this.router.navigate(['/projectlist']);
  }

  cancel() {
    // Logic to handle cancellation, e.g., navigate back or reset the form
    console.log('User info update cancelled');
    this.router.navigate(['/projectlist']);
  }

  gotoNewProject(): void {
    this.router.navigate(['/newproject']);
  }

  gotoChangePassword(): void {
    this.dialogRef = this.dialog.open(ChangePasswordFormComponent, {
      width: '400px',
      height: '400px',
      data: { user: this.user }
    });

    // Subscribe to changePasswordSuccess event
    this.changePasswordSuccessSub = this.authService.changePasswordSuccess$.subscribe(() => {
      if (this.dialogRef) {
        this.dialogRef.close();
      }
    });

    this.dialogRef.afterClosed().subscribe((result: any) => {
      // Unsubscribe to avoid memory leaks
      if (this.changePasswordSuccessSub) {
        this.changePasswordSuccessSub.unsubscribe();
      }
      if (result) {
        console.log('Change password dialog closed with result:', result);
      } else {
        console.log('Change password dialog was closed without result');
      }
    });
  }

  ngOnInit(): void {
    this.authService.getUserInfo(this.user?.userName!).subscribe((userInfo: LoginModel) => {
      this.userInfoForm.patchValue({
        firstName: userInfo.firstName || '',
        lastName: userInfo.lastName || '',
        email: userInfo.emailAddress || '',
        phone: userInfo.phone || '',
        title: userInfo.title || 'Account Manager',
      });
      this.user = userInfo;
      console.log('User info loaded:', this.user);
    }, (error: any) => {
      console.error('Error loading user info:', error);
      this.userInfoForm.reset();
      this.user = null;
    });
  }
}
