# Requirements Document

## Introduction

EduFlow is a school management system with a React + Vite frontend and an Express + MongoDB backend. The system currently has a set of data-shape mismatches, hardcoded values, and disconnected UI modules that prevent core features from working correctly. This document captures the full set of requirements needed to fix all known bugs and complete all partially-implemented features so that the application functions as originally planned.

The scope covers: authentication, student management, attendance tracking, grading, performance analytics, report generation, timetable management, notifications, theming, and general UX quality (loading states, pagination, environment configuration).

---

## Glossary

- **System**: The EduFlow application as a whole (frontend + backend).
- **Auth_Controller**: The Express controller at `backend/src/controllers/auth.controller.ts` responsible for login and registration.
- **Login_Page**: The React component at `frontend/src/pages/Login.tsx`.
- **API_Client**: The Axios instance defined in `frontend/src/lib/api.ts`.
- **Seed_Script**: The database seeding script at `backend/src/scripts/seed.ts`.
- **Mark_Model**: The Mongoose model defined in `backend/src/models/Mark.ts` whose field for maximum score is `totalMarks`.
- **Attendance_Model**: The Mongoose model at `backend/src/models/Attendance.ts` whose `status` enum values are `'Present'`, `'Absent'`, and `'Late'` (capitalised).
- **Student_Model**: The Mongoose model at `backend/src/models/Student.ts` which stores class and section as separate fields `studentClass` and `section`.
- **Dashboard_Controller**: The Express controller at `backend/src/controllers/dashboard.controller.ts`.
- **Grades_Page**: The React component at `frontend/src/pages/Grades.tsx`.
- **Reports_Page**: The React component at `frontend/src/pages/Reports.tsx`.
- **Analytics_Page**: The React component at `frontend/src/pages/Analytics.tsx`.
- **Attendance_Page**: The React component at `frontend/src/pages/Attendance.tsx`.
- **Students_Page**: The React component at `frontend/src/pages/Students.tsx`.
- **Timetable_Controller**: The Express controller at `backend/src/controllers/timetable.controller.ts`.
- **Notification_Controller**: The Express controller at `backend/src/controllers/notification.controller.ts`.
- **Skeletons**: The shared skeleton loading components defined in `frontend/src/components/Skeletons.tsx`.
- **ThemeProvider**: The React context at `frontend/src/hooks/useTheme.tsx` that manages dark/light mode.
- **JWT_Token**: The JSON Web Token issued by the Auth_Controller on successful login, stored in `localStorage`.
- **Admin**: A user with role `'Admin'` who has full access to all system features.
- **Teacher**: A user with role `'Teacher'` who has access to attendance, grades, and reports.

---

## Requirements

### Requirement 1: Authentication — Correct Login Response Handling

**User Story:** As an Admin or Teacher, I want to log in and have my user profile stored correctly, so that the application can display my name, role, and personalised content throughout the session.

#### Acceptance Criteria

1. WHEN a user submits valid credentials, THE Auth_Controller SHALL return a flat JSON object containing `_id`, `name`, `email`, `role`, and `token` at the top level of the response body (not nested under a `user` key).
2. WHEN the Auth_Controller returns a successful login response, THE Login_Page SHALL store the JWT_Token in `localStorage` under the key `'token'` and store the user object `{ _id, name, email, role }` in `localStorage` under the key `'user'`.
3. WHEN the stored `'user'` value is parsed from `localStorage`, THE System SHALL produce a non-null object with a defined `name` and `role` property.
4. IF the login API call returns a non-2xx status, THEN THE Login_Page SHALL display the error message from `error.response.data.message` to the user.

---

### Requirement 2: Seed Script — Field Name Alignment with Mark Model

**User Story:** As a developer, I want the seed script to insert valid Mark documents, so that the database is populated with testable data after running the seed.

#### Acceptance Criteria

1. WHEN the Seed_Script creates a Mark document, THE Seed_Script SHALL use the field name `totalMarks` (not `total`) to match the Mark_Model schema.
2. WHEN the Seed_Script completes without error, THE System SHALL be able to query all seeded Mark documents and find a non-zero `totalMarks` value on each record.
3. WHEN the Seed_Script creates Mark documents, THE Seed_Script SHALL use `examType` values that match the Mark_Model's accepted strings (e.g. `'midterm'`, `'final'`).

---

### Requirement 3: Attendance — Status Case Consistency

**User Story:** As an Admin, I want the dashboard attendance percentage to reflect real data, so that I can monitor school-wide attendance accurately.

