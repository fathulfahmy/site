<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Coursework gets scattered across lab machines and folders by the time a semester ends. Keeping exercises and cheatsheets together makes revision and reference much easier.

## What it is

University Courses is a collection of lab exercises, assignments and cheatsheets from university computer science courses. It covers six subject areas: assembly, data structures, object-oriented programming, programming 1 and 2, and web programming.

## How to use it

Browse the folder for your course and open the exercise files. C and C++ examples compile with GCC, for example:

```bash
gcc programming1/week1/l1_print.c -o l1_print
./l1_print
```

Java exercises live under `oop/src/`, assembly labs and cheatsheets under `assembly/`, and data structures labs and cheatsheets under `data_struct/`. Web programming labs are in `web-programming/`. The README links to a guide page for each subject with notes on what is covered.

## Stack and implementation

The repository is a straightforward archive of source files by course: C and C++ for the programming and data structures courses, Java for OOP, assembly for the architecture labs, and HTML, CSS and JavaScript for web programming. There is no build system tying the folders together — each lab is opened or compiled on its own.

## Links

- [Browse the coursework](https://fathulfahmy.github.io/university-courses/)
- [Source on GitHub](https://github.com/fathulfahmy/university-courses)
