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

OpenCode is an open source AI coding agent that runs in the terminal, and the best part is that we are not locked to a single provider. We can bring any model we want, and that includes the local ones.

With Docker Model Runner, we can run the LLMs locally on our machine and connect OpenCode to it. So no API keys, no burning through tokens, and the code stays on our machine. In this blog, we will see how to set it up.

## Prerequisites

*   Docker Desktop or Docker Engine installed
*   Docker Model Runner enabled
*   [OpenCode](https://opencode.ai/docs) installed

## Getting Started

### Enabling the TCP access

OpenCode will talk to Docker Model Runner over TCP, so we need to enable it first. If you are on Docker Desktop, head over to **Settings > AI** and enable the TCP access.

Or, you can do it from the terminal by executing the command below:

```bash
docker desktop enable model-runner --tcp 12434
```

### Pulling the models

Now, let's pull some models. I will be using `ai/qwen3-coder` and `ai/devstral-small-2`, as both are good for coding and support a large context window. You can pick any other model from the [Docker Hub AI catalogue](https://hub.docker.com/u/ai), depending on what your machine can handle.

```bash
docker model pull ai/qwen3-coder
docker model pull ai/devstral-small-2
```

It will take some time to pull, depending on the model size and your internet speed.

Once it's done, execute the below command to see all the models we have:

```bash
docker model ls
```

To make sure the API is responding, we can also hit the `/v1/models` endpoint. It will return the same models in JSON format.

```bash
curl http://localhost:12434/v1/models
```

### Configuring OpenCode

Now we need to tell OpenCode about Docker Model Runner. For that, we have to add it as a provider in the `opencode.json` file.

Create an `opencode.json` file in the root of your project and paste the code below:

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

Here, `baseURL` is the Docker Model Runner endpoint, and under `models`, we have listed the models we pulled above. If you pulled a different model, make sure to change the name here.

This will only work for that particular project. If you want to have it for all the projects, add the same config to `~/.config/opencode/opencode.json`.

### Running OpenCode

Now everything is set. Let's go to the project directory and run OpenCode:

```bash
opencode
```

Once it opens, type `/models`, and you will see our models under Docker Model Runner. Select the one you want to use, and you can start giving it prompts.

### Increasing the context window

OpenCode reads a lot of files, so for a big project, we need a bigger context window. Models like `gpt-oss` come with a smaller one by default, but we can package the model again with a bigger size.

To do that, execute the commands below:

```bash
docker model pull ai/gpt-oss
docker model package --from ai/gpt-oss --context-size 128000 gpt-oss:128k
```

Then add it under `models` in the `opencode.json` file, just like we did above:

```json
"gpt-oss:128k": {
  "name": "gpt-oss:128k"
}
```

A bigger context window also needs more memory, so choose the size depending on your machine.

That was it. That's how you can run OpenCode locally with Docker Model Runner.

As always, I'm glad you made it to the end. Thank you for your support and reading. I regularly share tips on [Twitter](https://x.com/pradumna_saraf). You can connect with me there.
