---
title: 'Using OpenCode with Docker Model Runner'
excerpt: 'Run OpenCode with local LLMs using Docker Model Runner. Keep your code private, work offline, and avoid burning through tokens.'
date: '2026-03-27'
author: 'Pradumna Saraf'
category: 'ai'
tags: ['ai', 'docker']
thumbnail: '/blog-images/using-opencode-with-docker-model-runner/thumbnail.png'
draft: false
---

Yes, you can run OpenCode completely locally, without paying for tokens or sending your code to a cloud model. OpenCode is an open source AI coding agent for the terminal, and it lets us bring our own models.

With Docker Model Runner, we can run the LLMs on our machine, and then connect OpenCode to it with a small config file. Let's see how to do it.

## Prerequisites

Before we begin, make sure you have:

*   Docker Desktop or Docker Engine installed.
*   Docker Model Runner enabled.
*   OpenCode is installed and ready to go.

If you're on Docker Desktop, head over to **Settings > AI** and enable TCP access for Model Runner.

Or, if you prefer the terminal:

```bash
docker desktop enable model-runner --tcp 12434
```

## Getting Started

### Choosing and pulling a local model

There are a load of LLMs to choose from. I'll go with `ai/qwen3-coder` and `ai/devstral-small-2`, as they are good on the coding side and support large context windows. But you can pick whatever your machine can handle.

You can find all the models here in the [Docker Hub AI catalogue](https://hub.docker.com/u/ai).

To pull the models, execute the commands below. Pull time depends on the size of the model.

```bash
docker model pull ai/qwen3-coder
docker model pull ai/devstral-small-2
```

### Checking the connection

Run the command below to check the model status and the list of models we have:

```bash
docker model status
docker model ls
```

### Testing the endpoint

Before we jump to OpenCode, we should confirm that the API is actually responding. We can `curl` the `/v1/models` endpoint and check that.

```bash
curl http://localhost:12434/v1/models
```

We will get a response with the list of models available through Docker Model Runner.

### Pointing OpenCode at the local endpoint

It is very simple. We just need to tell OpenCode to use the local API. We can do it by adding Docker Model Runner as a provider in the `opencode.json` file.

We can keep this file in two places:

*   `~/.config/opencode/opencode.json` to use it in every project.
*   `opencode.json` in the project root to use it only for that project.

If you have both, the project one overrides the global one.

Add the below config to the file:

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

Make sure the model names match the ones you pulled.

### Using OpenCode

Now, everything is set. Let's run OpenCode. Go to your project directory and execute the command below:

```bash
opencode
```

To select the model, type `/models` inside OpenCode and pick one from the Docker Model Runner provider.

That's about it. OpenCode is now pointing and running against your local model.

### Using a bigger context window

For big projects, we need a bigger context window, as OpenCode reads a lot of files. Some models, like `gpt-oss`, come with a smaller context size by default, but we can package them with a bigger one.

For example, to package `gpt-oss` with a 128k context window:

```bash
docker model pull ai/gpt-oss
docker model package --from ai/gpt-oss --context-size 128000 gpt-oss:128k
```

Then add the new variant under `models` in your `opencode.json`:

```json
"gpt-oss:128k": {
  "name": "gpt-oss:128k"
}
```

That was it. That's how you can run OpenCode completely locally with Docker Model Runner.

As always, I'm glad you made it to the end. Thank you for your support and reading. I regularly share tips on [Twitter](https://x.com/pradumna_saraf). You can connect with me there.
