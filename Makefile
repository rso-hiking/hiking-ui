# Shortcuts for working on the UI. `make help` lists them; `make -n <target>` prints the real
# commands without running them. The commands are explained in README.md.
# The whole system (Docker Compose, kind, AKS) has its own Makefile in ../hiking-platform.

SHELL := /bin/bash
.DEFAULT_GOAL := help

IMAGE := hiking-ui:dev

.PHONY: help
help: ## list all targets
	@# Prints "##@ Section" lines as headings and "target: ## text" lines as the list.
	@awk 'BEGIN {FS = ":.*## "} \
		/^##@/ {printf "\n%s\n", substr($$0, 5)} \
		/^[a-zA-Z0-9_-]+:.*## / {printf "  %-16s %s\n", $$1, $$2}' $(firstword $(MAKEFILE_LIST))

##@ Develop
.PHONY: install dev preview
install: ## install dependencies (once, or after package.json changes)
	npm install
dev: ## dev server with hot reload on http://localhost:5173 (needs the catalog on 8001)
	npm run dev
preview: build ## build, then serve dist/ on http://localhost:4173
	npm run preview

##@ Checks
.PHONY: check lint build
check: lint build helm-lint ## the same checks as CI: run before pushing
lint: ## oxlint
	npm run lint
build: ## type-check (tsc) + production build into dist/
	npm run build

##@ Docker and Helm
.PHONY: docker-build helm-lint helm-template
docker-build: ## build the image hiking-ui:dev (run it with Compose: make up in hiking-platform)
	docker build -t $(IMAGE) .
helm-lint: ## lint the chart with the dev and the prod values (like CI)
	helm lint helm -f helm/values-dev.yaml
	helm lint helm -f helm/values-prod.yaml
helm-template: ## print the final Kubernetes YAML (ENV=dev or ENV=prod)
	helm template ui helm -f helm/values-$(or $(ENV),dev).yaml
