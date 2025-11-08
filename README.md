# NestJS Microservices Architecture

A microservices architecture demonstration using NestJS, implementing authentication strategies, token caching with Redis, and inter-service communication via TCP.

## 📋 Table of Contents

- [Architecture Overview](#architecture-overview)
- [System Components](#system-components)
- [Request Flow](#request-flow)
- [Design Patterns](#design-patterns)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Running the System](#running-the-system)
- [Testing the System](#testing-the-system)
- [Configuration](#configuration)
- [Project Structure](#project-structure)

## 🏗️ Architecture Overview

This microservices system consists of:

1. **Client Application** - Entry point for user requests
2. **Gateway Service** - API gateway that handles authentication and routing
3. **Engine Service** - Processing service that communicates with external services
4. **Dummy Services** - Two mock external services (JWT and Basic Auth)
5. **Redis** - Token cache storage

```
┌─────────┐
│ Client  │
└────┬────┘
     │ TCP
     ▼
┌─────────────────┐
│ Gateway Service │◄────┐
│  (Port 3000/1)  │     │
└────┬────────────┘     │
     │                  │
     │ TCP              │ Redis
     │                  │ (Port 6379)
     ▼                  │
┌─────────────────┐     │
│ Engine Service  │     │
│  (Port 3002)    │     │
└────┬────────────┘     │
     │                  │
     │ HTTP             │
     ▼                  │
┌─────────────┬─────────┴──┐
│ Dummy JWT   │ Dummy Basic │
│ (Port 4001) │ (Port 4002) │
└─────────────┴─────────────┘
```

## 🧩 System Components

### 1. Gateway Service
- **Ports**: HTTP (3000), TCP (3001)
- **Responsibilities**:
  - Receives client requests
  - Implements **Strategy Factory Pattern** for authentication
  - Manages token caching in Redis
  - Intercepts requests to add authentication headers
  - Forwards authenticated requests to Engine Service

### 2. Engine Service
- **Port**: TCP (3002)
- **Responsibilities**:
  - Receives requests from Gateway
  - Uses strategy pattern to call appropriate external service
  - Makes HTTP requests to dummy services with auth headers
  - Returns responses back to Gateway

### 3. Dummy Services

#### Dummy JWT Service (Port 4001)
- Provides JWT-style authentication
- Endpoints:
  - `GET /get-token` - Returns JWT token
  - `GET /users` - Returns user data (requires `Authorization` header)

#### Dummy Basic Service (Port 4002)
- Provides Basic authentication
- Endpoints:
  - `GET /get-token` - Returns Basic auth token
  - `GET /users` - Returns user data (requires `Authorization` header)

### 4. Redis
- **Port**: 6379
- **Purpose**: Token caching
- Stores tokens with TTL (default: 3600 seconds)
- Key format: `token:{serviceName}`

## 🔄 Request Flow

### Complete Request Journey

1. **Client Request**
   ```
   Client → Gateway (HTTP/TCP) with serviceName
   ```

2. **Gateway Interceptor (AuthInterceptor)**
   - Extracts `serviceName` from request
   - Validates service configuration
   - Checks Redis for cached token
   - If no token exists:
     - Uses **Strategy Factory** to get appropriate strategy (JWT/Basic)
     - Calls dummy service `/get-token` endpoint
     - Stores token in Redis
   - Creates auth header object with appropriate header name
   - Attaches `authHeader` and `serviceConfig` to request

3. **Gateway Service**
   - Receives request with auth headers
   - Forwards to Engine Service via TCP with:
     - `serviceName`
     - `authHeader` (object with header name and value)
     - `serviceConfig`

4. **Engine Service**
   - Receives request from Gateway
   - Uses **Strategy Factory** to get appropriate HTTP strategy
   - Makes HTTP request to dummy service with auth headers
   - Returns response to Gateway

5. **Gateway Response**
   - Returns data to Client

6. **Token Refresh (on 401)**
   - If Engine receives 401, Gateway interceptor catches it
   - Refreshes token automatically
   - Retries request with new token

## 🎨 Design Patterns

### Strategy Factory Pattern

The system uses the **Strategy Factory Pattern** in two places:

#### 1. Gateway - Auth Strategy Factory
Located in `server/apps/gateway/src/auth/auth-strategy.factory.ts`

```typescript
AuthStrategyFactory
  ├── JwtAuthStrategy - Handles JWT authentication
  └── BasicStrategy - Handles Basic authentication
```

**Purpose**: Selects the appropriate authentication strategy based on service configuration.

#### 2. Engine - HTTP Strategy Factory
Located in `server/apps/engine/src/strategies/strategy.factory.ts`

```typescript
StrategyFactory
  ├── JwtStrategyService - Makes HTTP calls to JWT service
  └── BasicStrategyService - Makes HTTP calls to Basic service
```

**Purpose**: Selects the appropriate HTTP client strategy for calling external services.

### Benefits
- **Extensibility**: Easy to add new auth types (OAuth, API Key, etc.)
- **Separation of Concerns**: Each strategy handles one authentication method
- **Testability**: Strategies can be tested independently
- **Maintainability**: Changes to one auth type don't affect others

## 📦 Prerequisites

- **Node.js** (v18 or higher)
- **pnpm** (or npm/yarn)
- **Redis** (running locally or via Docker)
- **Docker** (optional, for containerized setup)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd nest-microservices
```

### 2. Install Dependencies

```bash
# Install server dependencies
cd server
pnpm install

# Install dummy services dependencies
cd ../dummy-servers
pnpm install

# Install client dependencies (if needed)
cd ../client
pnpm install
```

### 3. Start Redis

**Option A: Using Docker**
```bash
docker run -d -p 6379:6379 --name redis redis:7
```

**Option B: Using Docker Compose (includes all services)**
```bash
cd server
docker-compose up -d redis
```

**Option C: Local Redis**
```bash
# Install Redis locally and start it
redis-server
```

### 4. Start Dummy Services

In separate terminals:

```bash
# Terminal 1 - JWT Service
cd dummy-servers/dummy-jwt
pnpm start
# Should see: ✅ Dummy JWT service running on port 4001

# Terminal 2 - Basic Service
cd dummy-servers/dummy-basic
pnpm start
# Should see: ✅ Dummy Basic service running on port 4002
```

## 🏃 Running the System

### Development Mode

**Option 1: Run All Services Together**
```bash
cd server
pnpm run start:dev:all
```

This starts both Gateway and Engine services concurrently.

**Option 2: Run Services Separately**

```bash
# Terminal 1 - Gateway
cd server
pnpm run start:dev:gateway

# Terminal 2 - Engine
cd server
pnpm run start:dev:engine
```

### Production Mode (Docker)

```bash
cd server
docker-compose up --build
```

This will start:
- Redis (port 6379)
- Engine Service (port 3002)
- Gateway Service (ports 3000, 3001)

## 🧪 Testing the System

### 1. Test JWT Service

```bash
# Using curl
curl -X POST http://localhost:3001 \
  -H "Content-Type: application/json" \
  -d '{"pattern": "get_users", "data": {"serviceName": "jwt-service"}}'

# Or using TCP client
# Send message pattern: "get_users"
# Payload: {"serviceName": "jwt-service"}
```

**Expected Response:**
```json
{
  "service": "JWT Service",
  "users": ["Alice", "Bob"]
}
```

### 2. Test Basic Service

```bash
curl -X POST http://localhost:3001 \
  -H "Content-Type: application/json" \
  -d '{"pattern": "get_users", "data": {"serviceName": "basic-service"}}'
```

**Expected Response:**
```json
{
  "service": "Basic Service",
  "users": ["Charlie", "David"]
}
```

### 3. Check Token Cache

```bash
# Connect to Redis
redis-cli

# Check cached tokens
KEYS token:*

# Get specific token
GET token:jwt-service
GET token:basic-service
```

### 4. Test Token Refresh

1. Delete token from Redis: `DEL token:jwt-service`
2. Make a request - token will be automatically fetched and cached
3. Make another request - should use cached token

## ⚙️ Configuration

### Environment Variables

#### Gateway Service
```bash
GATEWAY_HTTP_PORT=3000          # HTTP server port
GATEWAY_TCP_PORT=3001          # TCP microservice port
ENGINE_HOST=localhost           # Engine service host
ENGINE_PORT=3002               # Engine service port
REDIS_HOST=localhost           # Redis host
REDIS_PORT=6379                # Redis port
JWT_SECRET=your-secret-key      # JWT secret (for Passport)
JWT_SERVICE_HOST=localhost     # Dummy JWT service host
BASIC_SERVICE_HOST=localhost   # Dummy Basic service host
```

#### Engine Service
```bash
ENGINE_PORT=3002               # TCP microservice port
REDIS_HOST=localhost           # Redis host
REDIS_PORT=6379                # Redis port
JWT_SERVICE_HOST=localhost     # Dummy JWT service host
BASIC_SERVICE_HOST=localhost   # Dummy Basic service host
```

#### Dummy Services
```bash
# JWT Service
PORT=4001

# Basic Service
PORT=4002
```

### Service Configuration

Service configurations are defined in `server/shared/config/service.config.ts`:

```typescript
{
  name: ServiceName.JWT_SERVICE,
  baseUrl: 'http://localhost:4001',
  authType: AuthType.JWT,
  tokenEndpoint: '/get-token',
  authHeaderName: 'Authorization'
}
```

## 📁 Project Structure

```
nest-microservices/
├── client/                    # Client application
├── dummy-servers/             # Mock external services
│   ├── dummy-jwt/            # JWT authentication service
│   └── dummy-basic/           # Basic authentication service
└── server/                    # Main server application
    ├── apps/
    │   ├── gateway/          # Gateway microservice
    │   │   ├── src/
    │   │   │   ├── auth/     # Authentication module
    │   │   │   │   ├── auth-strategy.factory.ts
    │   │   │   │   ├── auth.service.ts
    │   │   │   │   └── strategies/
    │   │   │   │       ├── jwt-auth.strategy.ts
    │   │   │   │       └── basic.strategy.ts
    │   │   │   ├── interceptors/
    │   │   │   │   └── auth-interceptor.ts
    │   │   │   ├── token/    # Token management
    │   │   │   │   └── token.service.ts (Redis)
    │   │   │   └── gateway.service.ts
    │   │   └── main.ts
    │   └── engine/           # Engine microservice
    │       ├── src/
    │       │   ├── strategies/
    │       │   │   ├── strategy.factory.ts
    │       │   │   ├── jwt-strategy.service.ts
    │       │   │   └── basic-strategy.service.ts
    │       │   └── engine.service.ts
    │       └── main.ts
    └── shared/                # Shared code
        └── config/
            └── service.config.ts
```

## 🔑 Key Features

### 1. Token Caching with Redis
- Tokens are cached in Redis to avoid repeated authentication requests
- Default TTL: 3600 seconds (1 hour)
- Automatic token refresh on 401 errors

### 2. Flexible Authentication Headers
- Each service can use different header names (e.g., `Authorization`, `X-API-Key`)
- Configurable via `authHeaderName` in service config
- Default: `Authorization`

### 3. Interceptor-Based Authentication
- `AuthInterceptor` automatically handles authentication
- Validates service configuration
- Manages token lifecycle
- Handles token refresh on failures

### 4. Shared Configuration
- Service configurations are shared between Gateway and Engine
- Single source of truth in `server/shared/config/`
- Easy to add new services

## 🐛 Troubleshooting

### Redis Connection Issues
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# Check Redis logs
docker logs nest-microservices-redis
```

### Service Not Found
- Verify dummy services are running on ports 4001 and 4002
- Check service configuration in `server/shared/config/service.config.ts`

### Token Not Cached
- Check Redis connection
- Verify `REDIS_HOST` and `REDIS_PORT` environment variables
- Check Redis logs for errors

### 401 Unauthorized
- Token might be expired - interceptor will auto-refresh
- Verify dummy service is running
- Check auth header format matches service expectations

## 📝 Notes

- The system uses **TCP** for inter-service communication (Gateway ↔ Engine)
- The system uses **HTTP** for external service calls (Engine ↔ Dummy Services)
- Tokens are stored in Redis with service name as key prefix
- All authentication logic is centralized in the Gateway's AuthInterceptor
- The Engine service is stateless and only processes requests

## 🔄 Future Enhancements

- [ ] Add OAuth2 authentication strategy
- [ ] Implement API key authentication
- [ ] Add request/response logging
- [ ] Implement circuit breaker pattern
- [ ] Add metrics and monitoring
- [ ] Implement rate limiting
- [ ] Add distributed tracing

## 📄 License

This project is for demonstration purposes.

