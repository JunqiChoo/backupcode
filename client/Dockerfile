# client/Dockerfile
FROM node:18-bullseye

WORKDIR /app

# Copy only the necessary files first
COPY client/package*.json ./

# Install without optional deps and avoid native Rollup issues
RUN npm install --omit=optional

# Copy the full source now
COPY client .

# Build for production
RUN npm run build

# Install serve to serve the built app
RUN npm install -g serve

EXPOSE 5173
CMD ["serve", "-s", "dist"]
