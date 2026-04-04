# 📚 How to Add Teachers and Exams

## 🎯 Current Status

The Teachers and Exams pages are **view-only** right now. The "Add Teacher" and "Create Exam" buttons are visible but don't have forms yet.

## 🚀 Quick Solution

### Option 1: Use API Directly (Recommended for Now)

You can add teachers and exams using the backend API directly:

#### Add a Teacher via API:

```bash
# Get your auth token first (login)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"vijay@gmail.com","password":"admin123"}'

# Copy the token from response, then:
curl -X POST http://localhost:5000/api/teachers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "John Smith",
    "email": "john.smith@school.com",
    "password": "teacher123",
    "employeeId": "EMP003",
    "department": "English",
    "subjects": ["English", "Literature"],
    "classes": [
      {"class": "10", "section": "A"},
      {"class": "10", "section": "B"}
    ]
  }'
```

#### Create an Exam via API:

```bash
curl -X POST http://localhost:5000/api/exams \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Mid-Term Mathematics",
    "type": "midterm",
    "class": "10",
    "section": "A",
    "subject": "Mathematics",
    "totalMarks": 100,
    "passingMarks": 40,
    "date": "2024-12-15",
    "duration": 180
  }'
```

---

### Option 2: Use Browser Console (Easier)

1. **Login to your EduFlow dashboard**
2. **Open Browser Console** (F12 or Right-click → Inspect → Console)
3. **Run these commands:**

#### Add Teacher:
```javascript
// Add a teacher
fetch('http://localhost:5000/api/teachers', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  },
  body: JSON.stringify({
    name: "Sarah Johnson",
    email: "sarah.johnson@school.com",
    password: "teacher123",
    employeeId: "EMP004",
    department: "Science",
    subjects: ["Physics", "Chemistry"],
    classes: [
      {class: "10", section: "A"}
    ]
  })
})
.then(res => res.json())
.then(data => console.log('Teacher created:', data))
.catch(err => console.error('Error:', err));
```

#### Create Exam:
```javascript
// Create an exam
fetch('http://localhost:5000/api/exams', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  },
  body: JSON.stringify({
    name: "Final Exam - Science",
    type: "final",
    class: "10",
    section: "A",
    subject: "Science",
    totalMarks: 100,
    passingMarks: 40,
    date: "2024-12-20",
    duration: 180,
    instructions: "Use blue pen only"
  })
})
.then(res => res.json())
.then(data => console.log('Exam created:', data))
.catch(err => console.error('Error:', err));
```

4. **Refresh the page** to see the new teacher/exam

---

## 📋 Field Requirements

### Teacher Fields:
| Field | Required | Type | Example |
|-------|----------|------|---------|
| name | ✅ Yes | string | "John Smith" |
| email | ✅ Yes | string | "john@school.com" |
| password | ✅ Yes | string | "teacher123" |
| employeeId | ✅ Yes | string | "EMP003" |
| department | ❌ No | string | "Mathematics" |
| subjects | ❌ No | array | ["Math", "Physics"] |
| classes | ❌ No | array | [{class: "10", section: "A"}] |

### Exam Fields:
| Field | Required | Type | Example |
|-------|----------|------|---------|
| name | ✅ Yes | string | "Mid-Term Math" |
| type | ✅ Yes | enum | "midterm", "final", "quiz", "assignment" |
| class | ✅ Yes | string | "10" |
| section | ✅ Yes | string | "A" |
| subject | ✅ Yes | string | "Mathematics" |
| totalMarks | ✅ Yes | number | 100 |
| passingMarks | ✅ Yes | number | 40 |
| date | ✅ Yes | date | "2024-12-15" |
| duration | ❌ No | number | 180 (minutes) |
| instructions | ❌ No | string | "Use blue pen" |

---

## 🎨 Option 3: I Can Add UI Forms

If you want proper UI forms with dialogs, I can add them! Just let me know and I'll create:

### For Teachers Page:
- ✅ "Add Teacher" dialog with form
- ✅ Input fields for all teacher data
- ✅ Subject multi-select
- ✅ Class/section assignment
- ✅ Form validation
- ✅ Success/error toasts

### For Exams Page:
- ✅ "Create Exam" dialog with form
- ✅ Date picker for exam date
- ✅ Exam type dropdown
- ✅ Class/section selection
- ✅ Form validation
- ✅ Success/error toasts

**Would you like me to add these UI forms?** Just say "add teacher and exam forms" and I'll implement them!

---

## 📝 Quick Examples

### Example 1: Add Multiple Teachers

```javascript
// Run in browser console after login
const teachers = [
  {
    name: "Alice Brown",
    email: "alice.brown@school.com",
    password: "teacher123",
    employeeId: "EMP005",
    department: "Mathematics",
    subjects: ["Mathematics", "Statistics"]
  },
  {
    name: "Bob Wilson",
    email: "bob.wilson@school.com",
    password: "teacher123",
    employeeId: "EMP006",
    department: "English",
    subjects: ["English", "Literature"]
  }
];

teachers.forEach(teacher => {
  fetch('http://localhost:5000/api/teachers', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(teacher)
  })
  .then(res => res.json())
  .then(data => console.log('Created:', data.teacher.userId.name));
});
```

### Example 2: Create Multiple Exams

```javascript
// Run in browser console after login
const exams = [
  {
    name: "Mid-Term Mathematics",
    type: "midterm",
    class: "10",
    section: "A",
    subject: "Mathematics",
    totalMarks: 100,
    passingMarks: 40,
    date: "2024-12-15"
  },
  {
    name: "Mid-Term Science",
    type: "midterm",
    class: "10",
    section: "A",
    subject: "Science",
    totalMarks: 100,
    passingMarks: 40,
    date: "2024-12-16"
  },
  {
    name: "Mid-Term English",
    type: "midterm",
    class: "10",
    section: "A",
    subject: "English",
    totalMarks: 100,
    passingMarks: 40,
    date: "2024-12-17"
  }
];

exams.forEach(exam => {
  fetch('http://localhost:5000/api/exams', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(exam)
  })
  .then(res => res.json())
  .then(data => console.log('Created:', data.name));
});
```

---

## 🔍 Verify Data

After adding, refresh the pages:
- Teachers: http://localhost:8080/dashboard/teachers
- Exams: http://localhost:8080/dashboard/exams

---

## 💡 Pro Tip

You can also use tools like:
- **Postman** - GUI for API testing
- **Thunder Client** (VS Code extension) - API testing in VS Code
- **Insomnia** - Another API client

---

**Need the UI forms instead?** Just let me know! 🚀
