import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TestService } from '../../../services/test.service';
import { Test } from '../../../models/test.model';

@Component({
  selector: 'app-resolver',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resolver.component.html',
})
export class ResolverComponent implements OnInit, OnDestroy {
  test: Test | null = null;
  cargando = true;
  nombreAlumno = '';
  respuestas: (number | null)[] = [];
  preguntaActual = 0;
  enviando = false;
  error = '';

  tiempoRestanteSegundos = 0;
  private intervalo: any = null;
  tiempoAgotado = false;
  pausadoPorProfe = false;

  private testSub: Subscription | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private testService: TestService
  ) {}

  ngOnInit(): void {
    this.nombreAlumno = sessionStorage.getItem('nombreAlumno') || '';
    if (!this.nombreAlumno) {
      this.router.navigate(['/alumno']);
      return;
    }

    const testId = this.route.snapshot.paramMap.get('testId')!;

    // Carga inicial del test
    this.testService.getTestPorId(testId).subscribe(test => {
      this.test = test;
      this.respuestas = new Array(test?.preguntas.length ?? 0).fill(null);
      this.cargando = false;
      const minutos = test?.tiempoLimiteMinutos ?? 30;
      this.tiempoRestanteSegundos = minutos * 60;
      this.iniciarTemporizador();
    });

    // Escucha en tiempo real: si el profe pausa, enviar automáticamente
    this.testSub = this.testService.escucharTest(testId).subscribe(test => {
      if (!test) return;
      if (this.cargando) return; // ignorar el primer disparo antes de cargar
      if (!test.activo && !this.enviando && !this.pausadoPorProfe) {
        this.pausadoPorProfe = true;
        this.detenerTemporizador();
        this.enviarForzadoPorProfe();
      }
    });
  }

  ngOnDestroy(): void {
    this.detenerTemporizador();
    this.testSub?.unsubscribe();
  }

  // ─── Temporizador ────────────────────────────────────

  iniciarTemporizador(): void {
    this.intervalo = setInterval(() => {
      if (this.tiempoRestanteSegundos > 0) {
        this.tiempoRestanteSegundos--;
      } else {
        this.tiempoAgotado = true;
        this.detenerTemporizador();
        this.enviarForzado();
      }
    }, 1000);
  }

  detenerTemporizador(): void {
    if (this.intervalo) {
      clearInterval(this.intervalo);
      this.intervalo = null;
    }
  }

  get minutos(): number { return Math.floor(this.tiempoRestanteSegundos / 60); }
  get segundos(): number { return this.tiempoRestanteSegundos % 60; }
  get tiempoFormateado(): string {
    return `${String(this.minutos).padStart(2,'0')}:${String(this.segundos).padStart(2,'0')}`;
  }
  get tiempoEnPeligro(): boolean { return this.tiempoRestanteSegundos <= 60; }

  // ─── Respuestas ──────────────────────────────────────

  seleccionar(opcionIdx: number): void { this.respuestas[this.preguntaActual] = opcionIdx; }
  siguiente(): void { if (this.preguntaActual < (this.test?.preguntas.length ?? 1) - 1) this.preguntaActual++; }
  anterior(): void { if (this.preguntaActual > 0) this.preguntaActual--; }
  irA(i: number): void { this.preguntaActual = i; }
  get todasRespondidas(): boolean { return this.respuestas.every(r => r !== null); }
  get respondidas(): number { return this.respuestas.filter(r => r !== null).length; }

  // ─── Puntaje vigesimal ───────────────────────────────

  private calcularPuntajeVigesimal(respuestasNum: number[]): { correctas: number; vigesimal: number } {
    const preguntas = this.test!.preguntas;
    const puntajes = this.test!.puntajePorPregunta ?? preguntas.map(() => 20 / preguntas.length);
    let correctas = 0;
    let vigesimal = 0;
    respuestasNum.forEach((r, i) => {
      if (r !== -1 && r === preguntas[i].respuestaCorrecta) {
        correctas++;
        vigesimal += puntajes[i] ?? 0;
      }
    });
    return { correctas, vigesimal: Math.round(vigesimal * 100) / 100 };
  }

  // ─── Envíos ──────────────────────────────────────────

  async enviar(): Promise<void> {
    if (!this.todasRespondidas) {
      this.error = 'Debes responder todas las preguntas antes de enviar.';
      return;
    }
    if (!confirm('¿Seguro que deseas enviar el test? No podrás modificar tus respuestas.')) return;
    this.detenerTemporizador();
    await this.enviarInterno('manual');
  }

  async enviarForzado(): Promise<void> {
    if (this.enviando) return;
    await this.enviarInterno('tiempo');
  }

  async enviarForzadoPorProfe(): Promise<void> {
    if (this.enviando) return;
    await this.enviarInterno('profe');
  }

  private async enviarInterno(motivo: 'manual' | 'tiempo' | 'profe'): Promise<void> {
    this.enviando = true;
    const preguntas = this.test!.preguntas;
    const respuestasNum: number[] = this.respuestas.map(r => r ?? -1);
    const { correctas, vigesimal } = this.calcularPuntajeVigesimal(respuestasNum);

    await this.testService.enviarRespuestas({
      nombreAlumno: this.nombreAlumno,
      testId: this.test!.id!,
      respuestas: respuestasNum,
      puntaje: correctas,
      puntajeVigesimal: vigesimal,
      total: preguntas.length,
      fecha: new Date().toLocaleString('es-PE'),
      enviadoPorTiempo: motivo !== 'manual',
    });

    sessionStorage.setItem('ultimoResultado', JSON.stringify({
      puntaje: correctas,
      puntajeVigesimal: vigesimal,
      total: preguntas.length,
      nombre: this.nombreAlumno,
      enviadoPorTiempo: motivo !== 'manual',
      motivoEnvio: motivo,
      respuestas: respuestasNum,
      test: this.test,
    }));
    this.router.navigate(['/alumno/resultado']);
  }
}