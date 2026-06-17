import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UserRegistrationService } from '../user-registration.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signin',
  imports: [CommonModule, MatFormFieldModule, MatInputModule, MatButtonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './signin.html',
  styleUrl: './signin.css',
})
export class Signin {
  private readonly userRegistration = inject(UserRegistrationService);
  private readonly router = inject(Router);

  protected readonly registerForm = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(50)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(50)],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
  });

  protected readonly nombreFormControl = this.registerForm.controls.nombre;
  protected readonly emailFormControl = this.registerForm.controls.email;
  protected readonly passFormControl = this.registerForm.controls.password;
  protected readonly isSubmitting = signal(false);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected registerUser(): void {
    this.registerForm.markAllAsTouched();
    this.successMessage.set(null);
    this.errorMessage.set(null);

    if (this.registerForm.invalid || this.isSubmitting()) {
      return;
    }

    const formValue = this.registerForm.getRawValue();

    this.isSubmitting.set(true);
    this.userRegistration
      .registerUser({
        nombre: formValue.nombre.trim(),
        email: formValue.email.trim(),
        password: formValue.password,
      })
      .subscribe({
        next: (response) => {
          this.isSubmitting.set(false);
          this.successMessage.set(response.message ?? 'Usuario registrado correctamente');
          this.registerForm.reset();
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        },
        error: (error: unknown) => {
          this.isSubmitting.set(false);
          this.errorMessage.set(this.readErrorMessage(error));
        },
      });

      
  }

  private readErrorMessage(error: unknown): string {
    if (typeof error !== 'object' || error === null) {
      return 'No se pudo registrar el usuario';
    }

    const httpError = error as { error?: unknown; message?: string };
    const payload = httpError.error;

    if (typeof payload === 'object' && payload !== null && 'error' in payload) {
      const apiError = (payload as { error?: unknown }).error;

      if (typeof apiError === 'string' && apiError.trim().length > 0) {
        return apiError;
      }
    }

    if (typeof payload === 'string' && payload.trim().length > 0) {
      return payload;
    }

    if (typeof httpError.message === 'string' && httpError.message.trim().length > 0) {
      return httpError.message;
    }

    return 'No se pudo registrar el usuario';
  }
}

