import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of, from } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';

export interface LoginRequest {
  Pernr: string;
  Password: string;
}

export interface LoginResponse {
  d: {
    __metadata: any;
    Mandt: string;
    Pernr: string;
    Password: string;
  };
}

export interface ProfileData {
  __metadata: any;
  Pernr: string;
  Fname: string;
  Lname: string;
  Gender: string;
  Address: string;
  City: string;
  State: string;
  Country: string;
  Nationality: string;
  CompanyCode: string;
  CostCenter: string;
  JobPosition: string;
  Job: string;
}

export interface LeaveRequestData {
  __metadata: any;
  Pernr: string;
  Awart: string;    // Leave type code
  Abwtg: string;    // Absence days/hours
  Subty: string;    // Subtype
  Stdaz: string;    // Standard hours
  Abrtg: string;    // Absence hours
  Abrst: string;    // Absence standard
  Anzhl: string;    // Number of days
}

export interface PayslipData {
  __metadata: any;
  EmpId: string;
  CompanyCode: string;
  CostCenter: string;
  Stell: string;
  Name: string;
  Gender: string;
  Nationality: string;
  PscaleGroup: string;
  PsLevel: string;
  Amount: string;
  WageType: string;
  CurrencyKey: string;
  WorkingHours: string;
}

export interface EmailPayslipRequest {
  Pernr: string;
  Email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:3000';
  private isLoggedInSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isLoggedIn$ = this.isLoggedInSubject.asObservable();

  constructor(private http: HttpClient) { }

  login(pernr: string, password: string): Observable<any> {
    const loginData: LoginRequest = {
      Pernr: pernr,
      Password: password
    };

    return this.http.post<LoginResponse>(`${this.API_URL}/emplogin`, loginData)
      .pipe(
        map(response => {
          if (response.d && response.d.Password === 'Login Successful') {
            // Store login info
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('pernr', response.d.Pernr);
            localStorage.setItem('employeeData', JSON.stringify(response.d));
            this.isLoggedInSubject.next(true);
            return { success: true, data: response.d };
          } else {
            return { success: false, message: 'Invalid credentials' };
          }
        }),
        catchError(error => {
          let errorMessage = 'Login failed';
          
          if (error.status === 0) {
            errorMessage = 'Cannot connect to server. Please check if the server is running.';
          } else if (error.status === 500) {
            if (error.error?.error === 'Failed to fetch data from SAP') {
              errorMessage = 'Employee ID not found. Please check your Employee ID.';
            } else {
              errorMessage = 'Server error. Please try again later.';
            }
          } else if (error.status === 400) {
            errorMessage = 'Invalid request. Please check your credentials.';
          } else {
            errorMessage = `Error: ${error.message || 'Unknown error occurred'}`;
          }
          
          return of({ success: false, message: errorMessage });
        })
      );
  }

  logout(): void {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('pernr');
    localStorage.removeItem('employeeData');
    this.isLoggedInSubject.next(false);
  }

  isAuthenticated(): boolean {
    return this.hasToken();
  }

  getCurrentUser(): any {
    const userData = localStorage.getItem('employeeData');
    return userData ? JSON.parse(userData) : null;
  }

  getPernr(): string | null {
    return localStorage.getItem('pernr');
  }

  getProfile(): Observable<ProfileData | null> {
    const currentUser = this.getCurrentUser();
    if (!currentUser?.Pernr) {
      return new Observable(observer => {
        observer.error('User not logged in');
      });
    }

    const profileData = {
      Pernr: currentUser.Pernr,
      Password: "123" // Using the same password as login for now
    };

    return this.http.post<ProfileData[]>(`${this.API_URL}/empprofile`, profileData)
      .pipe(
        map(response => {
          if (response && response.length > 0) {
            return response[0]; // Return first profile data
          }
          return null;
        })
      );
  }

