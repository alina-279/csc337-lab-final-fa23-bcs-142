# Rendering decisions

Variant 0: A = lab equipment, B = loan (called "booking" in the interface).

| Page | Strategy | Reason |
|---|---|---|
| `/` | **SSG** (`force-static`) | The text is the same for everyone and only changes with a new deployment, so it is built once and served from the CDN. |
| `/resources` | **SSR** (`force-dynamic`, fetch with `no-store`) | The result depends on `?q=` and `?page=`, and students use the list to see what is free right now. A cached copy could show units that are already taken. |
| `/resources/[id]` | **ISR** (`revalidate = 60`) | Name, description and location rarely change, so a cached page is fast and saves API calls. Availability may be up to 60 seconds old. Creating a booking or changing its status in this app also calls `revalidatePath`, which refreshes the page at once. The API checks the units again when a booking is made, so an old number can never cause overbooking. |
| `/dashboard` | **Client Component** in a static shell, data from TanStack Query | The page is interactive: it has a form, an optimistic update, a rollback, and loading and error states. The data is private to one user, so it is fetched in the browser and not cached on the server. |
| `/staff` | **SSR** (`force-dynamic`, fetch with `no-store`) | The data is private and must be current. Rendering on the server lets the page check the staff role again before it loads anything. Only the table with its buttons is a Client Component. |
| `/login` | **SSG** with a Client Component form | The page has no data of its own. Only the form needs JavaScript in the browser. |
| `/forbidden` and the 404 pages | **SSG**, except the equipment 404, which follows the ISR route | Fixed text. An unknown equipment id returns a real 404 status with its own page. |

## Other choices

- **Server Components by default.** `"use client"` is used only for forms, TanStack Query, the session provider and the navigation bar. The navigation bar reads the session in the browser because reading cookies in the root layout would make every page dynamic, and SSG and ISR would be lost.
- **The browser never calls the booking API directly.** It calls Route Handlers in this app, which add the access token on the server. The token stays in NextAuth's encrypted, httpOnly cookie, and the session sent to the browser contains only the user's name, id and role.
- **The staff role is checked in three places:** the middleware (redirect), the `/staff` page and `/api/staff/*` handlers (server check), and the API itself.
- **The middleware runs on the Node.js runtime** because pino needs Node.js.
