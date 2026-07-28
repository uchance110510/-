-- LibraMind core catalog schema and sample data for PostgreSQL/Supabase.
-- Run this reset script only for a new project or after a failed sample setup.
-- It removes the four sample catalog tables and their data before recreating them.

BEGIN;

DROP TABLE IF EXISTS "Book";
DROP TABLE IF EXISTS "Publisher";
DROP TABLE IF EXISTS "Author";
DROP TABLE IF EXISTS "Category";
DROP TYPE IF EXISTS "BookFormat";

DO $$
BEGIN
  CREATE TYPE "BookFormat" AS ENUM ('PRINT', 'EBOOK', 'AUDIOBOOK');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "Category" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL UNIQUE,
  "description" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "parentId" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "Category_parentId_fkey"
    FOREIGN KEY ("parentId") REFERENCES "Category"("id") ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS "Author" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "biography" TEXT,
  "websiteUrl" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "Publisher" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "websiteUrl" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "Book" (
  "id" TEXT PRIMARY KEY,
  "isbn" TEXT UNIQUE,
  "title" TEXT NOT NULL,
  "summary" TEXT,
  "coverImageUrl" TEXT,
  "publishedAt" TIMESTAMPTZ,
  "pageCount" INTEGER,
  "languageCode" TEXT NOT NULL DEFAULT 'ko',
  "format" "BookFormat" NOT NULL DEFAULT 'PRINT',
  "availableCopies" INTEGER NOT NULL DEFAULT 0 CHECK ("availableCopies" >= 0),
  "totalCopies" INTEGER NOT NULL DEFAULT 0 CHECK ("totalCopies" >= 0),
  "authorId" TEXT NOT NULL,
  "publisherId" TEXT,
  "categoryId" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "Book_authorId_fkey"
    FOREIGN KEY ("authorId") REFERENCES "Author"("id") ON DELETE RESTRICT,
  CONSTRAINT "Book_publisherId_fkey"
    FOREIGN KEY ("publisherId") REFERENCES "Publisher"("id") ON DELETE SET NULL,
  CONSTRAINT "Book_categoryId_fkey"
    FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL,
  CONSTRAINT "Book_copy_count_check" CHECK ("availableCopies" <= "totalCopies")
);

CREATE INDEX IF NOT EXISTS "Category_parentId_sortOrder_idx" ON "Category" ("parentId", "sortOrder");
CREATE INDEX IF NOT EXISTS "Author_name_idx" ON "Author" ("name");
CREATE INDEX IF NOT EXISTS "Book_authorId_idx" ON "Book" ("authorId");
CREATE INDEX IF NOT EXISTS "Book_publisherId_idx" ON "Book" ("publisherId");
CREATE INDEX IF NOT EXISTS "Book_categoryId_idx" ON "Book" ("categoryId");
CREATE INDEX IF NOT EXISTS "Book_title_idx" ON "Book" ("title");

INSERT INTO "Category" ("id", "name", "slug", "description", "sortOrder")
VALUES
  ('category-computer-science', '컴퓨터 과학', 'computer-science', '계산과 소프트웨어를 다루는 분야', 10),
  ('category-mathematics', '수학', 'mathematics', '컴퓨팅의 기초가 되는 수학 분야', 20)
ON CONFLICT ("id") DO UPDATE
SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "sortOrder" = EXCLUDED."sortOrder", "updatedAt" = NOW();

INSERT INTO "Category" ("id", "name", "slug", "description", "sortOrder", "parentId")
VALUES
  ('category-data-structures', '자료구조', 'data-structures', '효율적인 데이터 표현과 탐색 구조', 11, 'category-computer-science'),
  ('category-algorithms', '알고리즘', 'algorithms', '문제 해결 절차의 설계와 분석', 12, 'category-computer-science'),
  ('category-ai', '인공지능', 'artificial-intelligence', '학습과 추론을 위한 지능형 시스템', 13, 'category-computer-science'),
  ('category-discrete-math', '이산수학', 'discrete-mathematics', '논리, 트리, 그래프, 조합론', 21, 'category-mathematics')
ON CONFLICT ("id") DO UPDATE
SET "name" = EXCLUDED."name", "slug" = EXCLUDED."slug", "description" = EXCLUDED."description", "sortOrder" = EXCLUDED."sortOrder", "parentId" = EXCLUDED."parentId", "updatedAt" = NOW();

