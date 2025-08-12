import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Title } from "@angular/platform-browser";
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { LoginModel } from '../models/login.model';
import { Store } from '@ngxs/store';
import { AppState } from '../shared/app.state';

@Component({
  selector: 'app-page-header',
  standalone: false,
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.scss'
})
export class PageHeaderComponent {
  private baseTitle = "Lonestar Electrical Supply";
  showUserInfo: boolean = false;
  user: LoginModel | null = null;
  //user$: Observable<LoginModel>;
  @Input() pageTitle!: string;
  @Output() newProject = new EventEmitter();
  @Output() projectList = new EventEmitter();

  constructor(private readonly title: Title, private router: Router, private store: Store,) {
    //this.user$ = this.store.select(AppState.getUser);
    this.user = this.store.selectSnapshot(AppState.getUser);
  }

  ngOnInit() {
    let newTitle = this.pageTitle;
    if (newTitle) {
      newTitle += ` - ${this.baseTitle}`;
    } else {
      newTitle = this.baseTitle;
    }
    this.title.setTitle(newTitle);
  }

  onNewProject(e: Event) {
    this.newProject.emit(e);
  }

  onProjectList(e: Event) {
    this.projectList.emit(e);
  }

  gotoUserInfo() {
    console.log('Navigating to user info...');
    // Logic to navigate to user info page can be added here
    this.router.navigate(['/userinfo']);
  } 

}
