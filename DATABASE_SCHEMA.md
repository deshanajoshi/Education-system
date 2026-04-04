# 🗄️ EduFlow - Database Schema

## Database: `Education` (MongoDB)

---

## 📊 Collections Overview

| Collection      | Purpose                          | Documents |
|----------------|----------------------------------|-----------|
| users          | User accounts (all roles)        | ~100s     |
| schools        | School profiles                  | ~10s      |
| students       | Student records                  | ~1000s    |
| teachers       | Teacher profiles                 | ~100s     |
| parents        | Parent/guardian accounts         | ~100s     |
| attendance     | Daily attendance records         | ~10000s   |
| marks          | Student grades/marks             | ~1000s    |
| exams          | Exam definitions                 | ~100s     |
| results        | Exam results with auto-grading   | ~1000s    |
| timetables     | Class schedules                  | ~100s     |
| notifications  | In-app notifications             | ~1000s    |
| auditlogs      | Activity tracking                | ~10000s   |

---

## 🏫 School Collection

**Purpose**: Store school information and subscription details

```javascript
{
  _id: ObjectId("..."),
  name: "Springfield High School",
  code: "SHS2024",                    // Unique identifier
  logo: "https://...",
  address: "123 Main St, Springfield",
  phone: "+1234567890",
  email: "admin@springfield.edu",
  website: "https://springfield.edu",
  
  theme: {
    primaryColor: "#10b981",
    secondaryColor: "#8b5cf6"
  },
  
  subscription: {
    plan: "pro",                      // basic | pro | premium
    startDate: ISODate("2024-01-01"),
    endDate: ISODate("2025-01-01"),
    isActive: true
  },
  
  settings: {
    academicYearStart: "2024-04-01",
    academicYearEnd: "2025-03-31",
    timezone: "Asia/Kolkata"
  },
  
  isActive: true,
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-01-01")
}
```

**Indexes:**
- `code` (unique)

---

## 👤 User Collection

**Purpose**: Authentication and role management

```javascript
{
  _id: ObjectId("..."),
  name: "John Doe",
  email: "john@school.com",
  passwordHash: "$2a$10$...",         // bcrypt hash
  role: "Teacher",                    // SuperAdmin | SchoolAdmin | Teacher | Student | Parent
  schoolId: ObjectId("..."),          // null for SuperAdmin
  
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-01-01")
}
```

**Indexes:**
- `{ email: 1, schoolId: 1 }` (unique) - Same email allowed in different schools

**Roles Explained:**
- **SuperAdmin**: No schoolId, manages platform
- **SchoolAdmin**: Has schoolId, manages one school
- **Teacher**: Has schoolId, teaches classes
- **Student**: Has schoolId, views own data
- **Parent**: Has schoolId, views children's data

---

## 🎓 Student Collection

**Purpose**: Student profiles and academic records

```javascript
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),          // ← Multi-tenant key
  userId: ObjectId("..."),            // Optional link to User account
  
  name: "Alice Smith",
  rollNo: "2024-101",                 // Unique per school+class+section
  studentClass: "10",
  section: "A",
  dob: "2010-05-15",
  parentContact: "+1234567890",
  
  admissionDate: ISODate("2024-01-01"),
  admissionStatus: "approved",        // pending | approved | rejected
  
  documents: [
    {
      name: "Birth Certificate",
      url: "https://...",
      uploadedAt: ISODate("2024-01-01")
    }
  ],
  
  academicHistory: [
    {
      year: "2023",
      class: "9",
      percentage: 85.5,
      remarks: "Excellent performance"
    }
  ],
  
  isArchived: false,
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-01-01")
}
```

**Indexes:**
- `{ schoolId: 1, rollNo: 1, studentClass: 1, section: 1 }` (unique)

---

## 👨‍🏫 Teacher Collection

**Purpose**: Teacher profiles and workload tracking

```javascript
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),
  userId: ObjectId("..."),            // Reference to User
  
  employeeId: "EMP2024001",           // Unique per school
  department: "Mathematics",
  qualification: "M.Sc Mathematics",
  specialization: "Algebra",
  joiningDate: ISODate("2024-01-01"),
  
  subjects: ["Mathematics", "Physics"],
  
  classes: [
    { class: "10", section: "A" },
    { class: "10", section: "B" }
  ],
  
  workload: {
    totalClasses: 12,
    totalHours: 18
  },
  
  isActive: true,
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-01-01")
}
```

