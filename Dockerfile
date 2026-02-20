# Build stage
FROM node:18-alpine as builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Runtime stage
FROM node:18-alpine

WORKDIR /app

# Install required system packages
RUN apk add --no-cache \
    chromium \
    firefox \
    dumb-init

# Copy node_modules from builder
COPY --from=builder /app/node_modules ./node_modules

# Copy application files
COPY package*.json ./
COPY src ./src
COPY public ./public
COPY server.js ./

# Expose port
EXPOSE 3006

# Health check
HEALTHCHECK --interval=10s --timeout=5s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3006/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start the application
ENTRYPOINT ["/sbin/dumb-init", "--"]
CMD ["npm", "start"]
