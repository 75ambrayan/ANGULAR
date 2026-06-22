import { Injectable } from '@angular/core';
import {
  Firestore, collection, collectionData, doc,
  setDoc, getDoc, query, where, updateDoc, deleteDoc, onSnapshot
} from '@angular/fire/firestore';
import { Observable, from, fromEventPattern } from 'rxjs';
import { map } from 'rxjs/operators';
import { Test, RespuestaAlumno } from '../models/test.model';

@Injectable({ providedIn: 'root' })
export class TestService {

  constructor(private firestore: Firestore) {}

  // ─── PROFESOR ───────────────────────────────────────

  guardarTest(test: Test): Promise<void> {
    const ref = doc(collection(this.firestore, 'tests'));
    return setDoc(ref, { ...test, id: ref.id });
  }

  getTests(): Observable<Test[]> {
    const ref = collection(this.firestore, 'tests');
    return collectionData(ref, { idField: 'id' }) as Observable<Test[]>;
  }

  getTestActivo(): Observable<Test | null> {
    const ref = collection(this.firestore, 'tests');
    const q = query(ref, where('activo', '==', true));
    return collectionData(q, { idField: 'id' }).pipe(
      map((tests: any[]) => tests.length > 0 ? tests[0] as Test : null)
    );
  }

  activarTest(testId: string): Promise<void> {
    const ref = doc(this.firestore, 'tests', testId);
    return updateDoc(ref, { activo: true });
  }

  desactivarTest(testId: string): Promise<void> {
    const ref = doc(this.firestore, 'tests', testId);
    return updateDoc(ref, { activo: false });
  }

  eliminarTest(testId: string): Promise<void> {
    const ref = doc(this.firestore, 'tests', testId);
    return deleteDoc(ref);
  }

  // ─── ALUMNO ─────────────────────────────────────────

  getTestPorId(testId: string): Observable<Test | null> {
    const ref = doc(this.firestore, 'tests', testId);
    return from(getDoc(ref)).pipe(
      map(snap => snap.exists() ? { id: snap.id, ...snap.data() } as Test : null)
    );
  }

  // Escucha en tiempo real — detecta si el profe pausa el test
  escucharTest(testId: string): Observable<Test | null> {
    const ref = doc(this.firestore, 'tests', testId);
    return fromEventPattern<Test | null>(
      handler => onSnapshot(ref, snap => handler(snap.exists() ? { id: snap.id, ...snap.data() } as Test : null)),
      (_, unsubscribe) => unsubscribe()
    );
  }

  enviarRespuestas(respuesta: RespuestaAlumno): Promise<void> {
    const ref = doc(collection(this.firestore, 'respuestas'));
    return setDoc(ref, { ...respuesta, id: ref.id });
  }

  // ─── RESULTADOS ─────────────────────────────────────

  getRespuestasPorTest(testId: string): Observable<RespuestaAlumno[]> {
    const ref = collection(this.firestore, 'respuestas');
    const q = query(ref, where('testId', '==', testId));
    return collectionData(q, { idField: 'id' }) as Observable<RespuestaAlumno[]>;
  }
}