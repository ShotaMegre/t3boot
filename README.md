# HPN's Hyperautomation Portal

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app`.

## What's next? How do I make an app with this?

We try to keep this project as simple as possible, so you can start with just the scaffolding we set up for you, and add additional things later when they become necessary.

If you are not familiar with the different technologies used in this project, please refer to the respective docs. If you still are in the wind, please join our [Discord](https://t3.gg/discord) and ask for help.

- [Next.js](https://nextjs.org)
- [NextAuth.js](https://next-auth.js.org)
- [Prisma](https://prisma.io)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC](https://trpc.io)

## Prerequisites

- Node v22 (use NVM if you need )
- Yarn v1.22
- Docker and Docker Compose installed on your system
- Git for version control

## Getting Started

### Quick Start (Recommended)

For first-time setup, use our automated setup command:

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd portal
   ```

2. Copy the sample environment file and configure it:
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file to set your environment variables (especially `AUTH_SECRET`).

3. Complete setup (Installs dependencies + database + migrations):
   ```bash
   yarn setup
   ```

4. Start the development server:
   ```bash
   yarn dev
   ```

### Manual Development Setup

If you prefer to run commands individually:

1. Start the database:
   ```bash
   yarn db:up
   ```

2. Run database migrations:
   ```bash
   yarn db:generate
   ```

3. Start the development server:
   ```bash
   yarn dev
   ```

### Database Management Commands

- **`yarn db:up`** - Start the PostgreSQL database
- **`yarn db:down`** - Stop the database
- **`yarn db:reset`** - Stop and remove all data (fresh start)
- **`yarn db:studio`** - Open Prisma Studio (visual database browser)
- **`yarn setup`** - Complete setup (database + migrations)

## Database Information

This project uses PostgreSQL with the pgvector extension for vector similarity search. The Docker Compose setup automatically:

- Uses the `pgvector/pgvector:pg16` image with PostgreSQL and pgvector pre-installed
- Enables the pgvector extension automatically via the `dev/docker/init-db.sql` script
- Creates a persistent volume for data storage
- Configures health checks for the database
- Loads environment variables from the root `.env` file

### Visual Database Management with Prisma Studio

Prisma Studio provides a visual interface to browse and edit your database data. It&apos;s the easiest way to inspect your database:

```bash
# Start Prisma Studio (make sure database is running first)
yarn db:up
yarn db:studio
```

This will open a web browser at `http://localhost:5555` where you can:

- **Browse all tables** (User, Post, Account, Session, etc.)
- **View and edit records** with a user-friendly interface
- **Filter and search data** easily
- **Verify user registrations** and other database operations
- **Debug database issues** visually

**Common Use Cases:**
- **Verify user registration**: After creating an account, check the `User` table to confirm the user was created
- **Debug authentication issues**: Inspect user records and session data
- **Monitor data changes**: Watch how your app modifies the database in real-time
- **Clean test data**: Easily delete test records during development

**Tip**: Keep Prisma Studio open while developing to monitor database changes in real-time!

### Manual Database Operations (Optional)

If you need to connect to the database directly for debugging or manual operations:

```bash
# Connect to the database
docker-compose exec postgres psql -U dev_user -d ha_dev

# Verify pgvector extension is installed
SELECT extname FROM pg_extension;
```

### Database Management

Use these yarn commands for database operations:

```bash
# Start the database
yarn db:up

# Open visual database browser
yarn db:studio

# Stop the database
yarn db:down

# Reset database (removes all data)
yarn db:reset

# Run database migrations
yarn db:generate
```

## Testing & TDD Strategy

This project follows **Test-Driven Development (TDD)** principles using modern testing tools:

- **Testing Framework**: [Vitest](https://vitest.dev/) - Fast unit test runner
- **Component Testing**: [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) - Simple and complete testing utilities
- **User Interactions**: [@testing-library/user-event](https://testing-library.com/docs/user-event/intro/) - Realistic user interaction simulation
- **TDD Cycle**: 🔴 Red → 🟢 Green → 🔵 Refactor

### Test Commands

```bash
# Run all tests
yarn test

# Run tests in watch mode (for development)
yarn test:watch

# Run tests with coverage report
yarn test:coverage

# Open Vitest UI (visual test runner)
yarn test:ui
```

### TDD Workflow

1. **🔴 Red**: Write failing tests first
2. **🟢 Green**: Implement minimal code to pass tests
3. **🔵 Refactor**: Improve code quality while keeping tests green

For detailed TDD guidelines, testing patterns, and best practices, see [`docs/tdd-strategy.md`](docs/tdd-strategy.md).

## How do I deploy this?

Follow our deployment guides for [Vercel](https://create.t3.gg/en/deployment/vercel), [Netlify](https://create.t3.gg/en/deployment/netlify) and [Docker](https://create.t3.gg/en/deployment/docker) for more information.

# Package Manager

We use `yarn` as our default project manager.
Use `yarn add` to add new packages to the project.
Use `yarn dev` to run the development environment.
Use `yarn build` to build the production optimized bundle and watch for any errors or warnings. Make sure there are no warnings and errors before making PR/merging to main branch.
