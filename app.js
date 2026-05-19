/**
 * Student Information Portal - Client Side Controller
 */

// 1. AUTHENTICATION FUNCTIONS

async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Validate inputs locally before hitting the server
    if (!username || !password) {
        alert('Please fill in both fields.');
        return;
    }

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (res.ok) {
            const data = await res.json();
            
            // Hide the login screen
            document.getElementById('auth-section').classList.add('hidden');
            
            // Role-based Dashboard routing
            if (data.role === 'Student') {
                document.getElementById('student-dashboard').classList.remove('hidden');
                loadStudentCourses();
            } else if (data.role === 'Admin') {
                document.getElementById('admin-dashboard').classList.remove('hidden');
            }
        } else {
            const errorText = await res.text();
            alert(`Login failed: ${errorText}`);
        }
    } catch (err) {
        console.error('Error during login:', err);
        alert('A network error occurred. Please try again.');
    }
}

async function logout() {
    try {
        const res = await fetch('/api/logout', { method: 'POST' });
        if (res.ok) {
            // Reload the entire page to completely wipe sensitive memory states
            location.reload();
        } else {
            alert('Failed to cleanly log out of session.');
        }
    } catch (err) {
        console.error('Error during logout:', err);
    }
}


// 2. STUDENT DASHBOARD FUNCTIONS

async function loadStudentCourses() {
    try {
        const res = await fetch('/api/student/courses');
        if (res.ok) {
            const courses = await res.json();
            const tbody = document.querySelector('#courses-table tbody');
            
            // Clear out old table rows
            tbody.innerHTML = '';
            
            if (courses.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" style="text-align: center;">You are not currently enrolled in any courses.</td></tr>`;
                return;
            }

            // Build rows cleanly via template literals
            courses.forEach(c => {
                tbody.innerHTML += `
                    <tr>
                        <td>${escapeHtml(c.course_code)}</td>
                        <td>${escapeHtml(c.course_name)}</td>
                        <td>${escapeHtml(c.semester)}</td>
                        <td><strong>${c.grade ? escapeHtml(c.grade) : 'In Progress'}</strong></td>
                    </tr>
                `;
            });
        } else {
            alert('Could not retrieve your course schedule.');
        }
    } catch (err) {
        console.error('Error fetching courses:', err);
    }
}


// 3. ADMIN DASHBOARD FUNCTIONS

async function enrollStudent() {
    const student_id = document.getElementById('enroll-student-id').value;
    const course_id = document.getElementById('enroll-course-id').value;
    const semester = document.getElementById('enroll-semester').value;

    if (!student_id || !course_id || !semester) {
        alert('All fields (Student ID, Course ID, and Semester) are required.');
        return;
    }

    try {
        const res = await fetch('/api/admin/enroll', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ student_id, course_id, semester })
        });

        if (res.ok) {
            alert('Student successfully enrolled!');
            // Clear out forms on success
            document.getElementById('enroll-student-id').value = '';
            document.getElementById('enroll-course-id').value = '';
            document.getElementById('enroll-semester').value = '';
        } else {
            const errorMsg = await res.text();
            alert(`Enrollment failed: ${errorMsg}`);
        }
    } catch (err) {
        console.error('Error processing enrollment:', err);
        alert('An error occurred while handling the enrollment request.');
    }
}


// 4. SECURITY UTILITY (Prevents basic XSS when rendering user strings)
function escapeHtml(str) {
    if (!str) return '';
    return str.toString()
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#039;");
}