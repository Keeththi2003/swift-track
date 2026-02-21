FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

# Dev mode command
CMD ["npm", "run", "dev", "--", "--host"]