**Indexes:**
- `{ schoolId: 1, employeeId: 1 }` (unique)

---

## 👪 Parent Collection

**Purpose**: Parent/guardian accounts

```javascript
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),
  userId: ObjectId("..."),            // Reference to User
  
  name: "Robert Smith",
  email: "robert@email.com",
  phone: "+1234567890",
  address: "123 Main St",
  occupation: "Engineer",
  
  students: [                         // Array of student IDs
    ObjectId("..."),
    ObjectId("...")
  ],
  
  relationship: "Father",             // Father | Mother | Guardian
  isActive: true,
  
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-01-01")
}
```

**Indexes:**
- `{ schoolId: 1, email: 1 }` (unique)

---

## ✅ Attendance Collection

**Purpose**: Daily attendance tracking

```javascript
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),
  studentId: ObjectId("..."),
  
  date: ISODate("2024-01-15"),
  status: "Present",                  // Present | Absent | Late
  studentClass: "10",
  section: "A",
  
  markedBy: ObjectId("..."),          // Teacher who marked
  qrVerified: false,                  // For QR-based attendance
  
  createdAt: ISODate("2024-01-15"),
  updatedAt: ISODate("2024-01-15")
}
```

**Indexes:**
- `{ schoolId: 1, studentId: 1, date: 1 }` (unique) - One record per student per day

**Attendance Calculation:**
```javascript
// Get attendance percentage
totalDays = count(attendance records)
presentDays = count(status = "Present")
percentage = (presentDays / totalDays) * 100
```

---

## 📝 Mark Collection

**Purpose**: Student marks/grades

```javascript
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),
  studentId: ObjectId("..."),
  
  subject: "Mathematics",
  marks: 85,
  totalMarks: 100,
  grade: "A",                         // Auto-calculated
  examType: "midterm",                // midterm | final | quiz
  
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-01-01")
}
```

**Indexes:**
- `{ schoolId: 1, studentId: 1, subject: 1, examType: 1 }` (unique)

**Auto-Grading Logic:**
```javascript
percentage = (marks / totalMarks) * 100

if (percentage >= 90) grade = "A+"
else if (percentage >= 80) grade = "A"
else if (percentage >= 70) grade = "B"
else if (percentage >= 60) grade = "C"
else if (percentage >= 50) grade = "D"
else grade = "F"
```

---

## 📋 Exam Collection

**Purpose**: Exam definitions

```javascript
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),
  
  name: "Mid-Term Mathematics",
  type: "midterm",                    // midterm | final | quiz | assignment | custom
  class: "10",
  section: "A",
  subject: "Mathematics",
  
  totalMarks: 100,
  passingMarks: 40,
  date: ISODate("2024-02-15"),
  duration: 180,                      // minutes
  instructions: "Use blue pen only...",
  
  createdBy: ObjectId("..."),         // Teacher ID
  isPublished: false,
  
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-01-01")
}
```

**Indexes:**
- `{ schoolId: 1, class: 1, section: 1, date: 1 }`

---

## 🏆 Result Collection

**Purpose**: Exam results with auto-grading

```javascript
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),
  examId: ObjectId("..."),
  studentId: ObjectId("..."),
  
  marksObtained: 85,
  grade: "A",                         // Auto-calculated
  percentage: 85.0,                   // Auto-calculated
  rank: 5,                            // Optional
  remarks: "Good performance",
  
  isPublished: false,
  publishedAt: null,
  
  createdAt: ISODate("2024-02-20"),
  updatedAt: ISODate("2024-02-20")
}
```

**Indexes:**
- `{ schoolId: 1, examId: 1, studentId: 1 }` (unique)

---

## 📅 Timetable Collection

**Purpose**: Class schedules

```javascript
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),
  
  studentClass: "10",
  section: "A",
  day: "Monday",                      // Monday-Saturday
  timeSlot: "09:00-10:00",
  subject: "Mathematics",
  teacherId: ObjectId("..."),
  
  conflictDetected: false,            // Same teacher, same time
  
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-01-01")
}
```

**Indexes:**
- `{ schoolId: 1, teacherId: 1, day: 1, timeSlot: 1 }` - For conflict detection

**Conflict Detection:**
```javascript
// Check if teacher already assigned
const conflict = await Timetable.findOne({
  schoolId,
  teacherId,
  day,
  timeSlot
})

if (conflict) {
  timetable.conflictDetected = true
}
```

