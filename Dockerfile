# Use the official Node.js image
FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm install --production

# Bundle app source
COPY . .

# Securely handle environment variables (PORT should be handled by Cloud Run)
ENV PORT=8080
EXPOSE 8080

# Start the application
CMD [ "npm", "start" ]
