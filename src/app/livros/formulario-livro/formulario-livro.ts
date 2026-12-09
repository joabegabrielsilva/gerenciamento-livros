import { Component, EventEmitter, Input, OnChanges, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Book, BookInput } from '../models/book';
import { BookService } from '../services/book.service';

@Component({
  selector: 'app-formulario-livro',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
  styleUrl: './formulario-livro.scss',
  templateUrl: './formulario-livro.html',
})
export class FormularioLivro implements OnChanges {
  @Input() book: Book | null = null;
  @Output() saved = new EventEmitter<Book>();

  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly bookService = inject(BookService);
  private readonly snackBar = inject(MatSnackBar);

  saving = false;

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', [Validators.required, Validators.maxLength(1000)]],
    price: [0, [Validators.required, Validators.min(0.01), Validators.max(1000000)]],
    category: ['', [Validators.required, Validators.maxLength(60)]],
  });

  ngOnChanges(): void {
    this.form.reset({
      name: this.book?.name ?? '',
      description: this.book?.description ?? '',
      price: this.book?.price ?? 0,
      category: this.book?.category ?? '',
    });
  }

  submit(): void {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    const payload: BookInput = this.form.getRawValue();
    const request = this.book
      ? this.bookService.updateBook(this.book.id, payload)
      : this.bookService.createBook(payload);

    request.subscribe({
      next: (book) => {
        this.saving = false;
        this.snackBar.open(
          this.book ? 'Livro atualizado com sucesso.' : 'Livro cadastrado com sucesso.',
          'Fechar',
          { duration: 3500 },
        );
        this.saved.emit(book);
        if (!this.book) {
          this.form.reset({ name: '', description: '', price: 0, category: '' });
        }
      },
      error: () => {
        this.saving = false;
        this.snackBar.open('Não foi possível salvar o livro. Tente novamente.', 'Fechar', {
          duration: 5000,
        });
      },
    });
  }
}
