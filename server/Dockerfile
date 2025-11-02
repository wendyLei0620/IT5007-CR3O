FROM node:18-alpine

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

RUN mkdir -p /usr/src/app/uploads && chown -R node:node /usr/src/app/uploads

ENV NODE_ENV=production
EXPOSE 4000

USER node

CMD ["node", "dist/index.js"]