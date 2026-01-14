Smart Issue Board
Project Overview

The Smart Issue Board is a web-based internal issue tracking application designed to help teams manage issues efficiently.
It allows users to create, track, filter, and manage issues with smart validations to avoid duplicates and enforce a structured workflow.

The project emphasizes practical problem-solving, clean architecture, and production-ready usability without unnecessary complexity.

Tech Stack
Frontend

React (Vite)

Fast development and build time

Component-based architecture

Easy integration with Firebase

Well-supported and production-ready

Backend / Database

Firebase Firestore

NoSQL, real-time database

Scalable and suitable for issue tracking

Eliminates the need for a custom backend server

Authentication

Firebase Authentication (Email/Password)

Secure and reliable

Handles session management

Hosting

Vercel

Optimized for React applications

Simple CI/CD through GitHub integration

Code Hosting

GitHub (Public Repository)

Firestore Data Structure

Firestore is a schema-less NoSQL database, so the data structure is defined by the documents written from the application.

Collection: issues

Each issue document contains:

{
"title": "string",
"description": "string",
"priority": "Low | Medium | High",
"status": "Open | In Progress | Done",
"assignedTo": "string (email)",
"createdBy": "string (email)",
"createdAt": "timestamp",
"comments": [
{
"text": "string",
"author": "string",
"createdAt": "timestamp"
}
],
"dueDate": "timestamp | null"
}

Design Decisions

Flat structure for efficient querying

Avoids deeply nested documents

Easy to extend with additional fields

Authentication

Users can sign up and log in using email and password

The logged-in user’s email is displayed on the dashboard

Authentication state is managed using Firebase Auth listeners

Core Features
Create Issue

Each issue includes:

Title

Description

Priority

Status (default: Open)

Assigned To

Created Time (automatically generated)

Created By (logged-in user)

Issue List

Displays all issues

Sorted by newest first

Card-based layout

Real-time updates from Firestore

Filters

Filter issues by status

Filter issues by priority

Filters can be combined

Implemented on the frontend to keep Firestore queries simple

Status Workflow Rule

Issues cannot move directly from Open to Done

Allowed workflow:

Open -> In Progress -> Done

A friendly message is shown when the rule is violated

Similar Issue Detection

When creating an issue:

The system checks recent issues for similar titles

Lightweight keyword-based matching is used

If a similar issue is found, the user is warned and can choose to proceed or cancel

This approach avoids over-engineering while still preventing duplicate issues.

Additional Features

Issue comments for collaboration

Issue statistics showing counts by status

Search issues by title

Due date support with visual indication

Improved UI with professional styling

Clear visual hierarchy using cards and badges

UI and UX Decisions

Clean, enterprise-style layout inspired by internal tools

Card-based issue display

Clear visual indicators for status and priority

Consistent spacing and typography

Focus on clarity and usability

Challenges and Confusing Parts

Similar issue detection had ambiguous requirements and required interpretation

Firestore’s schema-less design required consistent write logic

Workflow rules were enforced at the UI level without a backend server

Deployment

The application is deployed on Vercel

Firebase configuration is handled using environment variables

The deployed application is usable in a production environment

Future Improvements

AI-based semantic similarity detection

Role-based access control

Activity logs for issue history

Notifications for status changes

Pagination for large datasets

Conclusion

This project demonstrates practical frontend engineering skills, real-world decision-making, clean Firestore data modeling, and the ability to work with ambiguous requirements.
The Smart Issue Board meets all assignment requirements and includes thoughtful enhancements focused on usability and maintainability.
