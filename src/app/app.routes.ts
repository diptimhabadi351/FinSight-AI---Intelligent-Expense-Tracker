  import { Routes } from '@angular/router';
  import { LoginComponent } from './auth/login/login';
  import { Register } from './auth/register/register';
  import { ForgotPassword } from './auth/forgot-password/forgot-password';
  import { ResetPassword } from './auth/reset-password/reset-password';
  import { Dashboard } from './dashboard/dashboard';

  export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: Register },
    { path: 'forgot-password', component: ForgotPassword },
    { path: 'reset-password', component: ResetPassword },
    { path: 'dashboard', component: Dashboard }
  ];