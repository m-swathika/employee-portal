import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, ProfileData } from '../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  profileData: ProfileData | null = null;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    this.isLoading = true;
    this.errorMessage = '';

    this.authService.getProfile().subscribe({
      next: (profile) => {
        this.isLoading = false;
        this.profileData = profile;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load profile data';
        console.error('Profile error:', error);
      }
    });
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  getGenderDisplay(gender: string): string {
    switch(gender) {
      case '1': return 'Male';
      case '2': return 'Female';
      default: return 'Not Specified';
    }
  }
}
