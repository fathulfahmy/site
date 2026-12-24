<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Starting a new repository with issue templates, a pull request template, contributing guide, security policy and code of conduct means copying the same files every time — or forgetting half of them.

## What it is

GitHub Template is a repository template that ships those community health files ready to customise. It includes bug report and feature request issue forms, a pull request template, a contributing guide, a code of conduct, a security policy, `.editorconfig`, funding configuration and GitHub Actions workflows for CI, release and stale-issue handling.

## How to use it

Click **Use this template on GitHub** to create a new repository, or clone the repo and replace the `changethis_*` tokens. The README opens with a list of those tokens — project name, description, repository owner and name, author details, contact emails, discussion and social links, quick start steps, feature bullets, docs URL and license name. Search and replace each token, then update the README sections and you have a consistent starting point.

## Stack and implementation

Everything is configuration and Markdown: `.github/` holds the issue forms (`ISSUE_TEMPLATE/bug-report.yml`, `feature-request.yml`, `config.yml`), `pull_request_template.md`, `FUNDING.yml` and the `workflows/` definitions. `.editorconfig` sets shared editor rules. The template is intentionally tool-agnostic; the tokens let it fit any language or framework.

## Links

- [Use this template on GitHub](https://github.com/fathulfahmy/github-template)
- [Source on GitHub](https://github.com/fathulfahmy/github-template)
