import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  enviado = false;
  errorLogin = false;

  form = this.fb.group({
    usuario: ['', Validators.required],
    password: ['', Validators.required],
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  ingresar(): void {
    this.enviado = true;
    this.errorLogin = false;
    if (this.form.invalid) return;
    const ok = this.auth.login(this.form.value.usuario!, this.form.value.password!);
    if (ok) {
      this.router.navigate(['/profesor/tests']);
    } else {
      this.errorLogin = true;
    }
  }
}