// Source-verified case study for StockLedger (github.com/hemnath-gokul/inventory-order-management).
export default {
  id: 'inventory',
  title: 'StockLedger',
  subtitle: 'Full-Stack Inventory & Order Management System',

  // Source: README.md:5, backend/pom.xml:10-25
  overview:
    'StockLedger is a role-based inventory ledger, point-of-sale order management console, purchase-order receiving workflow, and sales analytics application built with Java 21, Spring Boot 3.4.7, MySQL 8, Flyway, and React 18 with TypeScript and Material UI.',

  // Source: README.md:36-38, backend/src/main/java/com/inventory/service/OrderService.java:77-83
  problemStatement:
    'Retail inventory apps often mutate product quantities directly across multiple endpoints without an audit log or row locking, allowing two concurrent checkouts for the last unit to oversell stock and leaving historical profit figures skewed when product prices change.',

  // Source: README.md:32-40, 200-206
  objectives: [
    'Enforce a single transactional service authority for every stock mutation with an immutable movement ledger.',
    'Prevent concurrent overselling and multi-item circular deadlocks using ordered pessimistic row locks.',
    'Authenticate stateless JWT sessions with role-based permissions (ADMIN vs EMPLOYEE) and durable login rate limiting.',
    'Verify persistence, concurrency, and RBAC behavior against real MySQL 8 instances in CI using Testcontainers.',
  ],

  // Source: README.md:34-39, backend/src/main/java/com/inventory/controller/*
  functionalRequirements: [
    'Role-based JWT authentication, password change, and ADMIN-only user provisioning.',
    'Paginated catalog CRUD with soft deletes and 409 dependency checks across categories, suppliers, products, and customers.',
    'POS order creation, server-side subtotal/discount/tax/total computation, order completion, and stock-restoring cancellation.',
    'Purchase-order lifecycle supporting partial and full deliveries that feed stock reception.',
    'Automated deduplicated low-stock notifications and ADMIN analytics dashboards with CSV exports.',
  ],

  // Source: README.md:89-95, backend/pom.xml:21-120, frontend/package.json
  stack: [
    { layer: 'Backend', items: ['Java 21', 'Spring Boot 3.4.7', 'Spring Security (JJWT 0.12.6)', 'Spring Data JPA', 'Bean Validation', 'springdoc-openapi'] },
    { layer: 'Database', items: ['MySQL 8.0', 'Flyway (V1–V8 migrations)', 'ddl-auto=validate'] },
    { layer: 'Frontend', items: ['React 18', 'TypeScript', 'Vite', 'Material UI v6', 'TanStack Query', 'React Hook Form + Zod', 'Recharts'] },
    { layer: 'Testing & Ops', items: ['JUnit 5', 'Mockito', 'Testcontainers MySQL', 'JaCoCo (>= 70% service)', 'Vitest', 'Docker Compose', 'GitHub Actions'] },
  ],

  // Source: README.md:45-61, SecurityConfig.java:32-56, OrderService.java:65-157
  architecture: {
    title: 'StockLedger Request & Persistence Architecture',
    summary:
      'Browser React client sends REST requests through Nginx proxy to Spring Security filters (RequestIdFilter, CORS, LoginRateLimiter, JwtAuthenticationFilter), into stateless REST controllers, transactional services (OrderService, InventoryService), Spring Data JPA repositories, and MySQL 8 managed by Flyway V1–V8.',
    nodes: [
      { id: 'ui', label: 'React + TS + MUI', detail: 'Vite SPA / TanStack Query', col: 0, row: 0 },
      { id: 'sec', label: 'Security Filter Chain', detail: 'RequestId, JWT, RateLimiter', col: 1, row: 0, tone: 'accent' },
      { id: 'ctrl', label: 'REST Controllers', detail: 'Bean Validation / DTOs', col: 2, row: 0 },
      { id: 'svc', label: 'Transactional Services', detail: 'Order + InventoryService', col: 2, row: 1, tone: 'accent' },
      { id: 'jpa', label: 'Spring Data JPA', detail: 'FOR UPDATE + @Version', col: 1, row: 1 },
      { id: 'db', label: 'MySQL 8 + Flyway', detail: 'V1–V8 / ddl-auto=validate', col: 0, row: 1 },
    ],
    edges: [
      ['ui', 'sec', 'Bearer JWT'],
      ['sec', 'ctrl', 'Auth / RBAC'],
      ['ctrl', 'svc', 'DTO'],
      ['svc', 'jpa', 'Lock'],
      ['jpa', 'db', 'SQL'],
    ],
  },

  // Source: OrderService.java:66-157, InventoryService.java:112-155
  workflow: [
    'Client authenticates via POST /api/auth/login; LoginRateLimiter tracks attempts per IP + email in MySQL (HTTP 429 on 5 failures / 15m).',
    'At checkout, OrderService sorts requested line items by productId ascending and locks rows with SELECT ... FOR UPDATE.',
    'OrderService validates active status and stock, snapshots product name, SKU, unit price, and cost price on order_items, and computes totals server-side.',
    'InventoryService.removeStock deducts quantity, writes an immutable stock_movements ledger row, and fires a deduplicated LOW_STOCK notification if below reorder_level.',
  ],

  // Source: backend/src/main/resources/db/migration/V1..V8
  databaseDesign: [
    'Flyway owns schema evolution across V1–V8 with Hibernate configured to validate-only mode (ddl-auto=validate).',
    'stock_movements stores immutable IN, OUT, and ADJUSTMENT deltas with quantity_before, quantity_after, reference_type, reference_id, and actor foreign key.',
    'order_items snapshots product_name_snapshot, sku_snapshot, unit_price, and cost_price_snapshot so catalog edits never rewrite historical revenue or profit.',
    'notifications enforces one unread alert per product via a MySQL virtual generated column (unread_product_id) inside unique constraint uk_notifications_unread_product.',
    'login_attempts persists per-key failure counts and lockouts in UTC epoch seconds across restarts.',
  ],

  // Source: README.md:189-197, SecurityConfig.java:47-53
  apiArchitecture: [
    'POST /api/auth/login, GET /api/auth/me, POST /api/auth/change-password, and ADMIN-only /api/users/**.',
    'Catalog & Suppliers: /api/categories/**, /api/suppliers/**, /api/products/** (authenticated GET; ADMIN write).',
    'Inventory & Alerts: POST /api/inventory/receive, POST /api/inventory/adjust (ADMIN), GET /api/inventory/{id}/movements, /api/notifications/**.',
    'Orders & Purchasing: POST /api/orders, PATCH /api/orders/{id}/complete|cancel, /api/purchase-orders/**, /api/suppliers/{id}/reorder-suggestions.',
    'Analytics: GET /api/dashboard/summary and /api/reports/{low-stock,sales,top-products,sales-by-category,inventory-valuation} + CSV exports.',
  ],

  // Source: README.md:202-206, OrderService.java:77-83, OrderConcurrencyTest.java:81-144
  challenges: [
    'Preventing two simultaneous checkouts from passing a stock check and overselling the final item.',
    'Avoiding circular lock deadlocks when concurrent multi-line orders lock products in opposite orders.',
    'Preventing notification spam on repeated low-stock updates and blocking arbitrary Spring Data ?sort= property probing.',
  ],

  // Source: OrderService.java:67-80, V4__inventory.sql:29-33, SecurityConfig.java:36-43, QueryUtils.java
  solutions: [
    'Sorted requested product IDs ascending before issuing findAllByIdInOrderByIdAscForUpdate, backed by optimistic @Version checks.',
    'Replaced ad-hoc stock updates with a single InventoryService authority that writes stock_movements in the same @Transactional boundary.',
    'Enforced per-controller sort allowlists via QueryUtils.sanitizePageable, strict CORS origins, security headers, and X-Request-Id MDC logging.',
  ],

  // Source: .github/workflows/ci.yml:22-47, OrderConcurrencyTest.java:81-144, backend/src/test/java/com/inventory/*
  testing: [
    'OrderConcurrencyTest spawns two threads racing via CountDownLatch for a single-unit product on Testcontainers MySQL 8 and asserts 1 win, 1 InsufficientStockException, and final quantity 0.',
    'Integration suite covers auth, RBAC, catalog, inventory movements, purchase orders, reporting, rate-limiter persistence, and security headers.',
    'GitHub Actions CI runs ./mvnw clean verify (with JaCoCo >= 70% service coverage gate) plus frontend ESLint, Vitest unit/page tests, and Vite TypeScript build on every push/PR.',
  ],

  // Source: README.md:12, SecurityConfig.java:34
  limitations: [
    'Free/trial-tier Railway backend sleeps when idle (~30–60s cold start on first live demo sign-in).',
    'Live Vercel demo requires authentication with no unauthenticated guest read-only mode.',
    'Single-warehouse stock model; multi-location transfers are not modeled.',
  ],

  futureEnhancements: [
    'Read-only sandbox demo login button on the sign-in screen for immediate recruiter walkthroughs.',
    'Multi-warehouse stock locations and inter-warehouse transfer movements.',
  ],

  // Source: src/utils/constants.js:86-88
  links: {
    github: 'https://github.com/hemnath-gokul/inventory-order-management',
    live: 'https://inventory-order-management-system-ashen-two.vercel.app',
    liveNote: 'sign-in required',
  },
}
