# Job tracker

A small app that records where I applied, how each application is going and when to follow up.

**Live demo:** https://gokulk1999.github.io/job-tracker/

![The job tracker with a form on the left and four applications on the right. Overdue follow-ups are listed first.](docs/screenshot.png)

## Why I built it

I used to track my job applications in an Excel sheet, but I stopped updating it. These days I don't really keep track of them. I wanted something quick to fill in that tells me when to follow up.

## What it does

- Add, edit and delete applications, with Undo after deleting
- Show follow-ups that are due today or overdue first
- Filter by status or by follow-ups that are due
- Save everything in the browser, with no account

## Run it locally

### What you need

| Tool | Version | How to check |
| --- | --- | --- |
| Git | 2.20 or later | `git --version` |
| Node.js | 22.12 or later | `node --version` |
| npm | 10 or later, included with Node.js 22 | `npm --version` |
| Browser | Chrome or Edge 111, Firefox 115, Safari 16.4, or later | |

Download Node.js from [nodejs.org](https://nodejs.org/) if you do not have it.

### Steps

1. Download the code and open its folder:

   ```bash
   git clone https://github.com/GokulK1999/job-tracker.git
   cd job-tracker
   ```

2. Install the packages. This needs an internet connection:

   ```bash
   npm install
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open the address shown in the terminal, usually `http://localhost:5173`. You should see "No applications yet".

5. Press Ctrl + C in the terminal to stop it.

### Environment variables

There are none. The app has no server, API or keys.

### Other commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests |
| `npm run build` | Checks the types and builds the site into `dist` |
| `npm run preview` | Serves the built site, after `npm run build` |

## See the empty and failure states

| State | How to reach it |
| --- | --- |
| Nothing saved | Open the app for the first time, or delete every application |
| Nothing matches the filter | Add one application, then choose a status with (0) beside it |
| Invalid form | Press **Add application** with the form empty |
| Saving fails | Run the first command below in the browser console, then add an application. Reload to go back to normal. |
| Damaged data | Run the second command, then reload. This replaces anything you have saved. |

```js
Storage.prototype.setItem = () => { throw new Error("Storage is full"); };
```

```js
localStorage.setItem("job-tracker:applications", "broken");
```

## How it is built

React and TypeScript, built with Vite and tested with Vitest. There is no backend.

| File | Job |
| --- | --- |
| `src/App.tsx` | Loads the saved data and chooses between the tracker and the damaged-data screen |
| `src/Tracker.tsx` | Holds the list, the filter and the application being edited |
| `src/ApplicationForm.tsx` | The form for adding and editing |
| `src/ApplicationList.tsx` | The list and its empty states |
| `src/DamagedData.tsx` | The screen for data that cannot be read |
| `src/validation.ts` | Form rules |
| `src/followUps.ts` | Which follow-ups are due, filtering and sorting |
| `src/storage.ts` | Reads, checks and writes saved data |
| `src/dates.ts` | Today's date and date formatting |

The last four have no React in them, so the rules can be tested without a browser.

## Decisions

- **Browser storage instead of a server.** I am the only user, so accounts and a database would add work without solving the problem. The cost is that the data stays in one browser.
- **Saved data is checked, not trusted.** If it is damaged, the app stops, leaves the data alone and offers a copy to download. Starting with an empty list would overwrite it.
- **Undo instead of "Are you sure?".** Deleting is quick, and a mistake can be reversed.
- **No router or state library.** There is one screen, and React state is enough for it.
- **Dates are stored as text,** such as `2026-12-17`. A follow-up belongs to a day, not a moment, so this avoids time zone mistakes.

## Deployment

Every merge to `main` runs the tests, builds the site and publishes it to GitHub Pages. The steps are in `.github/workflows/deploy.yml`.

To deploy your own copy, choose **GitHub Actions** under **Settings → Pages → Source**.

## Limits

Left out on purpose:

- Accounts and syncing between devices
- Email or phone reminders. You only see a due follow-up when you open the app.
- Importing jobs from LinkedIn or other sites
- Notes, salaries, contacts and attached files

Worth knowing:

- Clearing your browser data deletes your applications. There is no backup or export.
- Undo only restores the last application you deleted, and not after you reload.
- If the app stays open past midnight, due follow-ups update the next time you use it or reload.
- The tests cover the rules, not the screens. I have not tested it with a screen reader.

## AI assistance

I built this with help from an AI assistant.
