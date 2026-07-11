// ─── DEMO DATA SEEDER FOR ASSIGNHUB ──────────────────────────────────────────

export const seedDemoData = () => {
  // 1. Define Admin Account (Prof. Keerthika)
  const adminUid = 'uid_admin_keerthika';
  const adminEmail = 'admin@assignhub.com';
  const adminPass = 'Admin@123456';
  
  const authUsers = {
    [adminEmail.toLowerCase()]: {
      uid: adminUid,
      email: adminEmail,
      password: adminPass
    }
  };

  const users = {
    [adminUid]: {
      id: adminUid,
      name: 'Prof. Keerthika',
      email: adminEmail,
      role: 'admin',
      status: 'approved',
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() // 10 days ago
    }
  };

  // 2. Define Student Accounts
  const studentsData = [
    { uid: 'uid_stud_aditya', name: 'Aditya Sharma', email: 'aditya@assignhub.com', roll: 'CS-2024-001', status: 'approved', daysAgo: 9 },
    { uid: 'uid_stud_bhavya', name: 'Bhavya Patel', email: 'bhavya@assignhub.com', roll: 'CS-2024-002', status: 'approved', daysAgo: 8 },
    { uid: 'uid_stud_chaitanya', name: 'Chaitanya Reddy', email: 'chaitanya@assignhub.com', roll: 'CS-2024-003', status: 'approved', daysAgo: 8 },
    { uid: 'uid_stud_divya', name: 'Divya Nair', email: 'divya@assignhub.com', roll: 'CS-2024-004', status: 'pending', daysAgo: 2 },
    { uid: 'uid_stud_eshwar', name: 'Eshwar Rao', email: 'eshwar@assignhub.com', roll: 'CS-2024-005', status: 'rejected', daysAgo: 5 }
  ];

  studentsData.forEach(s => {
    // Add to auth registry
    authUsers[s.email.toLowerCase()] = {
      uid: s.uid,
      email: s.email,
      password: 'Password@123'
    };
    
    // Add to user docs
    users[s.uid] = {
      id: s.uid,
      name: s.name,
      email: s.email,
      rollNumber: s.roll,
      role: 'student',
      status: s.status,
      createdAt: new Date(Date.now() - s.daysAgo * 24 * 60 * 60 * 1000).toISOString()
    };
  });

  // 3. Define Assignments
  const asgn1 = 'asgn_db_sql';
  const asgn2 = 'asgn_algo_graph';
  const asgn3 = 'asgn_web_responsive';

  const assignments = {
    [asgn1]: {
      id: asgn1,
      title: 'Database Systems - SQL Join Queries',
      description: 'Write SQL queries to join student details, marks, and attendance tables. Demonstrate INNER JOIN, LEFT JOIN, and aggregate functions (COUNT, AVG).',
      type: 'text',
      link: null,
      fileUrl: null,
      fileName: null,
      deadline: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days ago (overdue for some)
      assignedTo: 'all',
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    },
    [asgn2]: {
      id: asgn2,
      title: 'Advanced Algorithms - Graph Traversal Project',
      description: 'Implement Dijkstra\'s Shortest Path algorithm and Prim\'s Minimum Spanning Tree algorithm in Python or Java. Submit the code file.',
      type: 'file',
      link: null,
      fileUrl: 'https://example.com/assignments/graph_traversal.pdf',
      fileName: 'graph_traversal_spec.pdf',
      deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days from now
      assignedTo: 'all',
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    },
    [asgn3]: {
      id: asgn3,
      title: 'Web Development - Responsive UI Redesign',
      description: 'Redesign the landing page of any popular education website using CSS flexbox, grids, and glassmorphism styling. Deploy it and submit the URL.',
      type: 'link',
      link: 'https://example.com/responsive-design-tutorial',
      fileUrl: null,
      fileName: null,
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 days from now
      assignedTo: 'all',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  };

  // 4. Define Submissions
  const submissions = {
    // Aditya submitted SQL Query on time (4 days ago)
    'subm_1': {
      id: 'subm_1',
      assignmentId: asgn1,
      studentId: 'uid_stud_aditya',
      studentName: 'Aditya Sharma',
      rollNumber: 'CS-2024-001',
      textAnswer: 'SELECT s.name, m.marks, a.present_days \nFROM students s \nINNER JOIN marks m ON s.id = m.student_id \nLEFT JOIN attendance a ON s.id = a.student_id \nWHERE m.marks > 75;',
      fileUrl: null,
      submittedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    },
    // Bhavya submitted SQL Query late (1 day ago) - deadline was 3 days ago
    'subm_2': {
      id: 'subm_2',
      assignmentId: asgn1,
      studentId: 'uid_stud_bhavya',
      studentName: 'Bhavya Patel',
      rollNumber: 'CS-2024-002',
      textAnswer: 'SELECT name, AVG(marks) FROM students JOIN marks ON students.id = marks.student_id GROUP BY name HAVING AVG(marks) > 60;',
      fileUrl: null,
      submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    // Aditya submitted Graph project file (2 days ago) - deadline is 5 days from now
    'subm_3': {
      id: 'subm_3',
      assignmentId: asgn2,
      studentId: 'uid_stud_aditya',
      studentName: 'Aditya Sharma',
      rollNumber: 'CS-2024-001',
      textAnswer: 'Completed Dijkstra and Prim algorithm implementation in python. Output file attached.',
      fileUrl: 'https://example.com/submissions/graph_traversal_sharma.py',
      fileName: 'graph_traversal_sharma.py',
      submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  };

  // Write all records to localStorage
  localStorage.setItem('assignhub_auth_users', JSON.stringify(authUsers));
  localStorage.setItem('assignhub_users', JSON.stringify(users));
  localStorage.setItem('assignhub_assignments', JSON.stringify(assignments));
  localStorage.setItem('assignhub_submissions', JSON.stringify(submissions));

  // Seed some dummy notifications too
  const notifications = {
    'notif_1': {
      id: 'notif_1',
      userId: 'uid_stud_aditya',
      title: '📋 New Assignment Posted',
      body: '"Database Systems - SQL Join Queries" has been assigned to you.',
      type: 'assignment',
      assignmentId: asgn1,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      read: true
    },
    'notif_2': {
      id: 'notif_2',
      userId: 'uid_stud_bhavya',
      title: '📋 New Assignment Posted',
      body: '"Database Systems - SQL Join Queries" has been assigned to you.',
      type: 'assignment',
      assignmentId: asgn1,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      read: false
    }
  };
  localStorage.setItem('assignhub_notifications', JSON.stringify(notifications));
};
