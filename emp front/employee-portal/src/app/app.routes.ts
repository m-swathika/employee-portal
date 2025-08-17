import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { HomeComponent } from './home/home.component';
import { ProfileComponent } from './profile/profile.component';
import { LeaveRequestComponent } from './leave-request/leave-request.component';
import { PayslipComponent } from './payslip/payslip.component';
import { AuthService } from './services/auth.service';

// Auth Guard function
export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (authService.isAuthenticated()) {
    return true;
  } else {
    router.navigate(['/login']);
    return false;
  }
};

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'leave-request', component: LeaveRequestComponent, canActivate: [authGuard] },
  { path: 'payslip', component: PayslipComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '/login' }
];
