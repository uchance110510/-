import { BookFormat, GraphRelationType, PrismaClient, TreeNodeType } from '@prisma/client';

const prisma = new PrismaClient();

type CategorySeed = {
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  parentSlug?: string;
};

type BookSeed = {
  isbn: string;
  title: string;
  summary: string;
  publishedAt: string;
  pageCount: number;
  languageCode: string;
  availableCopies: number;
  totalCopies: number;
  author: { name: string; biography: string; websiteUrl?: string };
  publisher: { name: string; websiteUrl?: string };
  categorySlug: string;
};

const categories: CategorySeed[] = [
  {
    name: '컴퓨터 과학',
    slug: 'computer-science',
    description: '계산, 소프트웨어, 데이터와 지능형 시스템을 다루는 분야',
    sortOrder: 10,
  },
  {
    name: '자료구조',
    slug: 'data-structures',
    description: '효율적인 데이터 표현과 탐색을 위한 핵심 구조',
    sortOrder: 11,
    parentSlug: 'computer-science',
  },
  {
    name: '알고리즘',
    slug: 'algorithms',
    description: '문제를 해결하는 절차의 설계와 분석',
    sortOrder: 12,
    parentSlug: 'computer-science',
  },
  {
    name: '인공지능',
    slug: 'artificial-intelligence',
    description: '학습, 추론, 인식 시스템을 위한 이론과 실습',
    sortOrder: 13,
    parentSlug: 'computer-science',
  },
  {
    name: '데이터베이스',
    slug: 'databases',
    description: '데이터 모델링, 질의, 트랜잭션과 분산 저장소',
    sortOrder: 14,
    parentSlug: 'computer-science',
  },
  {
    name: '수학',
    slug: 'mathematics',
    description: '컴퓨팅의 언어와 증명을 뒷받침하는 수학 분야',
    sortOrder: 20,
  },
  {
    name: '이산수학',
    slug: 'discrete-mathematics',
    description: '논리, 조합론, 그래프와 관계를 다루는 수학',
    sortOrder: 21,
    parentSlug: 'mathematics',
  },
];

