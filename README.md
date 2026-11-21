# booking-management

Multi-tenant gym class booking API (learning project). Follows the company microservice reference: NestJS, TMF-style REST, Joi validation, MongoDB with a database per tenant, and Terraform in `deploy/`.

> Status: skeleton only. Config and folder layout are in place. Application code is written phase by phase (see the project roadmap).

## Prerequisites

- Node.js 24 LTS (version recorded in `.nvmrc`)
- Docker Desktop (from Phase 3)

## First-time setup

Dependencies are installed with commands rather than pinned by hand, so npm records the current compatible versions in `package.json` and `package-lock.json`.

**Now (Phases 2+): NestJS core, config, validation, Swagger**

```bash
npm install @nestjs/common @nestjs/core @nestjs/platform-express @nestjs/config @nestjs/swagger reflect-metadata rxjs joi dotenv

npm install -D @nestjs/cli @nestjs/schematics @nestjs/testing typescript ts-node ts-jest jest @types/jest @types/node @types/express supertest @types/supertest eslint @eslint/js typescript-eslint eslint-config-prettier eslint-plugin-prettier prettier globals source-map-support tsconfig-paths
```

**Later, when the phase needs them** (don't install yet)

| Phase | Command |
|---|---|
| 3: MongoDB | `npm install mongoose @nestjs/mongoose` and `npm install -D mongodb-memory-server` |
| 4: Auth | `npm install jose` |
| 8+: AWS | `npm install @aws-sdk/client-secrets-manager @aws-sdk/client-sns` (others as needed) and `npm install -D aws-sdk-client-mock` |

Then:

```bash
cp .env.example .env    # fill in local values
```

## Scripts

| Script | What it does |
|---|---|
| `npm run start:dev` | Run locally with auto-reload |
| `npm run build` | Compile to `dist/` |
| `npm run lint` / `lint:fix` | ESLint (company rules: `no-console` is an error) |
| `npm run format` | Prettier |
| `npm run typecheck` | `tsc --noEmit` (also the Swagger docs gate) |
| `npm test` / `test:cov` | Unit tests (co-located `*.spec.ts`) |
| `npm run test:e2e` | End-to-end tests in `test/*.e2e-spec.ts` |

## Repository layout

```text
src/
├── config/              env.validation.ts (Joi schema for process.env)
├── modules/             feature modules (health, classSession, booking, ...) + application.module.ts
├── api/                 cross-cutting HTTP pieces
│   ├── filters/         global exception filters
│   ├── guards/          auth guards
│   ├── interceptors/    Location header, count headers, request id, events
│   ├── pipe/            query param parsing, Joi validation pipe
│   ├── middleware/      auth context, prefix stripping
│   └── decorators/      @User() etc.
├── model/
│   ├── mongoose/        persistence schemas (+ Swagger @ApiProperty)
│   ├── joi/             create/update validation schemas
│   └── api/             request/response-only types
├── dao/                 DAO interfaces + Mongoose implementations
├── errors/              TMFError hierarchy
└── utils/
test/
├── mock/                shared Jest fixtures
└── integration/         Postman collections (Phase 9)
deploy/
├── infrastructure/
│   ├── modules/{global,regional}/
│   └── environments/api/dev/
└── pipeline-specs/
.github/workflows/       CI (Phase 9)
```

Empty folders hold a `.gitkeep` so Git tracks them. Delete it once the folder has real files.
