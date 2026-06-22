import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TestService } from '../../../services/test.service';
import { Test } from '../../../models/test.model';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './inicio.component.html',
})
export class InicioComponent implements OnInit {
  testActivo: Test | null = null;
  cargando = true;
  enviado = false;

  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
  });

  constructor(private fb: FormBuilder, private testService: TestService, private router: Router) {}

  ngOnInit(): void {
    this.testService.getTestActivo().subscribe(test => {
      this.testActivo = test;
      this.cargando = false;
    });
  }

  comenzar(): void {
    this.enviado = true;
    if (this.form.invalid || !this.testActivo) return;
    sessionStorage.setItem('nombreAlumno', this.form.value.nombre!.trim());
    this.router.navigate(['/alumno/resolver', this.testActivo.id]);
  }
}