  getLeaveRequests(): Observable<LeaveRequestData[]> {
    const currentUser = this.getCurrentUser();
    if (!currentUser?.Pernr) {
      return new Observable(observer => {
        observer.error('User not logged in');
      });
    }

    const leaveData = {
      Pernr: currentUser.Pernr,
      Password: "123" // Using the same password as login for now
    };

    return this.http.post<LeaveRequestData[]>(`${this.API_URL}/empleave`, leaveData)
      .pipe(
        map(response => {
          return response || [];
        }),
        catchError(error => {
          console.error('Leave request error:', error);
          return of([]);
        })
      );
  }

  getPayslip(): Observable<PayslipData[]> {
    const currentUser = this.getCurrentUser();
    if (!currentUser?.Pernr) {
      return new Observable(observer => {
        observer.error('User not logged in');
      });
    }

    const payslipData = {
      Pernr: currentUser.Pernr,
      Password: "123" // Using the same password as login for now
    };

    return this.http.post<PayslipData[]>(`${this.API_URL}/emppayslip`, payslipData)
      .pipe(
        map(response => {
          return response || [];
        }),
        catchError(error => {
          console.error('Payslip error:', error);
          return of([]);
        })
      );
  }

  emailPayslip(email: string): Observable<any> {
    const currentUser = this.getCurrentUser();
    if (!currentUser?.Pernr) {
      return new Observable(observer => {
        observer.error('User not logged in');
      });
    }

    // First get the PDF, then send it via email
    return this.http.post(`${this.API_URL}/emppayslip-pdf`, { Pernr: currentUser.Pernr }, { responseType: 'arraybuffer' })
      .pipe(
        switchMap(pdfData => {
          // Convert PDF ArrayBuffer to base64 using FileReader
          const convertToBase64 = new Promise<string>((resolve, reject) => {
            const blob = new Blob([pdfData], { type: 'application/pdf' });
            const reader = new FileReader();
            
            reader.onload = () => {
              const base64String = (reader.result as string).split(',')[1]; // Remove data:application/pdf;base64, prefix
              resolve(base64String);
            };
            
            reader.onerror = () => {
              reject(new Error('Failed to convert PDF to base64'));
            };
            
            reader.readAsDataURL(blob);
          });

          return from(convertToBase64).pipe(
            switchMap(base64PDF => {
              // Send email with PDF attachment
              const emailData = {
                to: email,
                subject: `Payslip for Employee ${currentUser.Pernr}`,
                body: `
                  <h2>Your Payslip</h2>
                  <p>Dear Employee,</p>
                  <p>Please find your payslip attached to this email.</p>
                  <p>If you have any questions, please contact HR.</p>
                  <br>
                  <p>Best regards,<br>HR Department</p>
                `,
                pdfAttachment: base64PDF
              };

              return this.http.post(`${this.API_URL}/send-email`, emailData);
            })
          );
        }),
        map(response => {
          return { success: true, message: 'Payslip emailed successfully', data: response };
        }),
        catchError(error => {
          console.error('Email payslip error:', error);
          let errorMessage = 'Failed to send payslip email';
          
          if (error.status === 0) {
            errorMessage = 'Cannot connect to email service. Please check if the service is running.';
          } else if (error.status === 500) {
            errorMessage = 'Server error while sending email. Please try again later.';
          } else if (error.status === 400) {
            errorMessage = 'Invalid email address or request. Please check the email address.';
          }
          
          return of({ success: false, message: errorMessage });
        })
      );
  }

  previewPayslipPdf(): Observable<Blob> {
    const currentUser = this.getCurrentUser();
    if (!currentUser?.Pernr) {
      return new Observable(observer => {
        observer.error('User not logged in');
      });
    }

    return this.http.post(`${this.API_URL}/emppayslip-pdf`, { Pernr: currentUser.Pernr }, { responseType: 'blob' })
      .pipe(
        catchError(error => {
          console.error('Preview payslip error:', error);
          throw error;
        })
      );
  }

  private hasToken(): boolean {
    return localStorage.getItem('isLoggedIn') === 'true';
  }
}
