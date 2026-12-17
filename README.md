# Job tracker

A small app that records where I applied, how each application is going and when to follow up.

## Why I built it

I used to track my job applications in an Excel sheet, but I stopped updating it. These days I don't really keep track of them.

## Run it locally

You need Git, Node.js 22.12 or later, and npm, which comes with Node.js.

```bash
git clone https://github.com/GokulK1999/job-tracker.git
cd job-tracker
npm install
npm run dev
```

Open the address shown in the terminal, usually `http://localhost:5173`.

There are no environment variables.

## Status

Work in progress. You can add, edit, delete and filter applications. They are saved in your browser. Follow-ups that are due today or overdue move to the top.

Run the tests with `npm test`.
