import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LoginModel } from '../models/login.model';
import { ChangePassword } from '../models/changePassword.model';
import { environment } from '../../environments/environment';
import { Subject, tap } from 'rxjs'; // <-- Add this import


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  //private apiUrl = 'https://localhost:7085/'; // Replace with your actual API URL
  private apiUrl = environment.apiUrl; //'https://pmsdev-api-hgg9h6acbnhre5gf.southcentralus-01.azurewebsites.net/';
  private readonly cookieName = 'auth_token';

  // Add the Subject for the event
  private changePasswordSuccessSource = new Subject<void>();
  changePasswordSuccess$ = this.changePasswordSuccessSource.asObservable();

  constructor(private http: HttpClient) {
    console.log('Testing the apiurl in Auth Service: ', environment.apiUrl);
   }

  // Call this after successful login
  setAuthCookie(token: string): void {
    // Set cookie to expire in 1 day  
    const expires = new Date();
    expires.setDate(expires.getDate() + 1);
    document.cookie = `${this.cookieName}=${token};expires=${expires.toUTCString()};path=/`;
  }

  // Check if the authentication cookie exists
  isLoggedIn(): boolean {
    return document.cookie.split(';').some((c) => c.trim().startsWith(this.cookieName + '='));
  }

  login(credentials: LoginModel): any {
    console.log(`This is the api call - ${this.apiUrl}api/Auth`);
    return this.http.post(`${this.apiUrl}api/Auth`, credentials);
  } 

  // Optional: Remove the authentication cookie on logout
  clearAuthCookie(): void {
    document.cookie = `${this.cookieName}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/`;
  }

  changePassword(changePassword: ChangePassword): any {
    // Emit the event after a successful password change
    return this.http.put(`${this.apiUrl}api/Auth/ChangePassword`, changePassword).pipe(
      // Only emit on success
      // You may want to handle errors elsewhere
      // tap is imported from rxjs/operators
      // If not already imported, add: import { tap } from 'rxjs/operators';
      tap(() => {
        this.changePasswordSuccessSource.next();
      })
    );
  }

  updateUserInfo(userInfo: Partial<LoginModel>): any {
    return this.http.post(`${this.apiUrl}api/Auth/UpdateUserInfo`, userInfo);
  }

  getUserInfo(userName: string): any {
    return this.http.get<LoginModel>(`${this.apiUrl}api/Auth/GetUserInfo/${userName}`);
  }

  addManager(userInfo: Partial<LoginModel>): any {
    return this.http.post(`${this.apiUrl}api/Auth/AddManager`, userInfo);
  }
}
