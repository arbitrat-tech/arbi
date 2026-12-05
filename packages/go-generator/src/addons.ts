import type { FileSystemService, PackageJsonManager } from "@arbitrat/core";

const SQLC_VERSION = "v1.28.0";
const MIGRATE_VERSION = "v4.18.2";

export async function applyGoAddons(options: {
  filesystem: FileSystemService;
  packageJson: PackageJsonManager;
  selectedAddons: string[];
  modulePath: string;
  port: number;
}): Promise<void> {
  const { filesystem, packageJson, selectedAddons, port } = options;
  const modulePath = options.modulePath;

  if (selectedAddons.includes("sqlc")) {
    packageJson.scripts.add(
      "sqlc:generate",
      `go run github.com/sqlc-dev/sqlc/cmd/sqlc@${SQLC_VERSION} generate`,
    );
    packageJson.scripts.add(
      "db:migrate",
      `go run -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@${MIGRATE_VERSION} -path db/migrations -database \"$DATABASE_URL\" up`,
    );

    await filesystem.write(
      "sqlc.yaml",
      `version: "2"
sql:
  - engine: "postgresql"
    queries: "sql/queries"
    schema: "sql/schema"
    gen:
      go:
        package: "db"
        out: "internal/db"
        sql_package: "pgx/v5"
`,
    );
    await filesystem.write(
      "sql/schema/001_users.sql",
      `CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`,
    );
    await filesystem.write(
      "sql/queries/users.sql",
      `-- name: ListUsers :many
SELECT id, email, name, created_at FROM users ORDER BY created_at DESC;
`,
    );
    await filesystem.write(
      "db/migrations/000001_create_users.up.sql",
      `CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`,
    );
    await filesystem.write(
      "db/migrations/000001_create_users.down.sql",
      `DROP TABLE IF EXISTS users;
`,
    );
    await filesystem.write(
      "internal/db/doc.go",
      `// Package db holds sqlc-generated code.
// Run \`npm run sqlc:generate\` (or the workspace filter) after changing SQL, then wire Queries into the users repository.
package db
`,
    );
    await filesystem.write(
      ".env",
      `INFISICAL_TOKEN=\nPORT=${port}\nDATABASE_URL=postgresql://postgres:postgres@localhost:5432/app?sslmode=disable\n`,
    );
  }

  if (selectedAddons.includes("redis")) {
    await filesystem.write(
      "internal/redis/client.go",
      `package redisx

import (
	"context"
	"fmt"
	"os"

	"github.com/redis/go-redis/v9"
)

func NewClient() (*redis.Client, error) {
	url := os.Getenv("REDIS_URL")
	if url == "" {
		return nil, fmt.Errorf("REDIS_URL is not set")
	}
	opts, err := redis.ParseURL(url)
	if err != nil {
		return nil, err
	}
	client := redis.NewClient(opts)
	if err := client.Ping(context.Background()).Err(); err != nil {
		return nil, err
	}
	return client, nil
}
`,
    );
  }

  if (selectedAddons.includes("docker")) {
    await filesystem.write(
      "Dockerfile",
      `FROM golang:1.23-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /server ./cmd/server

FROM gcr.io/distroless/static-debian12
WORKDIR /
COPY --from=builder /server /server
EXPOSE ${port}
USER nonroot:nonroot
ENTRYPOINT ["/server"]
`.replace("${port}", String(port)),
    );
  }

  if (selectedAddons.includes("test")) {
    packageJson.scripts.add("test", "go test ./...");
    packageJson.scripts.add("test:watch", "go test ./... -count=1");
    await filesystem.write(
      "internal/modules/users/service_test.go",
      `package users

import (
	"context"
	"testing"
)

type memoryRepo struct{}

func (memoryRepo) List(context.Context) ([]User, error) {
	return []User{{ID: "1", Email: "a@b.c", Name: "Ada"}}, nil
}

func TestServiceList(t *testing.T) {
	svc := NewService(memoryRepo{})
	users, err := svc.List(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if len(users) != 1 {
		t.Fatalf("expected 1 user, got %d", len(users))
	}
}
`,
    );
  }

  if (selectedAddons.includes("sentry")) {
    await filesystem.write(
      "internal/instrument/sentry.go",
      `package instrument

import (
	"os"

	"github.com/getsentry/sentry-go"
)

func Init() error {
	dsn := os.Getenv("SENTRY_DSN")
	if dsn == "" {
		return nil
	}
	return sentry.Init(sentry.ClientOptions{
		Dsn: dsn,
	})
}
`,
    );
    let main = await filesystem.read("cmd/server/main.go");
    if (!main.includes("instrument")) {
      main = main.replace(
        `import (`,
        `import (
	"${modulePath}/internal/instrument"`,
      );
      main = main.replace(
        `func main() {`,
        `func main() {
	if err := instrument.Init(); err != nil {
		log.Fatalf("sentry: %v", err)
	}`,
      );
      await filesystem.write("cmd/server/main.go", main);
    }
  }
}
