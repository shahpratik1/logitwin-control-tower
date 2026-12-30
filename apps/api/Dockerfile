# Build stage
FROM rust:1-slim-bookworm AS builder

WORKDIR /app
RUN apt-get update && apt-get install -y pkg-config libssl-dev && rm -rf /var/lib/apt/lists/*

COPY Cargo.toml Cargo.lock ./
COPY src ./src
COPY migrations ./migrations

RUN cargo build --release --locked

# Runtime stage
FROM debian:bookworm-slim

WORKDIR /app
RUN apt-get update && apt-get install -y libssl3 ca-certificates && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/target/release/logitwin-api /app/logitwin-api
COPY --from=builder /app/migrations ./migrations

ENV DATABASE_URL=logitwin.db
ENV MODE=real
ENV RUST_LOG=info

EXPOSE 8080

CMD ["./logitwin-api"]