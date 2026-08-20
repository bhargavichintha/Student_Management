import './styles.css';

const STORAGE_KEY = 'student-management-students';
const USERS_KEY = 'student-management-users';
const SESSION_KEY = 'student-management-session';
const subjects = ['Mathematics', 'Programming', 'Database', 'Communication', 'Management'];
const seedStudents = [
  { id: 101, name: 'Aarav Sharma', age: 21, email: 'aarav.sharma@example.com', type: 'Engineering', marks: [92, 88, 95, 84, 90], attendance: 96 },
  { id: 102, name: 'Meera Patel', age: 20, email: 'meera.patel@example.com', type: 'Management', marks: [86, 79, 91, 88, 94], attendance: 91 },
  { id: 103, name: 'Rohan Das', age: 22, email: 'rohan.das@example.com', type: 'Engineering', marks: [74, 81, 69, 78, 83], attendance: 78 }
];

let students = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || seedStudents;
let activeStudentId = null;
let searchTerm = '';
let departmentFilter = 'All';
let reportOpen = false;
let notificationsOpen = false;
let profileStudentId = null;
let accountOpen = false;
let helpOpen = false;
let darkMode = localStorage.getItem('student-management-theme') === 'dark';
let authMode = 'login';
let authMessage = '';
let currentUser = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');

const app = document.querySelector('#app');
app.addEventListener('click', handleAppClick);
app.addEventListener('input', handleAppInput);
app.addEventListener('submit', (event) => {
  if (event.target.id === 'student-form') saveStudent(event);
});
const percent = (student) => student.marks.reduce((total, mark) => total + mark, 0) / 5;
const attendance = (student) => Number.isFinite(Number(student.attendance)) ? Number(student.attendance) : 90;
const topStudents = () => [...students].sort((first, second) => percent(second) - percent(first)).slice(0, 3);
const atRiskStudents = () => students.filter((student) => percent(student) < 70 || attendance(student) < 75);
const grade = (student) => {
  const value = percent(student);
  const thresholds = student.type === 'Engineering' ? [90, 80, 70, 60, 50] : [85, 75, 65, 55, 45];
  return ['A+', 'A', 'B', 'C', 'D'].find((_, index) => value >= thresholds[index]) || 'F';
};
const initials = (name) => name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
const visibleStudents = () => students.filter((student) => {
  const matchesSearch = `${student.name} ${student.email} ${student.type} ${student.id}`.toLowerCase().includes(searchTerm.toLowerCase());
  const matchesDepartment = departmentFilter === 'All' || student.type === departmentFilter;
  return matchesSearch && matchesDepartment;
});

