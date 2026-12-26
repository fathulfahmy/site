## The problem

Running an esports tournament means publishing events, collecting registrations and keeping track of participants. Doing that through forms and spreadsheets quickly gets messy.

## What it is

Event Management System is a web-based esports event management system built with PHP and MySQL. Admins can create, update and delete events, view participants and manage registrations. Visitors can sign up, sign in, edit their profile and register for events, with client-side validation, password visibility toggles and color modes.

## How to use it

1. Import `database/schema.sql` into MySQL. It creates the `esportsdb` database and its seed data.
2. Update the credentials in `php/connect.php` if they differ from the defaults (`root` with an empty password).
3. From the repository root, start PHP's built-in server and open the home page:

```bash
php -S localhost:8000
```

Then visit `http://localhost:8000/php/home/home.php`.

## How it's built

The application is plain PHP with MySQL on the server and HTML, CSS and JavaScript on the client. `php/` is split by feature (`event`, `participant`, `registration`, `profile`, `signin`, `signout`, `navbar`, `home`), with styles in `css/`, scripts in `js/`, images in `assets/` and admin/user screenshots in `docs/`.

## Links

- [View source code](https://github.com/fathulfahmy/event-management-system)
