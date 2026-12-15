---
title: 'Using OpenCode with Docker Model Runner'
excerpt: 'Configure OpenCode to use Docker Model Runner so you can code with local models. Pull a model, set up opencode.json, and start coding.'
date: '2026-03-27'
author: 'Pradumna Saraf'
category: 'ai'
tags: ['ai', 'docker', 'llm']
thumbnail: '/blog-images/using-opencode-with-docker-model-runner/thumbnail.png'
draft: false
---

In this blog, we will see how to connect OpenCode to Docker Model Runner so OpenCode can use local models for coding tasks. We'll configure an `opencode.json` file, verify the API endpoint, and run OpenCode against models served from our local Docker environment.

Unlike the [OpenCode sandbox guide](https://docs.docker.com/ai/sandboxes/agents/opencode/), here we focus on using OpenCode as a local coding tool backed by Docker Model Runner, rather than running OpenCode in a containerized sandbox.

> I originally wrote this guide for the official [Docker docs](https://github.com/docker/docs/pull/24459). It's no longer available there, so I'm sharing it here.

## Prerequisites

Before we begin, make sure you have:

*   [Docker Desktop](https://docs.docker.com/get-started/get-docker/) or Docker Engine installed.
*   [Docker Model Runner](https://docs.docker.com/ai/model-runner/get-started/) enabled.
*   [OpenCode](https://opencode.ai/docs) installed.

If you're on Docker Desktop, head over to **Settings > AI** and enable TCP access for Model Runner.

Or, if you prefer the terminal:

```bash
docker desktop enable model-runner --tcp 12434
```

## Getting Started

### 1. Pulling a coding model

Pull one or more models before configuring OpenCode:

```bash
docker model pull ai/qwen3-coder
docker model pull ai/devstral-small-2
```

These models are a good fit for coding workflows because they support large context windows.

### 2. Creating an OpenCode configuration

OpenCode reads configuration from either of these locations:

*   `~/.config/opencode/opencode.json` for a global setup.
*   `opencode.json` in your project root for a project-specific setup.

Project-level configuration overrides the global file.

Add a provider that points to Docker Model Runner:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "dmr": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "Docker Model Runner",
      "options": {
        "baseURL": "http://localhost:12434/v1"
      },
      "models": {
        "qwen3-coder": {
          "name": "ai/qwen3-coder"
        },
        "devstral-small-2": {
          "name": "ai/devstral-small-2"
        }
      }
    }
  }
}
```

This configuration adds Docker Model Runner as an OpenCode provider and exposes two local models.

If your setup expects the older OpenAI-compatible path, use `http://localhost:12434/engines/v1` instead.

### 3. Verifying the endpoint

Check that Docker Model Runner is reachable before you open OpenCode:

```bash
curl http://localhost:12434/v1/models
```

If you use the older path, run:

```bash
curl http://localhost:12434/engines/v1/models
```

The response should list the models available through Docker Model Runner.

### 4. Starting OpenCode

From your project directory, run:

```bash
opencode
```

To switch models from the TUI, run:

```bash
/models
```

Then select the model from the `dmr` provider.

### 5. Packaging `gpt-oss` with a larger context window

This step is optional. Use it if you need a larger context window for repository-scale tasks.

`gpt-oss` defaults to a smaller context window than coding-focused models. If you want to use it for repository-scale tasks, package a larger variant:

```bash
docker model pull ai/gpt-oss
docker model package --from ai/gpt-oss --context-size 128000 gpt-oss:128k
```

Then add it to your OpenCode configuration:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "dmr": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "Docker Model Runner",
      "options": {
        "baseURL": "http://localhost:12434/v1"
      },
      "models": {
        "gpt-oss:128k": {
          "name": "gpt-oss:128k"
        }
      }
    }
  }
}
```

## Troubleshooting

If OpenCode can't connect, check the Docker Model Runner status:

```bash
docker model status
```

If OpenCode does not show your model, list the local models:

```bash
docker model ls
```

If the model is missing, pull it first and confirm the model name in `opencode.json` matches the local model you want to use.

## What next?

To learn more, check out the [Docker Model Runner overview](https://docs.docker.com/ai/model-runner/), the [API reference](https://docs.docker.com/ai/model-runner/api-reference/), and the [IDE and tool integrations](https://docs.docker.com/ai/model-runner/ide-integrations/). If you use Claude Code, I also wrote about [using Claude Code with Docker Model Runner](/blog/using-claude-code-with-docker-model-runner).

As always, I'm glad you made it to the end. Thank you for your support and reading. I regularly share tips on [Twitter](https://x.com/pradumna_saraf). You can connect with me there.
