/** Estudante já validado e normalizado. A matrícula (string) é a identidade oficial. */
export interface Student {
  readonly enrollment: string;
  readonly name: string;
  readonly course: string;
}

/** Dados brutos vindos da interface, ainda não validados. */
export interface StudentInput {
  readonly enrollment: string;
  readonly name: string;
  readonly course: string;
}
