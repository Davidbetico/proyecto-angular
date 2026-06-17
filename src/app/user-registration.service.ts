import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface RegisterUserRequest {
  nombre: string;
  email: string;
  password: string;
}

export interface RegisterUserResponse {
  ok: boolean;
  userId?: number;
  message?: string;
  error?: string;
}

@Injectable({
  providedIn: 'root',
})
export class UserRegistrationService {
  readonly endpoint = '/api/register-user.php';

  private readonly http = inject(HttpClient);

  registerUser(payload: RegisterUserRequest): Observable<RegisterUserResponse> {
    return this.http.post<RegisterUserResponse>(this.endpoint, payload);
  }
}

