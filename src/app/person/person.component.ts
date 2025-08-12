import { Component, Inject, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Form, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LoginModel } from '../models/login.model';
import { AuthService } from '../services/auth.service';
import { Observable, Subscription } from 'rxjs';
import { MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-person',
  standalone: false,
  templateUrl: './person.component.html',
  styleUrl: './person.component.scss'
})
export class PersonComponent implements OnInit {

  userInfoForm!: FormGroup;
  titles: string[] = ['Account Manager', 'Project Manager', 'Outside Sales', 'Other'];
  user: LoginModel | null = null;

   constructor(
    private fb: FormBuilder,
    private router: Router,  
    private authService: AuthService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<PersonComponent>,
    private snackBar: MatSnackBar){
       this.userInfoForm = this.fb.group({
          firstName:  ['', Validators.required],
          lastName:  ['', Validators.required],
          email:  ['', [Validators.required, Validators.email]],
          phone:  [''],
          title: 'Account Manager'
        });
    }

  updateUserInfo() {
    if (!this.userInfoForm.valid) {
      this.userInfoForm.markAllAsTouched();
      console.warn('User info form is invalid:', this.userInfoForm.errors, this.userInfoForm.value);
      return;
    }
    const email = this.userInfoForm.controls['email'].value;
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(email)) {
      this.snackBar.open('Please enter a valid email address.', 'Close', {
        duration: 2000,
        panelClass: ['snackbar-error']
      });
      return; // Exit if the email is invalid
    }
    // Add logic to save/update user info here
    console.log('User info updated:', this.user);
    // You can add service calls or other logic as needed
    this.authService.addManager({      
      userName: this.user?.userName!, 
      emailAddress: this.userInfoForm.value.emailAddress || '',
      firstName: this.userInfoForm.value.firstName || '',
      lastName: this.userInfoForm.value.lastName || '',
      phone: this.userInfoForm.value.phone || '',
      title: this.userInfoForm.value.title || '',
    }).subscribe((response: any) => {
      console.log('Manager has been added: ', response);
      this.dialogRef.close(true);
    }, (error: any) => {
      console.error('Problem adding manager:', error);
      this.dialogRef.close(false);
    }
    );
  }

  cancel() {
    // Logic to handle cancellation, e.g., navigate back or reset the form
    console.log('User info update cancelled');
    this.dialogRef.close();
  }

  ngOnInit(): void {
    console.log('Data received in PersonComponent:', this.data);
    this.userInfoForm.patchValue({
      title: this.data.Manager || 'Account Manager'
    });
  } 
  
  get firstName() {
    return this.userInfoForm.get('firstName');
  }
  get lastName() {
    return this.userInfoForm.get('lastName');
  }
  get email() {
    return this.userInfoForm.get('email');
  }
}
