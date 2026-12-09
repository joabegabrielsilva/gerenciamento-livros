import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Book } from '../models/book';
import { BookService } from '../services/book.service';

@Component({
  selector: 'app-confirmacao-exclusao',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatSnackBarModule],
  templateUrl: './confirmacao-exclusao.html',
})
export class ConfirmacaoExclusao {
  readonly book = inject<Book>(MAT_DIALOG_DATA);
  readonly deleting = signal(false);

  private readonly bookService = inject(BookService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialogRef = inject(MatDialogRef<ConfirmacaoExclusao, boolean>);

  confirm(): void {
    if (this.deleting()) return;

    this.deleting.set(true);
    this.bookService.deleteBook(this.book.id).subscribe({
      next: () => {
        this.snackBar.open('Livro excluído com sucesso.', 'Fechar', { duration: 3500 });
        this.dialogRef.close(true);
      },
      error: () => {
        this.deleting.set(false);
        this.snackBar.open('Não foi possível excluir o livro. Tente novamente.', 'Fechar', {
          duration: 5000,
        });
      },
    });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
