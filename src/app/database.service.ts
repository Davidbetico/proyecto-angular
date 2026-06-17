import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DatabaseStatus } from './database-status';

@Injectable({ providedIn: 'root' })
export class DatabaseService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost/proyecto-angular/api/test-connection.php';

  checkConnection(): Observable<DatabaseStatus> {
    return this.http.get<DatabaseStatus>(this.apiUrl);
  }
}
