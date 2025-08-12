import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ProjectListComponent } from './project-list/project-list.component';
import { NewProjectComponent } from './new-project/new-project.component';
import { ProjectDetailsComponent } from './project-details/project-details.component';
import { AuthGuard } from './guards/auth.guard';
import { ParameterCheckGuard } from './guards/parameter-check.guard';
import { ChangePasswordComponent } from './login/change-password/change-password.component';
import { UserInfoComponent } from './user-info/user-info.component';
export const routes: Routes = [
    { path: 'login', component: LoginComponent, },
    { path: '', redirectTo: 'login', pathMatch: 'full'},
    { path: 'projectlist', component: ProjectListComponent, canActivate: [AuthGuard] },
    { path: 'newproject', component: NewProjectComponent, canActivate: [AuthGuard] },
    { path: 'projectdetails/:id', component: ProjectDetailsComponent, canActivate: [AuthGuard, ParameterCheckGuard] },
    { path: 'changepassword', component: ChangePasswordComponent, canActivate: [AuthGuard] },
    { path: 'userinfo', component: UserInfoComponent, canActivate: [AuthGuard] },
];

