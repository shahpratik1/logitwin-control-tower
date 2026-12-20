# Build stage
FROM rust:1.75-slim AS builder

WORKDIR /app
RUN apt-get update && apt-get install -y pkg-config libssl-dev && rm -rf /var/lib/apt/lists/*

COPY Cargo.toml ./
COPY src ./src
COPY migrations ./migrations

RUN cargo build --release

# Runtime stage
FROM debian:bookworm-slim

WORKDIR /app
RUN apt-get update && apt-get install -y libssl3 ca-certificates && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/target/release/logitwin-api /app/logitwin-api
COPY --from=builder /app/migrations ./migrations

ENV DATABASE_URL=postgres://logitwin:logitwin@db:5432/logitwin
ENV REDIS_URL=redis://redis:6379
ENV MODE=real
ENV RUST_LOG=info

EXPOSE 8080

CMD ["./logitwin-api"]