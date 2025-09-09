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
- **`yarn setup`** - Complete setup (database + migrations)

## Database Information

This project uses PostgreSQL with the pgvector extension for vector similarity search. The Docker Compose setup automatically:

- Uses the `pgvector/pgvector:pg16` image with PostgreSQL and pgvector pre-installed
- Enables the pgvector extension automatically via the `dev/docker/init-db.sql` script
- Creates a persistent volume for data storage
- Configures health checks for the database
- Loads environment variables from the root `.env` file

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
# Stop the database
yarn db:down

# Reset database (removes all data)
yarn db:reset

# Start database again
yarn db:up
```

## How do I deploy this?

Follow our deployment guides for [Vercel](https://create.t3.gg/en/deployment/vercel), [Netlify](https://create.t3.gg/en/deployment/netlify) and [Docker](https://create.t3.gg/en/deployment/docker) for more information.

# Package Manager

We use `yarn` as our default project manager.
Use `yarn add` to add new packages to the project.
Use `yarn dev` to run the development environment.
Use `yarn build` to build the production optimized bundle and watch for any errors or warnings. Make sure there are no warnings and errors before making PR/merging to main branch.
