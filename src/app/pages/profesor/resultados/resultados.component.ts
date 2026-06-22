import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TestService } from '../../../services/test.service';
import { Test, RespuestaAlumno } from '../../../models/test.model';

@Component({
  selector: 'app-resultados',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './resultados.component.html',
})
export class ResultadosComponent implements OnInit {
  test: Test | null = null;
  respuestas: RespuestaAlumno[] = [];
  cargando = true;
  alumnoDetalle: RespuestaAlumno | null = null;

  constructor(private route: ActivatedRoute, private testService: TestService) {}

  ngOnInit(): void {
    const testId = this.route.snapshot.paramMap.get('testId')!;
    this.testService.getTestPorId(testId).subscribe(test => {
      this.test = test;
    });
    this.testService.getRespuestasPorTest(testId).subscribe(resp => {
      this.respuestas = resp.sort((a, b) => (b.puntajeVigesimal ?? 0) - (a.puntajeVigesimal ?? 0));
      this.cargando = false;
    });
  }

  aprobado(r: RespuestaAlumno): boolean {
    return (r.puntajeVigesimal ?? 0) >= 11;
  }

  get promedioVigesimal(): number {
    if (!this.respuestas.length) return 0;
    const suma = this.respuestas.reduce((a, r) => a + (r.puntajeVigesimal ?? 0), 0);
    return Math.round((suma / this.respuestas.length) * 100) / 100;
  }

  get mejorNota(): number {
    return this.respuestas[0]?.puntajeVigesimal ?? 0;
  }

  verDetalle(r: RespuestaAlumno): void {
    this.alumnoDetalle = r;
  }

  cerrarDetalle(): void {
    this.alumnoDetalle = null;
  }
}