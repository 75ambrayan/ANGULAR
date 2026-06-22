import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Test } from '../.././../models/test.model';

@Component({
  selector: 'app-resultado-final',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './resultado-final.component.html',
})
export class ResultadoFinalComponent implements OnInit {
  nombre = '';
  puntaje = 0;
  puntajeVigesimal = 0;
  total = 0;
  enviadoPorTiempo = false;
  respuestas: number[] = [];
  test: Test | null = null;
  mostrarRevision = false;

  ngOnInit(): void {
    const data = sessionStorage.getItem('ultimoResultado');
    if (data) {
      const parsed = JSON.parse(data);
      this.nombre = parsed.nombre;
      this.puntaje = parsed.puntaje;
      this.puntajeVigesimal = parsed.puntajeVigesimal ?? 0;
      this.total = parsed.total;
      this.enviadoPorTiempo = parsed.enviadoPorTiempo ?? false;
      this.respuestas = parsed.respuestas ?? [];
      this.test = parsed.test ?? null;
      sessionStorage.removeItem('ultimoResultado');
    }
  }

  get aprobado(): boolean { return this.puntajeVigesimal >= 11; }
  get barraProgreso(): number { return Math.round((this.puntajeVigesimal / 20) * 100); }

  estadoPregunta(i: number): 'correcta' | 'incorrecta' | 'sin-responder' {
    const elegida = this.respuestas[i];
    if (elegida === -1 || elegida === undefined) return 'sin-responder';
    return elegida === this.test!.preguntas[i].respuestaCorrecta ? 'correcta' : 'incorrecta';
  }
}