# Image for the web UI. Build: docker build -t hiking-ui:dev .
#
# Multi-stage build: stage 1 uses Node to turn our TypeScript/React code into plain static
# files (dist/); stage 2 is a small nginx image that only serves those files.
# Only what is copied into the LAST stage ends up in the image: no Node, no node_modules,
# no source code.

# ---------- Stage 1: build ----------
# Same Node major version as we use locally (nvm).
FROM node:26-alpine AS build

WORKDIR /app

# Dependencies first, our code later (layer caching, like "uv sync" in the catalog):
# this layer is rebuilt only when package.json / package-lock.json change.
# npm ci = install exactly what package-lock.json says (fails if it doesn't match
# package.json), into an empty node_modules. The reproducible variant of "npm install".
COPY package.json package-lock.json ./
RUN npm ci

# Our code (.dockerignore keeps out the laptop's node_modules, dist, .git, .env).
COPY . .

# tsc type-check + Vite production build -> /app/dist (index.html + hashed JS/CSS files)
RUN npm run build

# ---------- Stage 2: serve ----------
# nginx variant that runs as a normal user (uid 101) instead of root, so it listens on
# 8080 (ports below 1024 need root). It already defines the user and the start command.
FROM nginxinc/nginx-unprivileged:1.30-alpine

# Our site config replaces the image's default one.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Take only the built files from stage 1.
COPY --from=build /app/dist /usr/share/nginx/html

# Documentation only (the real mapping is "ports" in Compose or a K8s Service).
EXPOSE 8080
