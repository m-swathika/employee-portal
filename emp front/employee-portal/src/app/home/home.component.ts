import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  userName: string = '';
  pernr: string = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const currentUser = this.authService.getCurrentUser();
    this.pernr = currentUser?.Pernr || 'Unknown';
    this.userName = `Employee ${this.pernr}`;
  }

  navigateToProfile() {
    this.router.navigate(['/profile']);
  }

  navigateToLeaveRequest() {
    this.router.navigate(['/leave-request']);
  }

  navigateToPayslip() {
    this.router.navigate(['/payslip']);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