---

## 🔔 Notification Collection

**Purpose**: In-app notifications

```javascript
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),
  userId: ObjectId("..."),            // Recipient
  
  title: "Low Attendance Alert",
  message: "Your attendance is below 75%",
  type: "warning",                    // info | success | warning | error
  isRead: false,
  
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-01-01")
}
```

**Indexes:**
- `{ schoolId: 1, userId: 1, isRead: 1 }`

---

## 📜 AuditLog Collection

**Purpose**: Track all changes for security

```javascript
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),
  
  actionType: "CREATE",               // CREATE | UPDATE | DELETE
  performedBy: "John Doe",            // User name
  targetEntity: "Student",            // Student | Mark | Attendance
  entityId: ObjectId("..."),
  details: "Created new student: Alice Smith",
  
  createdAt: ISODate("2024-01-01")
}
```

**Indexes:**
- `{ schoolId: 1, createdAt: -1 }`

---

## 🔗 Relationships

```
School (1) ──────── (Many) Users
School (1) ──────── (Many) Students
School (1) ──────── (Many) Teachers
School (1) ──────── (Many) Parents

User (1) ──────── (1) Teacher
User (1) ──────── (1) Parent
User (1) ──────── (1) Student (optional)

Student (1) ──────── (Many) Attendance
Student (1) ──────── (Many) Marks
Student (1) ──────── (Many) Results

Teacher (1) ──────── (Many) Timetables
Teacher (1) ──────── (Many) Exams

Exam (1) ──────── (Many) Results

Parent (1) ──────── (Many) Students
```

---

## 🔐 Data Isolation

**Every query is filtered by schoolId:**

```javascript
// Example: Get students
const students = await Student.find({ 
  schoolId: req.schoolId  // ← Automatically injected
})

// School A cannot see School B's data
// Even if they know the student ID
```

**SuperAdmin Exception:**
```javascript
// SuperAdmin can query across schools
if (user.role === 'SuperAdmin') {
  // No schoolId filter
  const allStudents = await Student.find({})
}
```

---

## 📊 Sample Queries

### Get all students in a class
```javascript
db.students.find({
  schoolId: ObjectId("..."),
  studentClass: "10",
  section: "A",
  isArchived: false
})
```

### Calculate attendance percentage
```javascript
db.attendance.aggregate([
  {
    $match: {
      schoolId: ObjectId("..."),
      studentId: ObjectId("...")
    }
  },
  {
    $group: {
      _id: "$studentId",
      total: { $sum: 1 },
      present: {
        $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] }
      }
    }
  },
  {
    $project: {
      percentage: { $multiply: [{ $divide: ["$present", "$total"] }, 100] }
    }
  }
])
```

### Get top performers
```javascript
db.marks.aggregate([
  {
    $match: {
      schoolId: ObjectId("..."),
      examType: "final"
    }
  },
  {
    $group: {
      _id: "$studentId",
      avgMarks: { $avg: "$marks" }
    }
  },
  {
    $sort: { avgMarks: -1 }
  },
  {
    $limit: 10
  }
])
```

### Detect timetable conflicts
```javascript
db.timetables.aggregate([
  {
    $match: {
      schoolId: ObjectId("...")
    }
  },
  {
    $group: {
      _id: {
        teacherId: "$teacherId",
        day: "$day",
        timeSlot: "$timeSlot"
      },
      count: { $sum: 1 }
    }
  },
  {
    $match: {
      count: { $gt: 1 }  // More than 1 = conflict
    }
  }
])
```

---

## 🎯 Best Practices

1. **Always include schoolId** in queries (except SuperAdmin)
2. **Use indexes** for frequently queried fields
3. **Validate data** before insertion
4. **Use transactions** for multi-document operations
5. **Archive instead of delete** (soft delete)
6. **Log all changes** in AuditLog
7. **Encrypt sensitive data** (passwords, documents)

---

## 📈 Scaling Considerations

- **Sharding**: Shard by `schoolId` for horizontal scaling
- **Indexes**: Add compound indexes for common queries
- **Caching**: Cache frequently accessed data (Redis)
- **Archiving**: Move old data to archive collections
- **Backups**: Daily automated backups

---

**Database is production-ready with proper indexes and relationships! 🚀**
