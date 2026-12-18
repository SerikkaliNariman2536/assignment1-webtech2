# Assignment 1 — Tasks API

- Full name: Serikkali Nariman
- Group: SE-2536
- Last digit of student ID: 0
- Variant: 0 — Tasks

This JSON API is built with Node.js. Tasks are stored in `data/tasks.json`.

## Run locally

Use Node.js LTS, version 22 or newer.

```bash
npm install
npm start
```

For development with automatic restart, run `npm run dev`.
The default address is `http://localhost:3000`. Set `PORT` to change the port.
In Windows PowerShell, you can use `npm.cmd` in place of `npm`.

## Endpoints

Run the curl examples in Git Bash. For the URLs containing `TASK_ID`,
substitute the ID returned by your `POST` request.

| Method and path | Action | curl example |
| --- | --- | --- |
| `GET /` | Show API information | `curl http://localhost:3000/` |
| `GET /api/tasks` | List tasks, optionally filtered by status | `curl 'http://localhost:3000/api/tasks?status=todo'` |
| `GET /api/tasks/:id` | Get a task | `curl http://localhost:3000/api/tasks/TASK_ID` |
| `POST /api/tasks` | Create a task | `curl -X POST http://localhost:3000/api/tasks -H 'Content-Type: application/json' -d '{"title":"Practice Node.js","status":"todo"}'` |
| `PUT /api/tasks/:id` | Replace a task | `curl -X PUT http://localhost:3000/api/tasks/TASK_ID -H 'Content-Type: application/json' -d '{"title":"Review HTTP","status":"in-progress"}'` |
| `PATCH /api/tasks/:id` | Update selected fields | `curl -X PATCH http://localhost:3000/api/tasks/TASK_ID -H 'Content-Type: application/json' -d '{"status":"done"}'` |
| `DELETE /api/tasks/:id` | Delete a task | `curl -i -X DELETE http://localhost:3000/api/tasks/TASK_ID` |

## Postman

Import `postman/assignment1.postman_collection.json` and start the server.
Run **Create task** before the requests that use `{{taskId}}`.
Run **Delete task** after the lookup and update requests.

## AI usage

I used OpenAI Codex as an assistive tool during this assignment for brainstorming, clarifying HTTP and Node.js concepts, troubleshooting errors, and reviewing code suggestions. All suggestions were critically evaluated, modified, and adapted by me before implementation in VS Code. I independently verified and tested all API endpoints in Postman, and I take full responsibility for the correctness, originality, and quality of the final submission.