import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DatabaseStatus } from './database-status';
import { DatabaseService } from './database.service';
import { Signin } from './signin/signin';
import { Login } from './login/login';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Signin, Login],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly databaseService = inject(DatabaseService);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly status = signal<DatabaseStatus | null>(null);
  protected readonly loading = signal(true);

  protected readonly nuevoTexto = signal('');
  protected readonly textos = signal<string[]>([]);
  protected readonly mensaje = signal('');

  protected agregarTexto(): void {
    const texto = this.nuevoTexto().trim();
    if (!texto) {
      this.mensaje.set('Escribe un texto antes de añadirlo.');
      return;
    }

    this.textos.update((lista) => [...lista, texto]);
    this.nuevoTexto.set('');
    this.mensaje.set(`Texto añadido: "${texto}"`);
  }

  protected reproducirTodo(): void {
    const lista = this.textos();
    if (lista.length === 0) {
      this.mensaje.set('No hay textos para reproducir.');
      return;
    }

    this.mensaje.set(`Reproduciendo todo (${lista.length} texto${lista.length === 1 ? '' : 's'})...`);
    console.log('ReproduciendoTodo:', lista);
  }

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.loading.set(false);
      return;
    }

    this.databaseService.checkConnection().subscribe({
      next: (status) => {
        this.status.set(status);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        const message =
          typeof error.error?.message === 'string'
            ? error.error.message
            : 'No se pudo llamar a la API PHP. Revisa que WAMP este iniciado y abre http://localhost/proyecto-angular/api/test-connection.php en el navegador.';

        this.status.set({
          ok: false,
          message
        });
        this.loading.set(false);
      }
    });
  }
}
