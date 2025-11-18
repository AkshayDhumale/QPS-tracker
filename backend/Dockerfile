# Backend Development
FROM node:20-alpine

WORKDIR /app

# Install curl for healthcheck
RUN apk add --no-cache curl

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy source code and prisma
COPY src ./src
COPY tsconfig.json ./
COPY prisma ./prisma
COPY start.sh ./start.sh

# Make script executable
RUN chmod +x ./start.sh

EXPOSE 3000

CMD ["./start.sh"]
