import type { User } from "../interfaces/types";
import { Department } from "../interfaces/types";

export abstract class BaseEmployee {
  protected id: number;
  protected name: string;
  protected age: number;
  protected email: string;
  protected gender: string;
  protected department: Department;

  constructor(user: User, id: number, department: Department) {
    // Validaciones básicas
    if (!BaseEmployee.isValidEmail(user.email)) {
      throw new Error(`Email inválido: ${user.email}`);
    }
    if (user.age <= 0) {
      throw new Error(`La edad debe ser positiva. Valor recibido: ${user.age}`);
    }

    this.id = id;
    this.name = user.name;
    this.age = user.age;
    this.email = user.email;
    this.gender = user.gender;
    this.department = department;
  }

  public getId(): number {
    return this.id;
  }

  abstract getDetails(): string;
  abstract calculateSalary(): number;

  private static isValidEmail(email: string): boolean {
    // Regex simple y suficiente para validación básica
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }
}
