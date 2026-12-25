<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

A research organisation's website needs more than pages: blog posts, projects, workshops, researchers, collaborators and sponsors all change regularly, and contact enquiries need somewhere to land. Editing templates for every update does not scale.

## What it is

Corporate Website CMS is a Laravel and Filament content management system for a corporate research website. The Filament admin panel manages blogs, projects, workshops, researchers, collaborators, sponsors and the contact inbox from one dashboard. Public Livewire pages present the home, about, blog, projects, workshops, researchers, collaborators, sponsors and contact sections, and contact form submissions are stored in the panel with a notification email.

## How to use it

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
# Configure your MySQL database in .env
php artisan migrate --seed
php artisan make:filament-user
npm run build
php artisan serve
```

Sign in to the admin panel at `http://127.0.0.1:8000/admin`.

## Stack and implementation

The backend is Laravel with Filament for administration and Livewire for the public pages. The frontend is built with Vite and configured with PostCSS/Tailwind, and the test suite uses Pest/PHPUnit under `tests/`.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/corporate-website-cms)