#### Acceptance Criteria

1. THE Attendance_Model SHALL enforce the `status` enum as `['Present', 'Absent', 'Late']` with capital first letters.
2. WHEN the Attendance_Page marks a student's attendance, THE Attendance_Page SHALL send the status value with a capitalised first letter (e.g. `'Present'`, `'Absent'`, `'Late'`) to match the Attendance_Model enum.
3. WHEN the Dashboard_Controller computes the average attendance percentage, THE Dashboard_Controller SHALL query Attendance documents using the status value `'Present'` (capitalised) to match the Attendance_Model enum.
4. WHEN at least one Attendance record with status `'Present'` exists in the database, THE Dashboard_Controller SHALL return an `averageAttendance` value greater than `0`.

---

### Requirement 4: Grading — Subject Identifier Consistency

**User Story:** As a Teacher, I want to save and retrieve marks by subject name, so that grade records are correctly associated with the right subject.

#### Acceptance Criteria

1. WHEN the Grades_Page submits a mark entry, THE Grades_Page SHALL send the subject's display name (e.g. `'Mathematics'`) in the `subject` field of the request body, not the local mock ID (e.g. `'s1'`).
2. WHEN the Grades_Page fetches marks for a class and subject, THE Grades_Page SHALL pass the subject's display name as the `subject` query parameter to the marks endpoint.
3. WHEN the Mark_Controller receives a POST request, THE Mark_Controller SHALL store the `subject` field as the subject name string and use it as the unique key alongside `studentId` and `examType`.
4. WHEN the Grades_Page renders the marks table, THE Grades_Page SHALL match returned Mark documents to students by comparing the `studentId` field on the Mark document to the student's `_id`.

---

### Requirement 5: Reports — Marks Matching by Subject Name

**User Story:** As a Teacher, I want the Reports page to display correct subject marks for each student, so that generated report cards are accurate.

#### Acceptance Criteria

1. WHEN the Reports_Page computes a student's subject marks, THE Reports_Page SHALL match Mark documents by the `subject` string name field (e.g. `'Mathematics'`), not by a `subjectId` field that does not exist on the Mark_Model.
2. WHEN the Reports_Page generates a PDF for a student, THE Reports_Page SHALL include the correct `marks` and `totalMarks` values for each subject by matching on the subject name.
3. WHEN a student has no Mark document for a given subject, THE Reports_Page SHALL display `'-'` for that subject's marks in both the preview dialog and the PDF.
4. WHEN the Reports_Page filters students by class, THE Reports_Page SHALL compare the combined `studentClass + section` value (e.g. `'10' + 'A' = '10A'`) against the selected class filter string.

---

### Requirement 6: Analytics — Real Backend Data Connection

**User Story:** As an Admin, I want the Analytics page to display live data from the database, so that I can make informed decisions based on actual school performance.

#### Acceptance Criteria

1. WHEN the Analytics_Page mounts, THE Analytics_Page SHALL fetch subject performance data from the `/api/dashboard/charts` endpoint and render it in the Subject Performance chart.
2. WHEN the Analytics_Page mounts, THE Analytics_Page SHALL fetch student count and attendance data from the `/api/dashboard/stats` endpoint and display the values in the metrics cards.
3. WHEN the Analytics_Page mounts, THE Analytics_Page SHALL fetch at-risk students (attendance below 75% or recent grade drop) from the backend and display them in the Mentoring Alerts panel.
4. IF the Analytics_Page API calls fail, THEN THE Analytics_Page SHALL display an error state and SHALL NOT render hardcoded mock values as if they were real data.
5. WHILE the Analytics_Page is loading data, THE Analytics_Page SHALL render Skeletons in place of charts and metric cards.

---

### Requirement 7: Attendance — Class Filter with Split Fields

**User Story:** As a Teacher, I want to filter the attendance list by class (e.g. "10A"), so that I only see students belonging to that class and section.

#### Acceptance Criteria

1. WHEN the Attendance_Page filters students by a combined class string (e.g. `'10A'`), THE Attendance_Page SHALL split the string into `studentClass` (e.g. `'10'`) and `section` (e.g. `'A'`) before comparing against the Student_Model fields.
2. WHEN the Attendance_Page fetches attendance records for a date, THE Attendance_Page SHALL pass `studentClass` and `section` as separate query parameters to the attendance endpoint.
3. WHEN a student's `studentClass` is `'10'` and `section` is `'A'`, THE Attendance_Page SHALL include that student in the list when the selected class filter is `'10A'`.
4. WHEN the Attendance_Page sends a batch attendance update, THE Attendance_Page SHALL include the correct `studentId` values for only the students visible in the current class filter.

