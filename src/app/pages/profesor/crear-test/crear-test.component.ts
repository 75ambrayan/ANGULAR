import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormArray, Validators, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TestService } from '../../../services/test.service';
import { AuthService } from '../../../services/auth.service';
import { Test } from '../../../models/test.model';

@Component({
  selector: 'app-crear-test',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './crear-test.component.html',
})
export class CrearTestComponent implements OnInit {
  enviado = false;
  guardando = false;
  tests: Test[] = [];
  cargandoTests = true;

  form = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(5)]],
    tiempoLimiteMinutos: [30, [Validators.required, Validators.min(1), Validators.max(180)]],
    preguntas: this.fb.array([]),
  });

  constructor(
    private fb: FormBuilder,
    private testService: TestService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.agregarPregunta();
    this.testService.getTests().subscribe(tests => {
      this.tests = tests;
      this.cargandoTests = false;
    });
  }

  get preguntas(): FormArray {
    return this.form.get('preguntas') as FormArray;
  }

  nuevaPregunta(): FormGroup {
    return this.fb.group({
      texto: ['', Validators.required],
      opciones: this.fb.array([
        this.fb.control('', Validators.required),
        this.fb.control('', Validators.required),
        this.fb.control('', Validators.required),
        this.fb.control('', Validators.required),
      ]),
      respuestaCorrecta: [0, Validators.required],
      puntaje: [2, [Validators.required, Validators.min(0), Validators.max(20)]],
    });
  }

  agregarPregunta(): void {
    if (this.preguntas.length < 10) {
      this.preguntas.push(this.nuevaPregunta());
    }
  }

  eliminarPregunta(i: number): void {
    this.preguntas.removeAt(i);
  }

  getOpciones(i: number): FormArray {
    return this.preguntas.at(i).get('opciones') as FormArray;
  }

  get sumatoriaPuntajes(): number {
    return (this.form.get('preguntas') as FormArray).controls
      .reduce((acc, ctrl) => acc + (Number(ctrl.get('puntaje')?.value) || 0), 0);
  }

  async guardar(): Promise<void> {
    this.enviado = true;
    if (this.form.invalid) return;
    this.guardando = true;

    const raw = this.form.value;
    const test: Test = {
      titulo: raw.titulo!,
      activo: false,
      creadoEn: new Date().toLocaleString('es-PE'),
      tiempoLimiteMinutos: Number(raw.tiempoLimiteMinutos),
      preguntas: (raw.preguntas as any[]).map(p => ({
        texto: p.texto,
        opciones: p.opciones,
        respuestaCorrecta: Number(p.respuestaCorrecta),
      })),
      puntajePorPregunta: (raw.preguntas as any[]).map(p => Number(p.puntaje)),
    };

    await this.testService.guardarTest(test);
    this.guardando = false;
    alert('✅ Test guardado correctamente en Firebase.');
    this.form.reset();
    this.preguntas.clear();
    this.agregarPregunta();
    this.enviado = false;
  }

  async activar(test: Test): Promise<void> {
    await this.testService.activarTest(test.id!);
    alert(`✅ Test "${test.titulo}" activado. Los alumnos ya pueden resolverlo.`);
  }

  async desactivar(test: Test): Promise<void> {
    await this.testService.desactivarTest(test.id!);
  }

  async eliminar(test: Test): Promise<void> {
    if (!confirm(`¿Eliminar el test "${test.titulo}"?`)) return;
    await this.testService.eliminarTest(test.id!);
  }

  verResultados(test: Test): void {
    this.router.navigate(['/profesor/resultados', test.id]);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}