import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService, LeaveRequestData } from '../services/auth.service';

@Component({
  selector: 'app-leave-request',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './leave-request.component.html',
  styleUrl: './leave-request.component.css'
})
export class LeaveRequestComponent implements OnInit {
  leaveRequests: LeaveRequestData[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  showNewRequestForm: boolean = false;

  // New leave request form
  newLeaveRequest = {
    startDate: '',
    endDate: '',
    reason: '',
    leaveType: 'sick'
  };

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadLeaveRequests();
  }

  loadLeaveRequests() {
    this.isLoading = true;
    this.errorMessage = '';

    this.authService.getLeaveRequests().subscribe({
      next: (requests) => {
        this.isLoading = false;
        this.leaveRequests = requests;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load leave requests';
        console.error('Leave requests error:', error);
      }
    });
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  toggleNewRequestForm() {
    this.showNewRequestForm = !this.showNewRequestForm;
  }

  onSubmit() {
    console.log('Leave request submitted:', this.newLeaveRequest);
    alert('Leave request submitted successfully!');
    this.showNewRequestForm = false;
    // Reset form
    this.newLeaveRequest = {
      startDate: '',
      endDate: '',
      reason: '',
      leaveType: 'sick'
    };
  }

  getLeaveTypeDisplay(awart: string): string {
    const leaveTypes: { [key: string]: string } = {
      '0300': 'Annual Leave',
      '0720': 'Sick Leave',
      '0100': 'Personal Leave',
      '0200': 'Emergency Leave',
      '0400': 'Maternity Leave',
      '0500': 'Paternity Leave'
    };
    return leaveTypes[awart] || `Leave Type ${awart}`;
  }

  formatHours(hours: string): string {
    const num = parseFloat(hours);
    return isNaN(num) ? hours : num.toFixed(1) + ' hours';
  }

  formatDays(days: string): string {
    const num = parseFloat(days);
    return isNaN(num) ? days : num.toFixed(0) + ' days';
  }
}
