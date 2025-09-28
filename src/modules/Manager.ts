import type { User } from "../interfaces/types";
import { Department } from "../interfaces/types";
import { BaseEmployee } from "./Employee";

export class Manager extends BaseEmployee {
  private teamSize: number;

  constructor(user: User, id: number, department: Department, teamSize: number) {
    super(user, id, department);
    if (teamSize < 0) {
      throw new Error(`El tamaño del equipo no puede ser negativo. Valor recibido: ${teamSize}`);
    }
    this.teamSize = teamSize;
  }

  getDetails(): string {
    return `Manager: ${this.name}, ID: ${this.getId()}, Departamento: ${this.department}, Tamaño del equipo: ${this.teamSize}`;
  }

  calculateSalary(): number {
    return 4000 + 300 * this.teamSize;
  }
}