INSERT INTO "Author" ("id", "name", "biography")
VALUES
  ('author-bhargava', 'Aditya Bhargava', '시각적인 컴퓨터 과학 교육서를 쓰는 소프트웨어 엔지니어'),
  ('author-goodrich', 'Michael T. Goodrich', '자료구조와 알고리즘 교재를 집필한 컴퓨터 과학자'),
  ('author-rosen', 'Kenneth H. Rosen', '이산수학과 컴퓨터 과학 교육서를 집필한 수학자'),
  ('author-park', '박해선', '머신러닝 교육 콘텐츠를 집필하고 번역하는 기술 저자'),
  ('author-kleppmann', 'Martin Kleppmann', '분산 시스템과 데이터 시스템을 연구하는 저자'),
  ('author-martin', 'Robert C. Martin', '소프트웨어 설계와 클린 코드 분야의 저자')
ON CONFLICT ("id") DO UPDATE
SET "name" = EXCLUDED."name", "biography" = EXCLUDED."biography", "updatedAt" = NOW();

INSERT INTO "Publisher" ("id", "name", "websiteUrl")
VALUES
  ('publisher-manning', 'Manning Publications', 'https://www.manning.com/'),
  ('publisher-wiley', 'Wiley', 'https://www.wiley.com/'),
  ('publisher-mcgraw', 'McGraw Hill', 'https://www.mheducation.com/'),
  ('publisher-hanbit', '한빛미디어', 'https://www.hanbit.co.kr/'),
  ('publisher-oreilly', 'O''Reilly Media', 'https://www.oreilly.com/'),
  ('publisher-prentice', 'Prentice Hall', 'https://www.informit.com/')
ON CONFLICT ("id") DO UPDATE
SET "name" = EXCLUDED."name", "websiteUrl" = EXCLUDED."websiteUrl", "updatedAt" = NOW();

INSERT INTO "Book" (
  "id", "isbn", "title", "summary", "publishedAt", "pageCount", "languageCode",
  "availableCopies", "totalCopies", "authorId", "publisherId", "categoryId"
)
VALUES
  ('book-grokking-algorithms', '9781617292231', 'Grokking Algorithms', '그림과 예제로 탐색, 정렬, 그래프 알고리즘의 핵심 원리를 쉽게 익히는 입문서입니다.', '2016-05-01T00:00:00.000Z', 256, 'en', 2, 3, 'author-bhargava', 'publisher-manning', 'category-algorithms'),
  ('book-data-structures-java', '9781118771334', 'Data Structures and Algorithms in Java', '리스트, 트리, 그래프와 알고리즘 분석을 체계적으로 다루는 자료구조 교재입니다.', '2014-01-28T00:00:00.000Z', 768, 'en', 1, 2, 'author-goodrich', 'publisher-wiley', 'category-data-structures'),
  ('book-discrete-mathematics', '9781260091991', 'Discrete Mathematics and Its Applications', '논리, 증명, 트리, 그래프, 조합론을 컴퓨터 과학의 문제와 연결해 설명합니다.', '2018-06-14T00:00:00.000Z', 1071, 'en', 3, 4, 'author-rosen', 'publisher-mcgraw', 'category-discrete-math'),
  ('book-machine-learning', '9791162243664', '혼자 공부하는 머신러닝+딥러닝', '파이썬 실습을 바탕으로 머신러닝과 딥러닝의 기초를 단계별로 학습하는 한국어 입문서입니다.', '2023-01-02T00:00:00.000Z', 620, 'ko', 4, 5, 'author-park', 'publisher-hanbit', 'category-ai'),
  ('book-ddia', '9781449373320', 'Designing Data-Intensive Applications', '신뢰성, 확장성, 유지보수성 관점에서 현대적인 데이터 시스템을 설계하는 방법을 다룹니다.', '2017-03-16T00:00:00.000Z', 616, 'en', 0, 2, 'author-kleppmann', 'publisher-oreilly', 'category-data-structures'),
  ('book-clean-code', '9780132350884', 'Clean Code', '읽기 쉽고 유지보수하기 좋은 소프트웨어를 작성하기 위한 실용적인 원칙과 사례를 담았습니다.', '2008-08-11T00:00:00.000Z', 464, 'en', 2, 2, 'author-martin', 'publisher-prentice', 'category-data-structures')
ON CONFLICT ("id") DO UPDATE
SET
  "isbn" = EXCLUDED."isbn", "title" = EXCLUDED."title", "summary" = EXCLUDED."summary",
  "publishedAt" = EXCLUDED."publishedAt", "pageCount" = EXCLUDED."pageCount", "languageCode" = EXCLUDED."languageCode",
  "availableCopies" = EXCLUDED."availableCopies", "totalCopies" = EXCLUDED."totalCopies",
  "authorId" = EXCLUDED."authorId", "publisherId" = EXCLUDED."publisherId", "categoryId" = EXCLUDED."categoryId", "updatedAt" = NOW();

COMMIT;
