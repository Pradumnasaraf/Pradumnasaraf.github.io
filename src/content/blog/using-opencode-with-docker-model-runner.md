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

OpenCode is a great open source coding agent that runs right in the terminal. But when we use it with cloud models, we can easily run out of tokens, and it becomes quickly expensive as the project becomes more complex. What if we can keep all the good parts about OpenCode, but use the local models instead?

Another reason we want to use the local models is that we have something proprietary or private that we don't want to expose to the cloud models, or we are in flight with no internet connection.

This is where Docker Model Runner is really useful; it helps us run the LLMs very easily locally on our machine, and then we will do some configuration to make it work with OpenCode.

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

### 1. Choosing and pulling a local model

There are a load of LLMs to choose from. I'll go with `ai/qwen3-coder` and `ai/devstral-small-2`, as they are good on the coding side and support large context windows. But you can pick whatever your machine can handle.

You can find all the models here in the [Docker Hub AI catalogue](https://hub.docker.com/u/ai).

To pull the models, execute the commands below. Pull time depends on the size of the model.

```bash
docker model pull ai/qwen3-coder
docker model pull ai/devstral-small-2
```

### 2. Checking the connection

Run the command below to check the model status and the list of models we have:

```bash
docker model status
docker model ls
```

### 3. Testing the endpoint

Before we jump to OpenCode, we should confirm that the API is actually responding. We can `curl` the `/v1/models` endpoint and check that.

```bash
curl http://localhost:12434/v1/models
```

We will get a response with the list of models available through Docker Model Runner.

### 4. Pointing OpenCode at the local endpoint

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

### 5. Using OpenCode

Now, everything is set. Let's run OpenCode. Go to your project directory and execute the command below:

```bash
opencode
```

To select the model, type `/models` inside OpenCode and pick one from the Docker Model Runner provider.

That's about it. OpenCode is now pointing and running against your local model.

### 6. What next?

For big project work, you'll want more headroom and a bigger context. Some models, like `gpt-oss`, come with a smaller context size by default, but we can package them with a bigger one.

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

And this is the game: we keep trying and experimenting with different models and context sizes until we find a perfect model for a task.

That was it. That's how you can run OpenCode completely locally with Docker Model Runner.

Give it a try, and let me know what model works best for you.

As always, I'm glad you made it to the end. Thank you for your support and reading. I regularly share tips on [Twitter](https://x.com/pradumna_saraf). You can connect with me there.
