FROM node:20-alpine

WORKDIR /app

# Install dependencies first (better caching)
COPY package*.json ./
RUN npm install

# We DO NOT copy source here
# Because we will mount it via volumes

CMD ["npm", "run", "start:dev"]