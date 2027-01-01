import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { AppShellComponent } from './layout/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: '',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/landing/landing.component').then((m) => m.LandingComponent),
      },
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
      },
      {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/register.component').then((m) => m.RegisterComponent),
      },
      {
        path: 'dashboard',
        canActivate: [authGuard],
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'in-progress',
        canActivate: [authGuard],
        loadComponent: () => import('./features/projects/in-progress.component').then((m) => m.InProgressComponent),
      },
      {
        path: 'in-progress/:id',
        canActivate: [authGuard],
        data: { workspace: true },
        loadComponent: () => import('./features/projects/project-detail.component').then((m) => m.ProjectDetailComponent),
      },
      {
        path: 'projects',
        canActivate: [authGuard],
        loadComponent: () => import('./features/projects/projects-list.component').then((m) => m.ProjectsListComponent),
      },
      {
        path: 'projects/new',
        canActivate: [authGuard, roleGuard('COMPANY', 'ADMIN')],
        loadComponent: () => import('./features/projects/project-form.component').then((m) => m.ProjectFormComponent),
      },
      {
        path: 'projects/:id/edit',
        canActivate: [authGuard, roleGuard('COMPANY', 'ADMIN')],
        loadComponent: () => import('./features/projects/project-form.component').then((m) => m.ProjectFormComponent),
      },
      {
        path: 'projects/:id',
        canActivate: [authGuard],
        loadComponent: () => import('./features/projects/project-detail.component').then((m) => m.ProjectDetailComponent),
      },
      {
        path: 'talent',
        canActivate: [authGuard],
        loadComponent: () => import('./features/talent/talent-directory.component').then((m) => m.TalentDirectoryComponent),
      },
      {
        path: 'talent/:id',
        canActivate: [authGuard],
        loadComponent: () => import('./features/talent/freelancer-profile.component').then((m) => m.FreelancerProfileComponent),
      },
      {
        path: 'company/:id',
        canActivate: [authGuard],
        loadComponent: () => import('./features/company/company-profile.component').then((m) => m.CompanyProfileComponent),
      },
      {
        path: 'my-bids',
        canActivate: [authGuard, roleGuard('FREELANCER')],
        loadComponent: () => import('./features/bids/my-bids.component').then((m) => m.MyBidsComponent),
      },
      {
        path: 'payments',
        canActivate: [authGuard],
        loadComponent: () => import('./features/payments/payments-ledger.component').then((m) => m.PaymentsLedgerComponent),
      },
      {
        path: 'messages',
        canActivate: [authGuard],
        loadComponent: () => import('./features/messages/messages-inbox.component').then((m) => m.MessagesInboxComponent),
      },
      {
        path: 'notifications',
        canActivate: [authGuard],
        loadComponent: () => import('./features/notifications/notifications-center.component').then((m) => m.NotificationsCenterComponent),
      },
      {
        path: 'profile',
        canActivate: [authGuard],
        loadComponent: () => import('./features/profile/my-profile.component').then((m) => m.MyProfileComponent),
      },
      {
        path: 'admin',
        canActivate: [authGuard, roleGuard('ADMIN')],
        loadComponent: () => import('./features/admin/admin-console.component').then((m) => m.AdminConsoleComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
