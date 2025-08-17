import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, PayslipData } from '../services/auth.service';

@Component({
  selector: 'app-payslip',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payslip.component.html',
  styleUrl: './payslip.component.css'
})
export class PayslipComponent implements OnInit {
  payslipData: PayslipData[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  showEmailForm: boolean = false;
  emailAddress: string = '';
  emailLoading: boolean = false;
  emailMessage: string = '';
  emailSuccess: boolean = false;
  previewLoading: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadPayslip();
  }

  loadPayslip() {
    this.isLoading = true;
    this.errorMessage = '';

    this.authService.getPayslip().subscribe({
      next: (payslip) => {
        this.isLoading = false;
        this.payslipData = payslip;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load payslip data';
        console.error('Payslip error:', error);
      }
    });
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  toggleEmailForm() {
    this.showEmailForm = !this.showEmailForm;
    this.emailMessage = '';
    this.emailSuccess = false;
    this.emailAddress = '';
  }

  sendEmail() {
    if (!this.emailAddress || !this.isValidEmail(this.emailAddress)) {
      this.emailMessage = 'Please enter a valid email address';
      this.emailSuccess = false;
      return;
    }

    this.emailLoading = true;
    this.emailMessage = '';

    this.authService.emailPayslip(this.emailAddress).subscribe({
      next: (result) => {
        this.emailLoading = false;
        if (result.success) {
          this.emailMessage = result.message;
          this.emailSuccess = true;
          this.emailAddress = '';
          setTimeout(() => {
            this.toggleEmailForm();
          }, 2000);
        } else {
          this.emailMessage = result.message;
          this.emailSuccess = false;
        }
      },
      error: (error) => {
        this.emailLoading = false;
        this.emailMessage = 'Failed to send email. Please try again.';
        this.emailSuccess = false;
        console.error('Email error:', error);
      }
    });
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  getGenderDisplay(gender: string): string {
    switch(gender) {
      case '1': return 'Male';
      case '2': return 'Female';
      default: return 'Not Specified';
    }
  }

  formatCurrency(amount: string, currency: string = 'EUR'): string {
    const num = parseFloat(amount);
    if (isNaN(num)) return amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(num);
  }

  formatHours(hours: string): string {
    const num = parseFloat(hours);
    return isNaN(num) ? hours : num.toFixed(1) + ' hours';
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  previewPayslip() {
    this.previewLoading = true;

    this.authService.previewPayslipPdf().subscribe({
      next: (pdfBlob) => {
        this.previewLoading = false;
        
        // Create a blob URL and open it in a new window
        const blobUrl = URL.createObjectURL(pdfBlob);
        const newWindow = window.open(blobUrl, '_blank');
        
        if (!newWindow) {
          // Fallback: Download the PDF if popup is blocked
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = `payslip_${this.authService.getPernr()}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(blobUrl);
        } else {
          // Clean up the blob URL when the window is closed
          newWindow.addEventListener('beforeunload', () => {
            URL.revokeObjectURL(blobUrl);
          });
        }
      },
      error: (error) => {
        this.previewLoading = false;
        console.error('Preview error:', error);
        // You could show an error message here
        alert('Failed to load PDF preview. Please try again.');
      }
    });
  }
}
