# Use the official Node.js image
FROM node:22-alpine

# Set working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json (or yarn.lock) first for caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the app code
COPY . .

# Expose Next.js dev server port
EXPOSE 3000

# Run the Next.js dev server
CMD ["npm", "run", "dev"]
