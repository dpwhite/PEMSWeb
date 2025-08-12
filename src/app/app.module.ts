import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppRoutingModule } from './app-routing.module';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { AppComponent } from './app.component';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { LoginComponent } from './login/login.component';
import { AppMatModule } from './app-mat.module';
import { LoginFormComponent } from './login/login-form/login-form.component';
import { ProjectListComponent } from './project-list/project-list.component';
import { PageHeaderComponent } from './page-header/page-header.component';
import { NewProjectComponent } from './new-project/new-project.component';
import { NewProjectFormComponent } from './new-project/new-project-form/new-project-form.component';
import { ProjectService } from './services/project.service';
import { ProjectDetailsComponent } from './project-details/project-details.component';
import { DetailsComponent } from './project-details/details/details.component';
import { ErrorService } from './services/error.service';
import { ConfirmationDialogComponent } from './modals/confirmation-dialog/confirmation-dialog.component';
import { TasksComponent } from './project-details/tasks/tasks/tasks.component';
import { TaskService } from './services/task.service';
import { AuthService } from './services/auth.service';
import { ChangePasswordComponent } from './login/change-password/change-password.component';
import { NgxsModule } from '@ngxs/store';
import { NgxsReduxDevtoolsPluginModule } from '@ngxs/devtools-plugin';
import { NgxsStoragePluginModule } from '@ngxs/storage-plugin';
import { AppState } from './shared/app.state';
import { environment } from '../environments/environment';
import { UserInfoComponent } from './user-info/user-info.component';
import { ChangePasswordFormComponent } from './login/change-password-form/change-password-form.component';
import { PersonComponent } from './person/person.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    LoginFormComponent,
    ProjectListComponent,
    PageHeaderComponent,
    NewProjectComponent,
    NewProjectFormComponent,
    ProjectDetailsComponent,
    DetailsComponent,
    ConfirmationDialogComponent,
    TasksComponent,
    ChangePasswordComponent,
    UserInfoComponent,
    ChangePasswordFormComponent,
    PersonComponent
  ],
  imports: [
    CommonModule,
    AppRoutingModule,
    BrowserModule,
    ReactiveFormsModule,
    AppMatModule,
    NgxsModule.forRoot([AppState]),
    NgxsReduxDevtoolsPluginModule.forRoot(),
    NgxsStoragePluginModule.forRoot({ keys: '*' }),
  ],
  providers: [
    provideHttpClient(), 
    {provide: 'environment', useValue: environment},
    provideAnimationsAsync('noop'),
    ProjectService,
    ErrorService,
    TaskService,
    AuthService
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }
