import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book, BookInput } from '../models/book';

export interface BookQuery {
  name: string;
  category: string;
  page: number;
  pageSize: number;
  sort: string;
}

export interface BookPage {
  data: Book[];
  items: number;
  pages: number;
}

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/books';

  getBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(this.apiUrl);
  }

  searchBooks(query: BookQuery): Observable<BookPage> {
    let params = new HttpParams()
      .set('_page', query.page)
      .set('_per_page', query.pageSize)
      .set('_sort', query.sort);

    if (query.name.trim()) params = params.set('name:contains', query.name.trim());
    if (query.category.trim()) {
      params = params.set('category:contains', query.category.trim());
    }

    return this.http.get<BookPage>(this.apiUrl, { params });
  }

  createBook(book: BookInput): Observable<Book> {
    return this.http.post<Book>(this.apiUrl, book);
  }

  updateBook(id: string, book: BookInput): Observable<Book> {
    return this.http.put<Book>(this.apiUrl + '/' + id, book);
  }

  deleteBook(id: string): Observable<void> {
    return this.http.delete<void>(this.apiUrl + '/' + id);
  }
}