const books: BookSeed[] = [
  {
    isbn: '9780262046305',
    title: 'Introduction to Algorithms',
    summary: '알고리즘 설계와 분석의 표준 참고서로, 정렬부터 그래프 알고리즘까지 폭넓게 다룬다.',
    publishedAt: '2022-04-05',
    pageCount: 1312,
    languageCode: 'en',
    availableCopies: 3,
    totalCopies: 4,
    author: {
      name: 'Thomas H. Cormen',
      biography: '다트머스 대학교 컴퓨터 과학 명예 교수이며 알고리즘 교육의 대표 저자다.',
    },
    publisher: { name: 'MIT Press', websiteUrl: 'https://mitpress.mit.edu/' },
    categorySlug: 'algorithms',
  },
  {
    isbn: '9781617292231',
    title: 'Grokking Algorithms',
    summary: '그림과 예제로 복잡도, 탐색, 정렬, 그래프 알고리즘의 직관을 익히는 입문서다.',
    publishedAt: '2016-05-01',
    pageCount: 256,
    languageCode: 'en',
    availableCopies: 2,
    totalCopies: 3,
    author: {
      name: 'Aditya Bhargava',
      biography: '소프트웨어 엔지니어이자 시각적인 컴퓨터 과학 교육서를 쓰는 저자다.',
      websiteUrl: 'https://adityab.github.io/',
    },
    publisher: { name: 'Manning Publications', websiteUrl: 'https://www.manning.com/' },
    categorySlug: 'algorithms',
  },
  {
    isbn: '9783030542559',
    title: 'The Algorithm Design Manual',
    summary: '실전 문제 해결 관점에서 알고리즘 설계 기법과 알고리즘 카탈로그를 제공한다.',
    publishedAt: '2020-11-06',
    pageCount: 810,
    languageCode: 'en',
    availableCopies: 1,
    totalCopies: 2,
    author: {
      name: 'Steven S. Skiena',
      biography: '스토니브룩 대학교 컴퓨터 과학 교수이며 알고리즘과 계산 생물학을 연구한다.',
      websiteUrl: 'https://www3.cs.stonybrook.edu/~skiena/',
    },
    publisher: { name: 'Springer', websiteUrl: 'https://link.springer.com/' },
    categorySlug: 'algorithms',
  },
  {
    isbn: '9780134093413',
    title: 'Algorithms',
    summary: '자료구조와 알고리즘을 구현과 성능 분석을 통해 체계적으로 소개하는 교재다.',
    publishedAt: '2011-03-19',
    pageCount: 976,
    languageCode: 'en',
    availableCopies: 2,
    totalCopies: 3,
    author: {
      name: 'Robert Sedgewick',
      biography: '프린스턴 대학교 컴퓨터 과학 교수로 알고리즘 교육과 분석에 기여했다.',
      websiteUrl: 'https://sedgewick.io/',
    },
    publisher: { name: 'Addison-Wesley', websiteUrl: 'https://www.informit.com/imprint/aw/' },
    categorySlug: 'data-structures',
  },
  {
    isbn: '9780262035613',
    title: 'Deep Learning',
    summary: '신경망과 딥러닝의 수학적 기반, 모델 구조, 최적화 방법을 종합적으로 설명한다.',
    publishedAt: '2016-11-18',
    pageCount: 800,
    languageCode: 'en',
    availableCopies: 2,
    totalCopies: 2,
    author: {
      name: 'Ian Goodfellow',
      biography: '기계학습 연구자이며 딥러닝 연구와 교육에 기여한 저자다.',
      websiteUrl: 'https://www.deeplearningbook.org/',
    },
    publisher: { name: 'MIT Press', websiteUrl: 'https://mitpress.mit.edu/' },
    categorySlug: 'artificial-intelligence',
  },
  {
    isbn: '9781098125974',
    title: 'Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow',
    summary: '파이썬 실습으로 지도학습, 비지도학습, 딥러닝 모델을 구축하는 방법을 안내한다.',
    publishedAt: '2022-09-20',
    pageCount: 851,
    languageCode: 'en',
    availableCopies: 4,
    totalCopies: 5,
    author: {
      name: 'Aurelien Geron',
      biography: '기계학습 컨설턴트이자 실무 중심의 머신러닝 저자다.',
      websiteUrl: 'https://www.oreilly.com/library/view/hands-on-machine-learning/9781098125967/',
    },
    publisher: { name: "O'Reilly Media", websiteUrl: 'https://www.oreilly.com/' },
    categorySlug: 'artificial-intelligence',
  },
  {
    isbn: '9791162243664',
    title: '혼자 공부하는 머신러닝+딥러닝',
    summary: '파이썬과 사이킷런, 텐서플로를 활용해 머신러닝과 딥러닝의 기초를 한국어로 익히는 입문서다.',
    publishedAt: '2023-01-02',
    pageCount: 620,
    languageCode: 'ko',
    availableCopies: 5,
    totalCopies: 6,
    author: { name: '박해선', biography: '머신러닝 교육 콘텐츠를 집필하고 번역하는 기술 저자다.' },
    publisher: { name: '한빛미디어', websiteUrl: 'https://www.hanbit.co.kr/' },
    categorySlug: 'artificial-intelligence',
  },
  {
    isbn: '9780387310732',
    title: 'Pattern Recognition and Machine Learning',
    summary: '확률적 모델과 베이지안 관점에서 패턴 인식 및 머신러닝의 핵심 이론을 다룬다.',
    publishedAt: '2006-08-17',
    pageCount: 738,
    languageCode: 'en',
    availableCopies: 1,
    totalCopies: 2,
    author: {
      name: 'Christopher M. Bishop',
      biography: '마이크로소프트 리서치 케임브리지 소속 연구자이며 확률적 머신러닝 분야의 권위자다.',
    },
    publisher: { name: 'Springer', websiteUrl: 'https://link.springer.com/' },
    categorySlug: 'artificial-intelligence',
  },
  {
    isbn: '9780201558029',
    title: 'Concrete Mathematics',
    summary: '증명, 점화식, 조합론, 생성함수를 통해 컴퓨터 과학에 필요한 이산수학을 깊이 있게 다룬다.',
    publishedAt: '1994-11-18',
    pageCount: 672,
    languageCode: 'en',
    availableCopies: 2,
    totalCopies: 3,
    author: { name: 'Ronald L. Graham', biography: '조합론과 이산수학 분야에 큰 업적을 남긴 수학자다.' },
    publisher: { name: 'Addison-Wesley', websiteUrl: 'https://www.informit.com/imprint/aw/' },
    categorySlug: 'discrete-mathematics',
  },
  {
    isbn: '9781260091991',
    title: 'Discrete Mathematics and Its Applications',
    summary: '논리, 증명, 그래프, 트리, 조합론을 응용 사례와 함께 소개하는 이산수학 교재다.',
    publishedAt: '2018-06-14',
    pageCount: 1071,
    languageCode: 'en',
    availableCopies: 3,
    totalCopies: 4,
    author: { name: 'Kenneth H. Rosen', biography: '이산수학과 컴퓨터 과학 교육서를 집필한 수학자다.' },
    publisher: { name: 'McGraw Hill', websiteUrl: 'https://www.mheducation.com/' },
    categorySlug: 'discrete-mathematics',
  },
  {
    isbn: '9781260597599',
    title: 'Database System Concepts',
    summary: '관계형 데이터베이스, SQL, 트랜잭션, 복구와 분산 데이터베이스의 핵심 개념을 설명한다.',
    publishedAt: '2019-01-11',
    pageCount: 1376,
    languageCode: 'en',
    availableCopies: 2,
    totalCopies: 3,
    author: {
      name: 'Abraham Silberschatz',
      biography: '예일 대학교 컴퓨터 과학 교수로 데이터베이스와 운영체제 교재를 집필했다.',
    },
    publisher: { name: 'McGraw Hill', websiteUrl: 'https://www.mheducation.com/' },
    categorySlug: 'databases',
  },
  {
    isbn: '9781449373320',
    title: 'Designing Data-Intensive Applications',
    summary: '신뢰성, 확장성, 유지보수성을 중심으로 현대 데이터 시스템의 설계를 해설한다.',
    publishedAt: '2017-03-16',
    pageCount: 616,
    languageCode: 'en',
    availableCopies: 3,
    totalCopies: 3,
    author: {
      name: 'Martin Kleppmann',
      biography: '분산 시스템과 데이터 인프라를 연구하고 저술하는 소프트웨어 엔지니어다.',
      websiteUrl: 'https://martin.kleppmann.com/',
    },
    publisher: { name: "O'Reilly Media", websiteUrl: 'https://www.oreilly.com/' },
    categorySlug: 'databases',
  },
  {
    isbn: '9781119800361',
    title: 'Operating System Concepts',
    summary: '프로세스, 메모리, 파일 시스템, 보안까지 운영체제의 핵심 원리를 다룬다.',
    publishedAt: '2021-08-10',
    pageCount: 1176,
    languageCode: 'en',
    availableCopies: 1,
    totalCopies: 2,
    author: {
      name: 'Abraham Silberschatz',
      biography: '예일 대학교 컴퓨터 과학 교수로 데이터베이스와 운영체제 교재를 집필했다.',
    },
    publisher: { name: 'Wiley', websiteUrl: 'https://www.wiley.com/' },
    categorySlug: 'computer-science',
  },
];

