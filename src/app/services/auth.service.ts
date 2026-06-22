import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Credenciales hardcodeadas para el profesor (sin backend)
  private readonly PROFESOR_USER = 'superadmin';
  private readonly PROFESOR_PASS = 'angular4321';

  login(usuario: string, password: string): boolean {
    if (usuario === this.PROFESOR_USER && password === this.PROFESOR_PASS) {
      localStorage.setItem('rol', 'profesor');
      return true;
    }
    return false;
  }

  logout(): void {
    localStorage.removeItem('rol');
  }

  esProfesor(): boolean {
    return localStorage.getItem('rol') === 'profesor';
  }
}