function render() {
  if (!currentUser) {
    renderAuth();
    return;
  }
  const shown = visibleStudents();
  const average = students.length ? students.reduce((sum, student) => sum + percent(student), 0) / students.length : 0;
  const averageAttendance = students.length ? students.reduce((sum, student) => sum + attendance(student), 0) / students.length : 0;
  document.body.classList.toggle('dark-mode', darkMode);
  app.innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand"><span class="brand-mark">S</span><span>Student<span class="brand-muted">Hub</span></span></div>
        <nav class="nav" aria-label="Main navigation">
          <button class="nav-item active" type="button"><span class="nav-icon">▦</span>Overview</button>
          <button class="nav-item" type="button" data-scroll="students"><span class="nav-icon">♙</span>Students <span class="nav-count">${students.length}</span></button>
          <button class="nav-item" type="button" data-action="report"><span class="nav-icon">◒</span>Reports</button>
          <button class="nav-item" type="button" data-action="theme"><span class="nav-icon">${darkMode ? '☀' : '◐'}</span>${darkMode ? 'Light mode' : 'Dark mode'}</button>
        </nav>
        <div class="sidebar-bottom"><button class="help-box" type="button" data-action="help"><span class="help-icon">?</span><span><strong>Need help?</strong><small>Check the documentation</small></span></button><button class="profile" type="button" data-action="logout"><div class="avatar small">${initials(currentUser.name)}</div><div><strong>${currentUser.name}</strong><small>${currentUser.email}</small></div><span class="dots">•••</span></button></div>
      </aside>
      <main class="main-content">
        <header class="topbar"><div class="breadcrumb">Workspace <span>/</span> Students</div><div class="top-actions"><button class="icon-button" type="button" data-action="notifications" aria-label="Notifications">♧<i></i></button><button class="avatar avatar-button" type="button" data-action="account" aria-label="Open account menu">${initials(currentUser.name)}</button></div></header>
        <section class="page-heading"><div><p class="eyebrow">ACADEMIC YEAR 2025 / 26</p><h1>Good morning, Admin.</h1><p class="subheading">Here is what is happening with your students today.</p></div><button class="primary-button" type="button" data-action="add"><span>＋</span> Add student</button></section>
        <section class="metrics" aria-label="Student metrics">
          <article class="metric-card"><div class="metric-label">Total students <span class="metric-icon blue">♙</span></div><strong>${students.length}</strong><small><b class="up">↗ 12%</b> from last month</small></article>
          <article class="metric-card"><div class="metric-label">Average performance <span class="metric-icon green">⌁</span></div><strong>${average.toFixed(1)}%</strong><small><b class="up">↗ 4.6%</b> from last month</small></article>
          <article class="metric-card"><div class="metric-label">Engineering <span class="metric-icon orange">⌘</span></div><strong>${students.filter((student) => student.type === 'Engineering').length}</strong><small>Across all departments</small></article>
          <article class="metric-card"><div class="metric-label">Management <span class="metric-icon pink">◉</span></div><strong>${students.filter((student) => student.type === 'Management').length}</strong><small>Across all departments</small></article>
          <article class="metric-card"><div class="metric-label">Average attendance <span class="metric-icon green">◷</span></div><strong>${averageAttendance.toFixed(1)}%</strong><small>Across all students</small></article>
          <article class="metric-card"><div class="metric-label">At-risk students <span class="metric-icon pink">!</span></div><strong>${atRiskStudents().length}</strong><small>Need focused support</small></article>
        </section>
        <section class="insight-grid"><article class="insight-panel"><div class="panel-heading"><div><p class="eyebrow">LEADING PERFORMANCE</p><h2>Top students</h2></div><button class="text-button" type="button" data-action="report">View report →</button></div>${topStudents().map((student, index) => `<button class="insight-student" type="button" data-action="view" data-id="${student.id}"><span class="rank">0${index + 1}</span><span class="avatar student-avatar">${initials(student.name)}</span><span class="insight-name"><strong>${student.name}</strong><small>${student.type}</small></span><strong class="insight-score">${percent(student).toFixed(1)}%</strong></button>`).join('') || '<p class="empty-note">No students yet.</p>'}</article><article class="insight-panel"><div class="panel-heading"><div><p class="eyebrow">NEEDS ATTENTION</p><h2>At-risk students</h2></div><span class="risk-count">${atRiskStudents().length}</span></div>${atRiskStudents().slice(0, 3).map((student) => `<button class="insight-student risk" type="button" data-action="view" data-id="${student.id}"><span class="status-dot"></span><span class="insight-name"><strong>${student.name}</strong><small>${percent(student).toFixed(1)}% performance · ${attendance(student)}% attendance</small></span><span class="risk-label">Review</span></button>`).join('') || '<p class="empty-note">All students are on track.</p>'}</article></section>
        <section class="content-section" id="students"><div class="section-header"><div><h2>All students <span>${shown.length}</span></h2><p>Manage and keep track of student performance.</p></div><div class="table-tools"><label class="search"><span>⌕</span><input id="search" type="search" placeholder="Search students..." value="${searchTerm}" /></label><button class="filter-button${departmentFilter !== 'All' ? ' selected' : ''}" type="button" data-action="filter">☷ <span>${departmentFilter === 'All' ? 'Filter' : departmentFilter}</span></button></div></div>
          <div class="table-wrap"><table><thead><tr><th>Student <span>↕</span></th><th>Student ID</th><th>Department</th><th>Performance</th><th>Attendance</th><th>Grade</th><th></th></tr></thead><tbody>${shown.length ? shown.map(studentRow).join('') : '<tr><td class="empty" colspan="7">No students match your search.</td></tr>'}</tbody></table></div>
          <div class="table-footer"><span>Showing ${shown.length} of ${students.length} students</span><div class="pagination"><button type="button" disabled>‹</button><button type="button" class="current">1</button><button type="button" disabled>›</button></div></div>
        </section>
      </main>
    </div>
    ${activeStudentId !== null ? studentDialog(activeStudentId === 'new' ? null : students.find((student) => student.id === activeStudentId)) : ''}
    ${reportOpen ? reportDialog() : ''}
    ${notificationsOpen ? notificationDialog() : ''}
    ${profileStudentId !== null ? profileDialog(students.find((student) => student.id === profileStudentId)) : ''}
    ${accountOpen ? accountDialog() : ''}
    ${helpOpen ? helpDialog() : ''}
  `;
  bindEvents();
}

function renderAuth() {
  document.body.classList.toggle('dark-mode', darkMode);
  app.innerHTML = `<main class="auth-page"><section class="auth-visual"><div class="auth-brand"><span class="brand-mark">S</span><span>Student<span class="brand-muted">Hub</span></span></div><div class="auth-visual-copy"><p class="eyebrow">STUDENT SUCCESS, SIMPLIFIED</p><h1>Keep every student moving forward.</h1><p>Manage records, understand performance, and make better academic decisions from one focused workspace.</p></div><div class="auth-stat"><strong>2025 / 26</strong><span>Academic workspace</span></div></section><section class="auth-panel"><div class="auth-panel-inner"><div class="auth-mobile-brand"><span class="brand-mark">S</span><strong>Student<span class="brand-muted">Hub</span></strong></div><div class="auth-heading"><p class="eyebrow">${authMode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</p><h2>${authMode === 'login' ? 'Sign in to your workspace' : 'Create your account'}</h2><p>${authMode === 'login' ? 'Enter your details to continue managing your students.' : 'Set up your account and start organizing your academic workspace.'}</p></div><div class="auth-tabs"><button type="button" class="auth-tab${authMode === 'login' ? ' active' : ''}" data-auth-mode="login">Sign in</button><button type="button" class="auth-tab${authMode === 'register' ? ' active' : ''}" data-auth-mode="register">Register</button></div><form id="auth-form" class="auth-form">${authMode === 'register' ? '<label>Full name<input name="name" type="text" autocomplete="name" placeholder="e.g. Alex Morgan" required></label>' : ''}<label>Email address<input name="email" type="email" autocomplete="email" placeholder="you@example.com" required></label><label>Password<input name="password" type="password" autocomplete="${authMode === 'login' ? 'current-password' : 'new-password'}" placeholder="At least 8 characters" required></label>${authMode === 'register' ? '<label>Confirm password<input name="confirmPassword" type="password" autocomplete="new-password" placeholder="Repeat your password" required></label>' : ''}<p class="form-error" id="auth-error">${authMessage}</p><button class="primary-button auth-submit" type="submit">${authMode === 'login' ? 'Sign in' : 'Create account'} <span>→</span></button></form><p class="auth-security">Your workspace is stored securely in this browser.</p></div></section></main>`;
  bindAuthEvents();
}

function bindAuthEvents() {
  document.querySelectorAll('[data-auth-mode]').forEach((button) => button.addEventListener('click', () => {
    authMode = button.dataset.authMode;
    authMessage = '';
    renderAuth();
  }));
  document.querySelector('#auth-form')?.addEventListener('submit', handleAuthSubmit);
}

function handleAuthSubmit(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  const email = String(form.get('email')).trim().toLowerCase();
  const password = String(form.get('password'));
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');

  if (authMode === 'register') {
    const name = String(form.get('name')).trim();
    const confirmPassword = String(form.get('confirmPassword'));
    if (name.length < 2) { authMessage = 'Please enter your full name.'; renderAuth(); return; }
    if (password.length < 8) { authMessage = 'Password must be at least 8 characters.'; renderAuth(); return; }
    if (password !== confirmPassword) { authMessage = 'Passwords do not match.'; renderAuth(); return; }
    if (users.some((user) => user.email === email)) { authMessage = 'An account with this email already exists.'; renderAuth(); return; }
    const user = { name, email, password };
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
    currentUser = { name, email };
  } else {
    const user = users.find((item) => item.email === email && item.password === password);
    if (!user) { authMessage = 'Email or password is incorrect.'; renderAuth(); return; }
    currentUser = { name: user.name, email: user.email };
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
  authMessage = '';
  render();
}

function studentRow(student) {
  const value = percent(student);
  return `<tr><td><button class="student-cell student-link" type="button" data-action="view" data-id="${student.id}"><div class="avatar student-avatar">${initials(student.name)}</div><div><strong>${student.name}</strong><small>${student.email}</small></div></button></td><td><span class="id">#${student.id}</span></td><td><span class="department ${student.type.toLowerCase()}">${student.type}</span></td><td><div class="performance"><div class="progress"><span style="width:${value}%"></span></div><strong>${value.toFixed(1)}%</strong></div></td><td><strong class="attendance-value ${attendance(student) < 75 ? 'low' : ''}">${attendance(student)}%</strong></td><td><span class="grade grade-${grade(student).replace('+', 'plus')}">${grade(student)}</span></td><td><div class="row-actions"><button type="button" data-action="view" data-id="${student.id}" aria-label="View ${student.name}">◉</button><button type="button" data-action="edit" data-id="${student.id}" aria-label="Edit ${student.name}">✎</button><button type="button" data-action="delete" data-id="${student.id}" aria-label="Delete ${student.name}">⌫</button></div></td></tr>`;
}

function studentDialog(student) {
  const editing = Boolean(student);
  const values = student || { id: '', name: '', age: '', email: '', type: 'Engineering', attendance: 90, marks: ['', '', '', '', ''] };
  return `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><button class="close-button" type="button" data-action="close">×</button><p class="eyebrow">${editing ? 'UPDATE RECORD' : 'NEW RECORD'}</p><h2 id="dialog-title">${editing ? 'Edit student' : 'Add a student'}</h2><p class="modal-copy">Keep the student profile, attendance, and marks up to date.</p><form id="student-form"><div class="form-grid"><label>Student ID<input name="id" type="number" min="1" required value="${values.id}" ${editing ? 'readonly' : ''}></label><label>Full name<input name="name" required value="${values.name}"></label><label>Age<input name="age" type="number" min="1" max="100" required value="${values.age}"></label><label>Email<input name="email" type="email" required value="${values.email}"></label><label>Department<select name="type"><option ${values.type === 'Engineering' ? 'selected' : ''}>Engineering</option><option ${values.type === 'Management' ? 'selected' : ''}>Management</option></select></label><label>Attendance (%)<input name="attendance" type="number" min="0" max="100" required value="${attendance(values)}"></label></div><fieldset><legend>Subject marks <span>0–100</span></legend><div class="marks-grid">${subjects.map((subject, index) => `<label>${subject}<input name="mark-${index}" type="number" min="0" max="100" required value="${values.marks[index]}"></label>`).join('')}</div></fieldset><p class="form-error" id="form-error"></p><div class="form-actions"><button class="secondary-button" type="button" data-action="close">Cancel</button><button class="primary-button" type="submit">${editing ? 'Save changes' : 'Add student'}</button></div></form></section></div>`;
}

function profileDialog(student) {
  if (!student) return '';
  const value = percent(student);
  return `<div class="modal-backdrop"><section class="modal profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title"><button class="close-button" type="button" data-action="close-profile">×</button><div class="profile-hero"><div class="avatar profile-avatar">${initials(student.name)}</div><div><p class="eyebrow">STUDENT PROFILE</p><h2 id="profile-title">${student.name}</h2><p>${student.email} · #${student.id}</p></div></div><div class="profile-stats"><div><span>Performance</span><strong>${value.toFixed(1)}%</strong></div><div><span>Grade</span><strong>${grade(student)}</strong></div><div><span>Attendance</span><strong class="${attendance(student) < 75 ? 'low' : ''}">${attendance(student)}%</strong></div></div><div class="chart-block"><div class="panel-heading"><h3>Subject performance</h3><span>Average ${value.toFixed(1)}%</span></div><div class="bar-chart">${subjects.map((subject, index) => `<div class="chart-item"><div class="bar-track"><span style="height:${student.marks[index]}%"></span></div><strong>${student.marks[index]}</strong><small>${subject}</small></div>`).join('')}</div></div><div class="form-actions"><button class="secondary-button" type="button" data-action="close-profile">Close</button><button class="primary-button" type="button" data-action="edit" data-id="${student.id}">Edit student</button></div></section></div>`;
}

function reportDialog() {
  const engineering = students.filter((student) => student.type === 'Engineering');
  const management = students.filter((student) => student.type === 'Management');
  const topStudent = [...students].sort((first, second) => percent(second) - percent(first))[0];
  const averageAttendance = students.length ? students.reduce((sum, student) => sum + attendance(student), 0) / students.length : 0;
  return `<div class="modal-backdrop"><section class="modal report-modal" role="dialog" aria-modal="true" aria-labelledby="report-title"><button class="close-button" type="button" data-action="close-report">×</button><p class="eyebrow">PERFORMANCE SNAPSHOT</p><h2 id="report-title">Student report</h2><p class="modal-copy">A quick overview of the current academic records.</p><div class="report-grid"><div><span>Total students</span><strong>${students.length}</strong></div><div><span>Average performance</span><strong>${students.length ? (students.reduce((sum, student) => sum + percent(student), 0) / students.length).toFixed(1) : '0.0'}%</strong></div><div><span>Average attendance</span><strong>${averageAttendance.toFixed(1)}%</strong></div><div><span>At-risk students</span><strong class="${atRiskStudents().length ? 'low' : ''}">${atRiskStudents().length}</strong></div><div><span>Engineering</span><strong>${engineering.length}</strong></div><div><span>Management</span><strong>${management.length}</strong></div></div><div class="top-student"><span>Top performer</span><strong>${topStudent ? `${topStudent.name} · ${percent(topStudent).toFixed(1)}%` : 'No records yet'}</strong></div><div class="form-actions"><button class="secondary-button" type="button" data-action="close-report">Close</button></div></section></div>`;
}

function notificationDialog() {
  return `<div class="modal-backdrop"><section class="modal compact-modal" role="dialog" aria-modal="true" aria-labelledby="notification-title"><button class="close-button" type="button" data-action="close-notifications">×</button><p class="eyebrow">NOTIFICATIONS</p><h2 id="notification-title">You are all caught up</h2><p class="modal-copy">There are no new student updates or administrative alerts.</p><div class="form-actions"><button class="secondary-button" type="button" data-action="close-notifications">Close</button></div></section></div>`;
}

function accountDialog() {
  return `<div class="modal-backdrop"><section class="modal compact-modal account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title"><button class="close-button" type="button" data-action="close-account">×</button><div class="account-heading"><div class="avatar profile-avatar">${initials(currentUser.name)}</div><div><p class="eyebrow">ACCOUNT</p><h2 id="account-title">${currentUser.name}</h2><p>${currentUser.email}</p></div></div><div class="account-actions"><button class="secondary-button" type="button" data-action="close-account">Close</button><button class="primary-button" type="button" data-action="logout">Sign out</button></div></section></div>`;
}

function helpDialog() {
  return `<div class="modal-backdrop"><section class="modal compact-modal help-modal" role="dialog" aria-modal="true" aria-labelledby="help-title"><button class="close-button" type="button" data-action="close-help">×</button><p class="eyebrow">QUICK GUIDE</p><h2 id="help-title">How can we help?</h2><p class="modal-copy">Use the workspace to keep student records clear and up to date.</p><div class="help-list"><div><strong>Add or update students</strong><span>Use Add student or the edit icon in the student table.</span></div><div><strong>Review performance</strong><span>Open any student profile to see marks, grades, and attendance.</span></div><div><strong>Find records quickly</strong><span>Search by name, email, ID, or cycle the department filter.</span></div></div><div class="form-actions"><button class="secondary-button" type="button" data-action="close-help">Close</button></div></section></div>`;
}

function bindEvents() {
}

function handleAppClick(event) {
  const target = event.target.closest('[data-action], [data-scroll]');
  if (!target || !app.contains(target)) return;
  const action = target.dataset.action;
  if (target.dataset.scroll) {
    document.querySelector(`#${target.dataset.scroll}`)?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (action === 'add') { activeStudentId = 'new'; render(); }
  if (action === 'edit') { activeStudentId = Number(target.dataset.id); profileStudentId = null; render(); }
  if (action === 'view') { profileStudentId = Number(target.dataset.id); render(); }
  if (action === 'close') { activeStudentId = null; render(); }
  if (action === 'close-report') { reportOpen = false; render(); }
  if (action === 'close-notifications') { notificationsOpen = false; render(); }
  if (action === 'close-profile') { profileStudentId = null; render(); }
  if (action === 'close-account') { accountOpen = false; render(); }
  if (action === 'close-help') { helpOpen = false; render(); }
  if (action === 'delete') deleteStudent(Number(target.dataset.id));
  if (action === 'report') { reportOpen = true; render(); }
  if (action === 'notifications') { notificationsOpen = true; render(); }
  if (action === 'account') { accountOpen = true; render(); }
  if (action === 'help') { helpOpen = true; render(); }
  if (action === 'theme') { darkMode = !darkMode; localStorage.setItem('student-management-theme', darkMode ? 'dark' : 'light'); render(); }
  if (action === 'logout') logout();
  if (action === 'filter') {
    departmentFilter = departmentFilter === 'All' ? 'Engineering' : departmentFilter === 'Engineering' ? 'Management' : 'All';
    render();
  }
}

function handleAppInput(event) {
  if (event.target.id !== 'search') return;
  searchTerm = event.target.value;
  render();
  document.querySelector('#search')?.focus();
}

function logout() {
  currentUser = null;
  authMode = 'login';
  authMessage = '';
  localStorage.removeItem(SESSION_KEY);
  render();
}

function saveStudent(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  const id = Number(form.get('id'));
  const record = { id, name: form.get('name').trim(), age: Number(form.get('age')), email: form.get('email').trim(), type: form.get('type'), attendance: Number(form.get('attendance')), marks: subjects.map((_, index) => Number(form.get(`mark-${index}`))) };
  const error = document.querySelector('#form-error');
  if (!record.name || record.age < 1 || !record.email || record.attendance < 0 || record.attendance > 100 || record.marks.some((mark) => mark < 0 || mark > 100)) { error.textContent = 'Please complete every field with valid values.'; return; }
  if (activeStudentId === 'new' && students.some((student) => student.id === id)) { error.textContent = 'A student with this ID already exists.'; return; }
  students = activeStudentId === 'new' ? [...students, record] : students.map((student) => student.id === activeStudentId ? record : student);
  persist(); activeStudentId = null; render();
}

function deleteStudent(id) {
  const student = students.find((item) => item.id === id);
  if (!student || !window.confirm(`Delete ${student.name}?`)) return;
  students = students.filter((item) => item.id !== id); persist(); render();
}

function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(students)); }
render();