---

### Requirement 8: Dashboard — Dynamic Teacher Count

**User Story:** As an Admin, I want the dashboard to show the real number of teachers, so that the stats panel reflects the actual state of the system.

#### Acceptance Criteria

1. WHEN the Dashboard_Controller computes stats, THE Dashboard_Controller SHALL query the User collection for documents with `role: 'Teacher'` and return the count as `totalTeachers`.
2. WHEN the Dashboard_Page renders the stats cards, THE Dashboard_Page SHALL display the `totalTeachers` value returned by the `/api/dashboard/stats` endpoint.
3. THE Dashboard_Page SHALL NOT hardcode the value `12` or any other literal number for the teacher count.

---

### Requirement 9: API Client — Environment Variable for Base URL

**User Story:** As a developer, I want the API base URL to be configurable via an environment variable, so that the frontend can be deployed to production without code changes.

#### Acceptance Criteria

1. THE API_Client SHALL set its `baseURL` to the value of the `VITE_API_URL` environment variable when that variable is defined.
2. IF the `VITE_API_URL` environment variable is not defined, THEN THE API_Client SHALL fall back to `'http://localhost:5000/api'` as the default base URL.
3. THE System SHALL include a `.env.example` file in the `frontend` directory documenting the `VITE_API_URL` variable.

---

### Requirement 10: Authentication — Token Expiry Handling

**User Story:** As a logged-in user, I want to be warned before my session expires and redirected to login when it does, so that I do not lose unsaved work unexpectedly.

#### Acceptance Criteria

1. WHEN the API_Client receives a `401 Unauthorized` response from any endpoint, THE API_Client SHALL clear the `'token'` and `'user'` keys from `localStorage` and redirect the user to the `/login` route.
2. WHEN the JWT_Token stored in `localStorage` will expire within 5 minutes, THE System SHALL display a non-blocking toast notification informing the user that their session is about to expire.
3. WHEN the JWT_Token has already expired at the time of an API request, THE API_Client SHALL not attach the expired token to the `Authorization` header and SHALL redirect the user to `/login`.

---

### Requirement 11: Pagination on List Endpoints

**User Story:** As a user, I want list pages to load quickly and not fetch thousands of records at once, so that the application remains responsive as data grows.

#### Acceptance Criteria

1. THE System's student list endpoint (`GET /api/students`) SHALL accept `page` and `limit` query parameters and return a paginated response containing `{ data, total, page, limit }`.
2. THE System's marks list endpoint (`GET /api/marks`) SHALL accept `page` and `limit` query parameters and return a paginated response containing `{ data, total, page, limit }`.
3. THE System's attendance list endpoint (`GET /api/attendance`) SHALL accept `page` and `limit` query parameters and return a paginated response containing `{ data, total, page, limit }`.
4. WHEN `page` or `limit` parameters are omitted, THE System SHALL apply default values of `page=1` and `limit=50`.
5. WHEN the Students_Page renders a list with more than `limit` records, THE Students_Page SHALL render pagination controls allowing the user to navigate between pages.
6. FOR ALL valid `page` and `limit` combinations, THE System SHALL return a `data` array whose length is less than or equal to `limit`.

---

### Requirement 12: Student Management — Edit Student UI

**User Story:** As an Admin, I want to edit an existing student's details, so that I can correct mistakes or update information without deleting and re-adding the student.

#### Acceptance Criteria

1. WHEN a user opens the dropdown menu on a student card, THE Students_Page SHALL display an "Edit" option alongside the existing "Remove Student" option.
2. WHEN a user clicks "Edit" on a student card, THE Students_Page SHALL open a pre-filled dialog containing the student's current `name`, `rollNo`, `studentClass`, `section`, `dob`, and `parentContact` values.
3. WHEN a user submits the edit dialog, THE Students_Page SHALL send a `PUT /api/students/:id` request with the updated fields.
4. WHEN the PUT request succeeds, THE Students_Page SHALL update the student card in the list without requiring a full page reload and SHALL display a success toast.
5. IF the PUT request returns a `409` status (duplicate roll number), THEN THE Students_Page SHALL display the conflict error message inline on the roll number field.

---

### Requirement 13: Timetable — Conflict Detection

