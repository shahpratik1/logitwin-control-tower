.PHONY: help run test lint build demo clean

# Default target
help: ## Show this help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

run: ## Start the full stack locally (API + frontend)
	@echo "🚀 Starting LogiTwin Control Tower..."
	@cd apps/api && DATABASE_URL=logitwin-demo.db MODE=simulation cargo run & \
	  cd apps/web && npm run dev

run-api: ## Start only the Rust API backend
	@cd apps/api && DATABASE_URL=logitwin-demo.db MODE=simulation cargo run

run-web: ## Start only the Next.js frontend
	@cd apps/web && npm run dev

test: ## Run all tests (Rust + frontend build)
	@echo "🧪 Running Rust tests..."
	@cd apps/api && cargo test
	@echo "🧪 Running frontend build check..."
	@cd apps/web && npm run build

lint: ## Run linters (clippy + next lint)
	@echo "🔍 Running clippy..."
	@cd apps/api && cargo clippy --all-targets -- -D warnings
	@echo "🔍 Running ESLint..."
	@cd apps/web && npm run lint

fmt: ## Format code (rustfmt + prettier)
	@cd apps/api && cargo fmt
	@cd apps/web && npx prettier --write "app/**/*.{ts,tsx}"

build: ## Build everything for production
	@echo "🏗️  Building Rust backend..."
	@cd apps/api && cargo build --release
	@echo "🏗️  Building Next.js frontend..."
	@cd apps/web && npm run build

demo: ## Run demo mode (simulation enabled)
	@echo "🧬 Starting in Digital Twin mode..."
	@cd apps/api && DATABASE_URL=logitwin-demo.db MODE=simulation cargo run &
	@cd apps/web && npm run dev

docker-up: ## Start with Docker Compose
	docker-compose up -d
	@echo "✅ API running at http://localhost:8080"
	@echo "✅ Frontend: cd apps/web && npm run dev"

docker-down: ## Stop Docker Compose
	docker-compose down

seed: ## Seed simulation data into the database
	@cd apps/api && DATABASE_URL=logitwin-demo.db MODE=simulation cargo run

clean: ## Clean build artifacts
	@cd apps/api && cargo clean
	@cd apps/web && rm -rf .next node_modules
	@rm -f logitwin.db