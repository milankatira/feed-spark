# Feed Spark

## Project Overview

Here are the key diagrams that explain the system architecture and workflow:

### Schema Diagram
![Schema Diagram](/diagram/schema-diagram.svg)

### Flow Diagram
![Flow Diagram](/diagram/flow-diagram.svg)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Widget script

The script people add to their site lives in `widget`. It has its own packages,
because it ships React 18 and the app uses React 19. `yarn build` also builds
it, to `public/widget.umd.js`, so each deploy serves it at
`https://feed-spark.milankatira.com/widget.umd.js`.

```bash
yarn dev:widget    # work on the widget alone (it uses the live API)
yarn build:widget  # build the script, so `yarn dev` can serve it
```

To use another API, set `VITE_API_URL`, for example
`VITE_API_URL=http://localhost:3000/api`.

## Widget API (Go)

`GET /api/feedback/:id` and `POST /api/submit` are written in Go, in `goapi`.
On Vercel they run as one function, `api/widget.go`. Locally, start them next to
the app:

```bash
yarn dev:api   # Go, on port 8080
yarn dev       # Next.js, which passes those two routes on to Go
go test ./...  # tests
```