async function upsertAuthor(author: BookSeed['author']) {
  const existing = await prisma.author.findFirst({
    where: { name: author.name },
    orderBy: { createdAt: 'asc' },
  });
  if (existing !== null) return prisma.author.update({ where: { id: existing.id }, data: author });
  return prisma.author.create({ data: author });
}

async function upsertTreeNode(data: {
  label: string;
  type: TreeNodeType;
  parentId?: string;
  categoryId?: string;
  bookId?: string;
  sortOrder: number;
  metadata: object;
}) {
  const existing = await prisma.treeNode.findFirst({
    where: {
      type: data.type,
      parentId: data.parentId ?? null,
      categoryId: data.categoryId ?? null,
      bookId: data.bookId ?? null,
    },
    orderBy: { createdAt: 'asc' },
  });
  return existing === null
    ? prisma.treeNode.create({ data })
    : prisma.treeNode.update({ where: { id: existing.id }, data });
}

async function main() {
  const categoryBySlug = new Map<string, { id: string; name: string; sortOrder: number }>();
  for (const category of categories) {
    let parentId: string | null = null;
    if (category.parentSlug !== undefined) {
      const parent = categoryBySlug.get(category.parentSlug);
      if (parent === undefined) throw new Error(`Unknown parent category: ${category.parentSlug}`);
      parentId = parent.id;
    }
    const data = {
      name: category.name,
      slug: category.slug,
      description: category.description,
      sortOrder: category.sortOrder,
    };
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      create: { ...data, parentId },
      update: { ...data, parentId },
    });
    categoryBySlug.set(category.slug, saved);
  }

  const bookByIsbn = new Map<string, { id: string; title: string; categoryId: string | null }>();
  for (const book of books) {
    const category = categoryBySlug.get(book.categorySlug);
    if (category === undefined) throw new Error(`Unknown book category: ${book.categorySlug}`);
    const author = await upsertAuthor(book.author);
    const publisher = await prisma.publisher.upsert({
      where: { name: book.publisher.name },
      create: book.publisher,
      update: book.publisher,
    });
    const data = {
      isbn: book.isbn,
      title: book.title,
      summary: book.summary,
      pageCount: book.pageCount,
      languageCode: book.languageCode,
      availableCopies: book.availableCopies,
      totalCopies: book.totalCopies,
    };
    const saved = await prisma.book.upsert({
      where: { isbn: book.isbn },
      create: {
        ...data,
        publishedAt: new Date(book.publishedAt),
        format: BookFormat.PRINT,
        authorId: author.id,
        publisherId: publisher.id,
        categoryId: category.id,
      },
      update: {
        ...data,
        publishedAt: new Date(book.publishedAt),
        format: BookFormat.PRINT,
        authorId: author.id,
        publisherId: publisher.id,
        categoryId: category.id,
      },
    });
    bookByIsbn.set(book.isbn, saved);
  }

  const root = await upsertTreeNode({
    label: 'LibraMind 지식 도서관',
    type: TreeNodeType.ROOT,
    sortOrder: 0,
    metadata: { seedKey: 'libramind-root', description: '큐레이션된 컴퓨팅과 수학 도서 컬렉션' },
  });
  const categoryNodes = new Map<string, { id: string }>();
  for (const category of categories) {
    const savedCategory = categoryBySlug.get(category.slug);
    if (savedCategory === undefined) throw new Error(`Missing saved category: ${category.slug}`);
    const parentId = category.parentSlug === undefined ? root.id : categoryNodes.get(category.parentSlug)?.id;
    if (parentId === undefined) throw new Error(`Missing parent node: ${category.parentSlug}`);
    const node = await upsertTreeNode({
      label: savedCategory.name,
      type: TreeNodeType.CATEGORY,
      parentId,
      categoryId: savedCategory.id,
      sortOrder: savedCategory.sortOrder,
      metadata: { slug: category.slug, description: category.description },
    });
    categoryNodes.set(category.slug, node);
  }
  const bookNodes = new Map<string, { id: string }>();
  for (const book of books) {
    const savedBook = bookByIsbn.get(book.isbn);
    const parent = categoryNodes.get(book.categorySlug);
    if (savedBook === undefined || parent === undefined)
      throw new Error(`Missing tree data for: ${book.isbn}`);
    const node = await upsertTreeNode({
      label: savedBook.title,
      type: TreeNodeType.BOOK,
      parentId: parent.id,
      bookId: savedBook.id,
      sortOrder: 100,
      metadata: { isbn: book.isbn, languageCode: book.languageCode },
    });
    bookNodes.set(book.isbn, node);
  }

  const relationSeeds = [
    [
      'data-structures',
      'algorithms',
      GraphRelationType.PREREQUISITE_OF,
      0.95,
      '자료구조는 알고리즘 구현의 기반이다.',
    ],
    [
      'discrete-mathematics',
      'algorithms',
      GraphRelationType.PREREQUISITE_OF,
      0.9,
      '그래프와 조합론은 알고리즘 분석의 수학적 토대다.',
    ],
    [
      'algorithms',
      'artificial-intelligence',
      GraphRelationType.PREREQUISITE_OF,
      0.7,
      '탐색과 최적화 알고리즘은 AI 문제 해결에 활용된다.',
    ],
    [
      'databases',
      'artificial-intelligence',
      GraphRelationType.RELATED_TO,
      0.65,
      '데이터 시스템은 학습용 데이터 관리와 연결된다.',
    ],
  ] as const;
  for (const [sourceSlug, targetSlug, type, weight, description] of relationSeeds) {
    const source = categoryNodes.get(sourceSlug);
    const target = categoryNodes.get(targetSlug);
    if (source === undefined || target === undefined)
      throw new Error(`Missing relation nodes: ${sourceSlug}, ${targetSlug}`);
    await prisma.graphRelation.upsert({
      where: { sourceNodeId_targetNodeId_type: { sourceNodeId: source.id, targetNodeId: target.id, type } },
      create: { sourceNodeId: source.id, targetNodeId: target.id, type, weight, metadata: { description } },
      update: { weight, metadata: { description } },
    });
  }
  for (const [sourceIsbn, targetIsbn] of [
    ['9780262046305', '9781617292231'],
    ['9780262035613', '9781098125974'],
    ['9780201558029', '9781260091991'],
  ] as const) {
    const source = bookNodes.get(sourceIsbn);
    const target = bookNodes.get(targetIsbn);
    if (source === undefined || target === undefined)
      throw new Error(`Missing book relation nodes: ${sourceIsbn}, ${targetIsbn}`);
    await prisma.graphRelation.upsert({
      where: {
        sourceNodeId_targetNodeId_type: {
          sourceNodeId: source.id,
          targetNodeId: target.id,
          type: GraphRelationType.SIMILAR_TO,
        },
      },
      create: {
        sourceNodeId: source.id,
        targetNodeId: target.id,
        type: GraphRelationType.SIMILAR_TO,
        weight: 0.85,
        metadata: { basis: '주제와 난이도가 유사한 큐레이션 도서' },
      },
      update: { weight: 0.85, metadata: { basis: '주제와 난이도가 유사한 큐레이션 도서' } },
    });
  }

  console.log(
    `Seeded ${categories.length} categories, ${books.length} books, and knowledge graph nodes for LibraMind.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
