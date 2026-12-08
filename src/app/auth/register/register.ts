import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FinanceStore } from '../../core/finance-store';

@Component({
  selector: 'app-register',
  imports: [RouterLink, FormsModule],
  templateUrl: './register.html',
})

export class Register {
  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';
  accepted = false;
  loading = false;
  error = '';

  constructor(private router: Router, private financeStore: FinanceStore) {}

  onRegister(): void {
    this.error = '';

    if (!this.fullName.trim() || !this.email.trim() || !this.password) {
      this.error = 'Complete all required fields to create your account.';
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(this.email)) {
      this.error = 'Enter a valid email address.';
      return;
    }
    if (this.password.length < 8) {
      this.error = 'Password must contain at least 8 characters.';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }
    if (!this.accepted) {
      this.error = 'Accept the Terms of Use and Privacy Policy to continue.';
      return;
    }

    const result = this.financeStore.register({
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password
    });

    if (!result.success) {
      this.error = result.message;
      return;
    }

    this.loading = true;
    setTimeout(() => this.router.navigate(['/dashboard']), 650);
  }
}
