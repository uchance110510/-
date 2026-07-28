export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'LibraMind API',
    version: '0.1.0',
    description: 'Backend foundation for the LibraMind library tree explorer.',
  },
  servers: [{ url: '/api/v1' }],
  paths: {
    '/health': {
      get: {
        summary: 'Check API health',
        responses: {
          '200': { description: 'Service is healthy' },
        },
      },
    },
    '/auth/register': {
      post: { tags: ['Authentication'], summary: 'Register an account', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } } }, responses: { '201': { description: 'Account created; access token is returned and refresh token is an HttpOnly cookie.' }, '409': { description: 'Email or username already exists' }, '400': { $ref: '#/components/responses/ValidationError' } } },
    },
    '/auth/login': {
      post: { tags: ['Authentication'], summary: 'Log in with email or username', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } } }, responses: { '200': { description: 'Session established' }, '401': { description: 'Invalid credentials' }, '400': { $ref: '#/components/responses/ValidationError' } } },
    },
    '/auth/refresh': {
      post: { tags: ['Authentication'], summary: 'Rotate the refresh-token cookie', responses: { '200': { description: 'Session rotated' }, '401': { description: 'Invalid or expired refresh token' } } },
    },
    '/auth/logout': {
      post: { tags: ['Authentication'], summary: 'Revoke the current refresh-token session', responses: { '200': { description: 'Session revoked' } } },
    },
    '/users/me': {
      get: { tags: ['Users'], summary: 'Get the authenticated user profile', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Current user' }, '401': { description: 'Authentication required' } } },
      patch: { tags: ['Users'], summary: 'Update the authenticated user profile', security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateMeRequest' } } } }, responses: { '200': { description: 'Updated user profile' }, '401': { description: 'Authentication required' }, '400': { $ref: '#/components/responses/ValidationError' } } },
    },
    '/books': {
      get: {
        tags: ['Catalog'],
        summary: 'List books',
        description: 'Searches and filters the Prisma-backed book catalog with pagination.',
        parameters: [
          { $ref: '#/components/parameters/SearchQuery' },
          { $ref: '#/components/parameters/CategoryId' },
          { $ref: '#/components/parameters/CategorySlug' },
          { $ref: '#/components/parameters/AuthorId' },
          { $ref: '#/components/parameters/PublisherId' },
          { $ref: '#/components/parameters/Format' },
          { $ref: '#/components/parameters/LanguageCode' },
          { $ref: '#/components/parameters/Available' },
          { $ref: '#/components/parameters/Sort' },
          { $ref: '#/components/parameters/Order' },
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
        ],
        responses: { '200': { description: 'Paginated books' }, '400': { $ref: '#/components/responses/ValidationError' }, '503': { $ref: '#/components/responses/DatabaseUnavailable' } },
      },
    },
    '/books/{id}': {
      get: {
        tags: ['Catalog'],
        summary: 'Get book detail',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Book detail' }, '404': { description: 'Book not found' }, '503': { $ref: '#/components/responses/DatabaseUnavailable' } },
      },
    },
    '/categories': {
      get: { tags: ['Library structure'], summary: 'Get category tree', responses: { '200': { description: 'Nested categories and their books' }, '503': { $ref: '#/components/responses/DatabaseUnavailable' } } },
    },
    '/tree': {
      get: { tags: ['Library structure'], summary: 'Get library tree', responses: { '200': { description: 'Rooted category and book tree' }, '503': { $ref: '#/components/responses/DatabaseUnavailable' } } },
    },
    '/graph': {
      get: { tags: ['Library structure'], summary: 'Get persisted graph', responses: { '200': { description: 'Tree nodes and graph relations' }, '503': { $ref: '#/components/responses/DatabaseUnavailable' } } },
    },
    '/search': {
      post: {
        tags: ['Catalog'],
        summary: 'Search books',
        description: 'Optionally records the search only when a persisted user ID is supplied.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['keyword'], properties: { keyword: { type: 'string', minLength: 1, maxLength: 200 }, userId: { type: 'string' } } } } },
        },
        responses: { '200': { description: 'Matching books' }, '400': { $ref: '#/components/responses/ValidationError' }, '404': { description: 'User not found' }, '503': { $ref: '#/components/responses/DatabaseUnavailable' } },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      RegisterRequest: { type: 'object', required: ['email', 'username', 'displayName', 'password'], properties: { email: { type: 'string', format: 'email' }, username: { type: 'string', minLength: 3, maxLength: 32 }, displayName: { type: 'string', maxLength: 120 }, password: { type: 'string', minLength: 12, format: 'password' } } },
      LoginRequest: { type: 'object', required: ['login', 'password'], properties: { login: { type: 'string', description: 'Email address or username' }, password: { type: 'string', format: 'password' } } },
      UpdateMeRequest: { type: 'object', properties: { displayName: { type: 'string', maxLength: 120 }, profileImageUrl: { type: 'string', format: 'uri', nullable: true } } },
    },
    parameters: {
      SearchQuery: { name: 'q', in: 'query', schema: { type: 'string', minLength: 1, maxLength: 200 } },
      CategoryId: { name: 'categoryId', in: 'query', schema: { type: 'string' } },
      CategorySlug: { name: 'categorySlug', in: 'query', schema: { type: 'string' } },
      AuthorId: { name: 'authorId', in: 'query', schema: { type: 'string' } },
      PublisherId: { name: 'publisherId', in: 'query', schema: { type: 'string' } },
      Format: { name: 'format', in: 'query', schema: { type: 'string', enum: ['PRINT', 'EBOOK', 'AUDIOBOOK'] } },
      LanguageCode: { name: 'languageCode', in: 'query', schema: { type: 'string' } },
      Available: { name: 'available', in: 'query', schema: { type: 'boolean' } },
      Sort: { name: 'sort', in: 'query', schema: { type: 'string', enum: ['title', 'publishedAt', 'createdAt'], default: 'title' } },
      Order: { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'asc' } },
      Page: { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
      Limit: { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
    },
    responses: {
      ValidationError: { description: 'Request validation failed' },
      DatabaseUnavailable: { description: 'Database is unavailable or migrations have not been applied' },
    },
  },
} as const;
