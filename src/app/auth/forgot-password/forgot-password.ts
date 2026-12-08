import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-forgot-password',
  imports: [RouterLink, FormsModule],
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  email = '';
  error = '';
  success = false;
  loading = false;

  sendResetLink(): void {
    this.error = '';
    this.success = false;

    if (!/^\S+@\S+\.\S+$/.test(this.email)) {
      this.error = 'Enter a valid email address.';
      return;
    }

    this.loading = true;
    setTimeout(() => {
      this.loading = false;
      this.success = true;
    }, 550);
  }
}
