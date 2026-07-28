export interface BookPerson {
  readonly id: string;
  readonly name: string;
}

export interface BookCategory {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
}

export interface Book {
  readonly id: string;
  readonly isbn: string | null;
  readonly title: string;
  readonly summary: string | null;
  readonly coverImageUrl: string | null;
  readonly publishedAt: string | null;
  readonly pageCount: number | null;
  readonly languageCode: string;
  readonly format: string;
  readonly availableCopies: number;
  readonly totalCopies: number;
  readonly author: BookPerson;
  readonly publisher: BookPerson | null;
  readonly category: BookCategory | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}
