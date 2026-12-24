<!-- REVIEW(copy): drafted from repository README and GitHub metadata; review before publishing. -->

## The problem

Mosque administrators often track donations, spending, supplies and appliances in spreadsheets or paper records. That makes it hard to see a financial overview or hand over accurate reports.

## What it is

Urus Masjid is a mosque management system built with Laravel, Filament and Livewire. Its admin panel manages donations, spendings, supplies, appliances, galleries and mosque profiles, with Excel exports for records. Dashboard widgets summarise mosque finances, and public Livewire pages — home, display and report — show information in Malay, with an activity log and media library behind the scenes.

## How to use it

The project uses Composer scripts to set up and run the app:

```bash
composer setup
composer dev
```

`composer setup` installs dependencies, creates `.env`, runs migrations and builds frontend assets. `composer dev` starts the server, queue worker, logs and Vite together.

## Stack and implementation

The backend is Laravel with Filament 5 for the admin resources and Livewire 4 for the public pages, plus `spatie/laravel-activitylog`, `spatie/laravel-medialibrary` and `spatie/eloquent-sortable`. Tests use Pest/PHPUnit.

## Links

- [Source on GitHub](https://github.com/fathulfahmy/urusmasjid)
