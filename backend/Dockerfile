FROM node:22.23.5-alpine
RUN mkdir /app
WORKDIR /app
COPY package*.json ./
RUN npm install -g npm@11
RUN npm install --legacy-peer-deps
COPY . .
CMD ["npm", "run", "dev"]
