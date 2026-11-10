FROM  node:22-alpine

WORKDIR /app

RUN npm install
COPY package*.json ./

RUN npm ci

COPY . .

EXPOSE 8787

CMD ["npm", "run", "dev", "--", "--ip", "0.0.0.0"]
