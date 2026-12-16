# LostLink – Smart Lost & Found Platform

Web Frameworks semester project (MERN stack).

## Live links
- Front end: https://lostlink-web-livid.vercel.app
- API: https://lostlink-opal.vercel.app

## Demo logins
| Role | Email | Password |
| --- | --- | --- |
| User | demo@lostlink.com | Demo1234 |
| Admin | admin@lostlink.com | Admin1234 |

## Team
| Name | Part |
| --- | --- |
| Aqsa Rasool | Users, authentication, repo, deployment |
| Ayesha Arshad | Lost and found items, search |
| Sheza Rehan | Claims, matching, status tracking |
| Malaika Khan Baloch | Admin, messaging, UI |

## Tech stack
MongoDB Atlas, Express, React (Vite), Node.js. Front end and API deployed on Vercel (approved by our instructor), database on MongoDB Atlas.

## Run locally
1. `cd server`, copy `.env.example` to `.env`, fill in values, `npm install`, `npm run dev`
2. `cd client`, create `.env` with `VITE_API_URL=http://localhost:5000/api`, `npm install`, `npm run dev`