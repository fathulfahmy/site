<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Full-stack roadmaps list a lot of topics, but reading a list is not the same as writing the code. It helps to keep small, runnable exercises for each stage in one place.

## What it is

Roadmap.sh Full Stack is a collection of learning notes and code exercises following the roadmap.sh full stack developer path. It is organised into nine numbered topic folders: static site, Node.js, Express, PostgreSQL, REST API, JWT, Redis, Linux and AWS. Each folder has small scripts, SQL files, shell snippets or mini projects for that stage.

## How to use it

Browse the folder for the topic you are studying. Start by opening `1-static-site/1-index.html` in a browser, then run the Node.js examples with the `node` binary:

```bash
node 2-node-js/1-intro.js
```

Later stages build on each other: Express examples live in `3-express-js/`, SQL queries and seed data in `4-postgresql/`, auth examples with JWT in `6-jwt/`, Redis in `7-redis/`, Linux CLI notes in `8-linux/` and AWS setup scripts in `9-aws/`.

## Stack and implementation

The examples are mostly JavaScript and Node.js, with Express for the web server exercises, PostgreSQL for relational queries, and shell/SQL files for the Linux and AWS stages. A few folders carry their own `package.json` and lockfile for the dependencies used in that stage.

## Links

- [Follow the full-stack path](https://fathulfahmy.github.io/roadmapsh-fullstack/)
- [Source on GitHub](https://github.com/fathulfahmy/roadmapsh-fullstack)
