export interface Book {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
}

export type BookInput = Omit<Book, 'id'>;
