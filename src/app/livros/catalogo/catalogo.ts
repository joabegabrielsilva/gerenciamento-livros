import '@angular/common/locales/global/pt';
import { CurrencyPipe } from '@angular/common';
import { Component, TemplateRef, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { BehaviorSubject, catchError, filter, map, of, startWith, switchMap } from 'rxjs';
import { ConfirmacaoExclusao } from '../confirmacao-exclusao/confirmacao-exclusao';
import { FormularioLivro } from '../formulario-livro/formulario-livro';
import { Book } from '../models/book';
import { BookPage, BookQuery, BookService } from '../services/book.service';

const paginator = Object.assign(new MatPaginatorIntl(), {
  itemsPerPageLabel: 'Livros por página',
  nextPageLabel: 'Próxima página',
  previousPageLabel: 'Página anterior',
  getRangeLabel: (page: number, size: number, count: number) =>
    count ? `${page * size + 1}–${Math.min((page + 1) * size, count)} de ${count}` : '0 livros',
});

@Component({
  selector: 'app-catalogo',
  imports: [
    CurrencyPipe,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    FormularioLivro,
  ],
  providers: [{ provide: MatPaginatorIntl, useValue: paginator }],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.scss',
})
export class Catalogo {
  private readonly service = inject(BookService);
  private readonly dialog = inject(MatDialog);
  private readonly consultas = new BehaviorSubject<BookQuery>({
    name: '',
    category: '',
    page: 1,
    pageSize: 3,
    sort: 'name',
  });

  readonly colunas = [
    { id: 'category', label: 'Categoria' },
    { id: 'price', label: 'Preço' },
    { id: 'description', label: 'Descrição' },
  ];
  readonly opcionais = signal(['category', 'price']);
  readonly exibidas = computed(() => [
    'name',
    ...this.colunas
      .filter((coluna) => this.opcionais().includes(coluna.id))
      .map((coluna) => coluna.id),
    'acoes',
  ]);

  readonly resultado = toSignal(
    this.consultas.pipe(
      switchMap((query) =>
        this.service.searchBooks(query).pipe(
          map((page) => ({ status: 'pronto' as const, query, page })),
          catchError(() => of({ status: 'erro' as const, query, page: null })),
          startWith({ status: 'carregando' as const, query, page: null }),
        ),
      ),
    ),
    { requireSync: true },
  );

  buscar(name: string, category: string): void {
    this.consultas.next({ ...this.consultas.value, name, category, page: 1 });
  }

  ordenar({ active, direction }: Sort): void {
    const sort = direction === 'desc' ? '-' + active : active;
    this.consultas.next({ ...this.consultas.value, sort, page: 1 });
  }

  paginar({ pageIndex, pageSize }: PageEvent): void {
    this.consultas.next({ ...this.consultas.value, page: pageIndex + 1, pageSize });
  }

  recarregar(): void {
    this.consultas.next(this.consultas.value);
  }

  abrirFormulario(template: TemplateRef<unknown>, book: Book | null = null): void {
    const ref = this.dialog.open(template, { data: book, width: '560px' });
    ref
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => this.recarregar());
  }

  excluir(book: Book, page: BookPage): void {
    const ref = this.dialog.open(ConfirmacaoExclusao, { data: book });
    ref
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        const query = this.consultas.value;
        const voltar = page.data.length === 1 && this.resultado().page === page;
        this.consultas.next({ ...query, page: voltar ? Math.max(1, query.page - 1) : query.page });
      });
  }
}
