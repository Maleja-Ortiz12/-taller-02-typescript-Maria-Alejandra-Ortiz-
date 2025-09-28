import type { User } from "../interfaces/types";
import { Department } from "../interfaces/types";
import { BaseEmployee } from "./Employee";

export class Intern extends BaseEmployee {
  private durationMonths: number;

  constructor(user: User, id: number, department: Department, durationMonths: number) {
    super(user, id, department);
    if (durationMonths <= 0) {
      throw new Error(`La duración de la pasantía debe ser positiva. Valor recibido: ${durationMonths}`);
    }
    this.durationMonths = durationMonths;
  }

  getDetails(): string {
    return `Intern: ${this.name}, ID: ${this.getId()}, Departamento: ${this.department}, Duración: ${this.durationMonths} meses`;
  }

  calculateSalary(): number {
    // Salario fijo
    return 1000;
  }

  getInternshipDuration(): number {
    return this.durationMonths;
  }
}
