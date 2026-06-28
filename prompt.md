Build a modern full-stack AI productivity web application called **Deadline Demon**.

Goal:
Create an AI-powered productivity assistant that helps users avoid missing deadlines by actively planning, reprioritizing, and reminding them about important tasks. This is NOT a simple todo app. The AI should behave like an accountability partner.

Target users:
Students, professionals, freelancers, and entrepreneurs.

Core Features:

1. Authentication

* Login and signup pages
* Simple email/password authentication
* Persistent user sessions

2. Dashboard
   Create a beautiful responsive dashboard with:

* Total tasks count
* Tasks due today
* Overdue tasks
* Productivity score
* AI risk alert banner for urgent deadlines

3. Task Management
   Users can create tasks with:

* Task title
* Description
* Deadline (date + time)
* Priority (Low / Medium / High)
* Estimated hours required
* Category (Work / Study / Personal / Other)
* Completion status

Allow:

* Create task
* Edit task
* Delete task
* Mark completed

4. AI Planner Agent
   Create an AI assistant chat panel on the right side.

When user adds a task, AI agent should:

* Analyze urgency
* Estimate risk of missing deadline
* Break task into subtasks
* Suggest schedule blocks
* Recommend focus sessions

Example:
Input:
“Complete machine learning assignment by tomorrow 5 PM, needs 6 hours”

Output:
Risk Level: HIGH
Suggested Plan:

* 2 PM–4 PM today: Research
* 7 PM–9 PM today: Coding
* 9 AM–11 AM tomorrow: Testing

5. Smart Priority Engine
   Automatically calculate urgency score using:
   urgency = priority weight + deadline proximity + estimated effort

Show colored badges:

* Green = Safe
* Yellow = Warning
* Red = Critical

6. AI Reminder System
   Generate intelligent reminders:
   Examples:

* “You have only 12 hours left for your assignment.”
* “You missed yesterday’s planned session. Rescheduling now.”

7. Calendar View
   Display tasks in calendar format:

* Daily
* Weekly
* Monthly

8. Analytics Page
   Show charts for:

* Completed tasks
* Missed deadlines
* Productivity trends
* Weekly performance

UI Requirements:

* Dark modern design
* Glassmorphism cards
* Clean animations
* Mobile responsive
* Professional startup-style UI
* Sidebar navigation
* Dashboard cards
* Chat interface similar to modern AI assistants

Tech Stack:
Frontend:

* Next.js
* TypeScript
* Tailwind CSS
* shadcn/ui

Backend:

* FastAPI or Node.js API routes

Database:

* PostgreSQL or Supabase

AI Integration:
Prepare API hooks for Google Gemini API.
Create a backend service function:
generatePlan(taskDetails)

Deployment:
Structure project for deployment on Google Cloud.

Important:
Generate production-quality code with clean folder structure, reusable components, modular architecture, and clear comments.
