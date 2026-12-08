import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FinanceStore } from '../../core/finance-store';

@Component({
  selector: 'app-login',
  imports: [RouterLink, FormsModule],
  templateUrl: './login.html',
})
export class LoginComponent {
  email = '';
  password = '';
  remember = false;
  loading = false;
  error = '';

  constructor(private router: Router, private financeStore: FinanceStore) {}

  onLogin(): void {
    this.error = '';

    if (!this.email.trim() || !this.password) {
      this.error = 'Enter your email address and password to continue.';
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(this.email)) {
      this.error = 'Enter a valid email address.';
      return;
    }

    const result = this.financeStore.login(this.email, this.password);
    if (!result.success) {
      this.error = result.message;
      return;
    }

    this.loading = true;
    setTimeout(() => this.router.navigate(['/dashboard']), 650);
  }
}