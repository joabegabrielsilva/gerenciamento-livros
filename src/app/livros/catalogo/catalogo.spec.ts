import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Catalogo } from './catalogo';

describe('Catalogo', () => {
  it('envia os filtros para a API e volta à primeira página', () => {
    TestBed.configureTestingModule({
      imports: [Catalogo],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Catalogo);
    const http = TestBed.inject(HttpTestingController);
    const catalogo = fixture.componentInstance;

    http
      .expectOne((req) => req.params.get('_page') === '1')
      .flush({ data: [], items: 0, pages: 0 });

    catalogo.paginar({ pageIndex: 1, pageSize: 3, length: 5 });
    http
      .expectOne((req) => req.params.get('_page') === '2')
      .flush({ data: [], items: 5, pages: 2 });

    catalogo.buscar('gravity', 'aventura');
    const request = http.expectOne((req) => req.params.get('name:contains') === 'gravity');
    expect(request.request.params.get('category:contains')).toBe('aventura');
    expect(request.request.params.get('_page')).toBe('1');
    request.flush({
      data: [
        {
          id: '2',
          name: 'Gravity Falls: Diário 3',
          description: '',
          price: 89.9,
          category: 'Aventura',
        },
      ],
      items: 1,
      pages: 1,
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Gravity Falls: Diário 3');
    http.verify();
  });
});
