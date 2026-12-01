FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
EXPOSE 5173
# --host expõe o servidor Vite em 0.0.0.0 para ser acessível fora do container.
CMD ["npm", "run", "dev", "--", "--host"]
