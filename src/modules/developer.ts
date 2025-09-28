import type { User } from "../interfaces/types";
import { Department } from "../interfaces/types";
import { BaseEmployee } from "./Employee";

export class Developer extends BaseEmployee {
  private programmingLanguages: string[];

  constructor(user: User, id: number, languages: string[]) {
    super(user, id, Department.IT);
    this.programmingLanguages = languages;
  }

  getDetails(): string {
    return `Desarrollador: ${this.name}, ID: ${this.getId()}  , Edad: ${this.age}, Genero: ${this.gender}, Departamento: ${this.department} , Lenguajes: ${this.programmingLanguages.join(", ")}`;
  }

  calculateSalary(): number {
    const salary = 3000 + 200 * this.programmingLanguages.length;
    if (salary < 0) {
      throw new Error(`El salario no puede ser negativo. Valor calculado: ${salary}`);
    }
    return salary;
  }
}