**User Story:** As an Admin, I want the timetable generator to detect and prevent scheduling conflicts, so that no teacher is assigned to two classes at the same time.

#### Acceptance Criteria

1. WHEN the Timetable_Controller generates a timetable, THE Timetable_Controller SHALL check for existing timetable entries where the same `teacherId`, `day`, and `timeSlot` are already occupied by another class.
2. IF a scheduling conflict is detected during generation, THEN THE Timetable_Controller SHALL either assign an alternative available teacher or mark the slot as `'Free Period'` rather than creating a conflicting entry.
3. WHEN a timetable is generated, THE System SHALL ensure that no two Timetable documents share the same `teacherId`, `day`, and `timeSlot` combination across different classes.
4. WHEN the Timetable_Controller generates a timetable, THE Timetable_Controller SHALL return a summary indicating the number of conflicts resolved and any slots left unassigned.

---

### Requirement 14: Notifications — Frontend Integration

**User Story:** As a logged-in user, I want to see my notifications in the app header, so that I am aware of important events such as low attendance alerts or grade updates.

#### Acceptance Criteria

1. WHEN a logged-in user views any page, THE System SHALL display a notification bell icon in the navigation header showing the count of unread notifications fetched from `GET /api/notifications`.
2. WHEN a user clicks the notification bell, THE System SHALL display a dropdown panel listing the most recent 20 notifications with their message, timestamp, and read status.
3. WHEN a user clicks a notification in the panel, THE System SHALL send a `PATCH /api/notifications/:id/read` request and update the notification's visual state to read.
4. WHEN a user clicks "Mark all as read", THE System SHALL send a `PATCH /api/notifications/read-all` request and update all notifications in the panel to the read state.
5. WHEN the notification fetch fails, THE System SHALL display the bell icon without a count badge and SHALL NOT show an error modal.

---

### Requirement 15: Theming — Dark/Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light mode from any page, so that I can use the application comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE System SHALL render a theme toggle control (button or switch) in the navigation sidebar or header that is accessible from every authenticated page.
2. WHEN a user activates the theme toggle, THE ThemeProvider SHALL switch the active theme between `'light'` and `'dark'` and apply the corresponding CSS class to the document root.
3. WHEN a user sets a theme preference, THE ThemeProvider SHALL persist the preference in `localStorage` under the key `'theme'`.
4. WHEN the application loads, THE ThemeProvider SHALL read the `'theme'` key from `localStorage` and apply the stored theme before the first render to prevent a flash of incorrect theme.

---

### Requirement 16: Loading States — Consistent Skeleton UI

**User Story:** As a user, I want to see skeleton placeholders while data is loading, so that the interface feels responsive and I understand that content is on its way.

#### Acceptance Criteria

1. WHILE the Students_Page is fetching student data, THE Students_Page SHALL render Skeletons in place of student cards.
2. WHILE the Grades_Page is fetching marks data, THE Grades_Page SHALL render Skeletons in place of the marks table rows.
3. WHILE the Attendance_Page is fetching student and attendance data, THE Attendance_Page SHALL render Skeletons in place of the student attendance list.
4. WHILE the Reports_Page is fetching data, THE Reports_Page SHALL render Skeletons in place of the report cards grid.
5. WHILE the Dashboard_Page is fetching stats, THE Dashboard_Page SHALL render Skeletons in place of the stat cards and charts.
6. WHEN data has finished loading, THE System SHALL replace all Skeletons with the actual rendered content within the same render cycle.

---

### Requirement 17: Report Generation — Accurate PDF Export

**User Story:** As a Teacher, I want to download a PDF report card for a student that shows correct marks for each subject, so that I can share accurate academic records.

#### Acceptance Criteria

1. WHEN the Reports_Page generates a PDF for a student, THE Reports_Page SHALL match Mark documents to subjects by comparing the `subject` string name field on the Mark document to the subject's display name.
2. WHEN the Reports_Page generates a PDF, THE Reports_Page SHALL include the student's `name`, `rollNo`, combined class/section, overall average percentage, overall grade, and attendance percentage in the header section.
3. WHEN the Reports_Page generates a PDF, THE Reports_Page SHALL include a table row for each subject showing midterm marks, final marks, subject average percentage, and grade letter.
4. WHEN a subject has no recorded marks for a student, THE Reports_Page SHALL display `'-'` in the midterm and final columns for that subject in the PDF.
5. WHEN the PDF is saved, THE Reports_Page SHALL name the file using the pattern `{StudentName}_Report.pdf` with spaces replaced by underscores.
