FROM node:20-alpine
RUN npm install -g live-server
WORKDIR /app    
EXPOSE 8080
CMD ["live-server", "--host=0.0.0.0", "--port=8080", "--no-browser"]