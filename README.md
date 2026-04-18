# StudentBase — Frontend

React + Vite frontend for the CSV Student Data Management System.

## Setup

```bash
npm install
npm run dev
```

Runs on **http://localhost:1234** — the backend must be running on **http://localhost:8080**.

## Features
- View all student records in a live table
- Add a student manually via form
- Import students via CSV file (drag & drop or browse)
- Export all records to CSV download
- Delete individual records
- Search/filter by name or ID
- Live toast notifications

## CSV Import Format
```
fname,lname,age
Camelia,Chowdhury,21
John,Doe,22
```

## Tech Stack
React 19 · Vite · Lucide React · CSS Variables

## Backend APIs Used
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/students/get_all_students | Fetch all records |
| POST | /api/v1/students/save_student | Add one student |
| POST | /api/v1/students/upload | Bulk CSV upload |
| GET | /api/v1/students/export | Download CSV |
| DELETE | /api/v1/students/delete_student_by_id/{id} | Delete record |
| GET | /api/v1/students/get_student_by_id/{id} | Get by ID |
