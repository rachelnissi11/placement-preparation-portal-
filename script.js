let currentUser = null;

// Initialize user progress if not exists
function initUserProgress(email) {
    const progressKey = `progress_${email}`;
    let progress = JSON.parse(sessionStorage.getItem(progressKey));
    
    if (!progress) {
        progress = {
            skills: {
                dsa: 0,
                aptitude: 0,
                systemDesign: 0,
                dbms: 0,
                interview: 0
            },
            stats: {
                quizzesCompleted: 0,
                problemsSolved: 0,
                averageScore: 0,
                currentStreak: 0,
                totalProblems: 0,
                learningTime: 0
            }
        };
        sessionStorage.setItem(progressKey, JSON.stringify(progress));
    }
    
    return progress;
}

// Update user progress
function updateUserProgress(category, value) {
    if (!currentUser) return;
    
    const progressKey = `progress_${currentUser.email}`;
    const progress = JSON.parse(sessionStorage.getItem(progressKey));
    
    if (category === 'quiz') {
        progress.stats.quizzesCompleted += 1;
        progress.stats.averageScore = Math.min(100, progress.stats.averageScore + value);
        
        // Update related skill
        if (value > 0) {
            progress.skills.aptitude = Math.min(100, progress.skills.aptitude + 5);
        }
    } else if (category === 'coding') {
        progress.stats.problemsSolved += 1;
        progress.stats.totalProblems += 1;
        progress.skills.dsa = Math.min(100, progress.skills.dsa + 3);
    } else if (category === 'interview') {
        progress.skills.interview = Math.min(100, progress.skills.interview + 5);
    }
    
    sessionStorage.setItem(progressKey, JSON.stringify(progress));
    updateProgressDisplay();
}

// Display user progress
function updateProgressDisplay() {
    if (!currentUser) return;
    
    const progressKey = `progress_${currentUser.email}`;
    const progress = JSON.parse(sessionStorage.getItem(progressKey));
    
    // Update skill progress bars
    document.querySelectorAll('.progress-fill').forEach((bar, index) => {
        const skills = Object.values(progress.skills);
        if (skills[index] !== undefined) {
            bar.style.width = skills[index] + '%';
            bar.parentElement.previousElementSibling.querySelector('span:last-child').textContent = skills[index] + '%';
        }
    });
    
    // Update stats
    const statCards = document.querySelectorAll('.stat-card .stat-number');
    if (statCards.length >= 4) {
        statCards[0].textContent = progress.stats.quizzesCompleted;
        statCards[1].textContent = progress.stats.problemsSolved;
        statCards[2].textContent = Math.round(progress.stats.averageScore) + '%';
        statCards[3].textContent = progress.stats.currentStreak;
    }
    
    // Update progress section stats
    const progressStats = document.querySelector('#progressSection .stats-grid');
    if (progressStats) {
        const progressStatCards = progressStats.querySelectorAll('.stat-number');
        if (progressStatCards.length >= 4) {
            progressStatCards[0].textContent = progress.stats.totalProblems;
            progressStatCards[1].textContent = progress.stats.quizzesCompleted;
            progressStatCards[2].textContent = progress.stats.learningTime + 'h';
            progressStatCards[3].textContent = progress.stats.currentStreak;
        }
    }
}

function showRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
    document.getElementById('loginError').textContent = '';
}

function showLogin() {
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('registerError').textContent = '';
}

function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const errorDiv = document.getElementById('registerError');
    
    errorDiv.textContent = '';
    
    if (password !== confirmPassword) {
        errorDiv.textContent = 'Passwords do not match!';
        return false;
    }
    
    const users = JSON.parse(sessionStorage.getItem('users') || '[]');
    
    if (users.find(u => u.email === email)) {
        errorDiv.textContent = 'Email already registered!';
        return false;
    }
    
    users.push({ name, email, password });
    sessionStorage.setItem('users', JSON.stringify(users));
    
    // Initialize progress for new user
    initUserProgress(email);
    
    alert('Registration successful! Please login.');
    showLogin();
    
    return false;
}

function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    
    errorDiv.textContent = '';
    
    const users = JSON.parse(sessionStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        errorDiv.textContent = 'Invalid email or password!';
        return false;
    }
    
    currentUser = user;
    sessionStorage.setItem('loggedInUser', JSON.stringify(user));
    
    // Initialize progress if not exists
    initUserProgress(user.email);
    
    showDashboard(user);
    
    return false;
}

function showDashboard(user) {
    document.getElementById('authPage').style.display = 'none';
    document.getElementById('dashboard').style.display = 'block';
    document.getElementById('userName').textContent = user.name;
    document.getElementById('welcomeName').textContent = user.name;
    
    // Update progress display
    updateProgressDisplay();
}

function logout() {
    sessionStorage.removeItem('loggedInUser');
    currentUser = null;
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('authPage').style.display = 'flex';
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
    document.getElementById('loginError').textContent = '';
    showSection('home');
}

function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all nav links
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    const sectionMap = {
        'home': 'homeSection',
        'quizzes': 'quizzesSection',
        'coding': 'codingSection',
        'interview': 'interviewSection',
        'progress': 'progressSection',
        'resume': 'resumeSection'
    };
    
    document.getElementById(sectionMap[sectionName]).classList.add('active');
    
    // Add active class to clicked nav link
    if (event && event.target) {
        event.target.classList.add('active');
    }
}

// Add event listeners to quiz buttons
function initializeQuizButtons() {
    const quizButtons = document.querySelectorAll('#quizzesSection .start-btn');
    quizButtons.forEach((btn, index) => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const quizNames = ['Aptitude', 'DSA', 'OS & DBMS', 'System Design'];
            const scores = [5, 7, 6, 8]; // Simulated scores for demo
            
            alert(`Starting ${quizNames[index]} Quiz...`);
            
            // Simulate quiz completion
            setTimeout(() => {
                updateUserProgress('quiz', scores[index]);
                alert(`Quiz completed! You scored ${scores[index] * 10} points. Your progress has been updated.`);
            }, 1000);
        });
    });
}

// Add event listeners to coding buttons
function initializeCodingButtons() {
    const codingButtons = document.querySelectorAll('#codingSection .start-btn');
    codingButtons.forEach((btn, index) => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const problemNames = ['Two Sum', 'Reverse Linked List', 'Binary Tree Traversal', 'Median of Arrays'];
            
            alert(`Opening ${problemNames[index]} problem...`);
            
            // Simulate problem completion
            setTimeout(() => {
                const solved = confirm('Did you solve this problem? Click OK if yes.');
                if (solved) {
                    updateUserProgress('coding', 1);
                    alert('Great job! Your progress has been updated.');
                }
            }, 1000);
        });
    });
}

// Add event listeners to interview buttons
function initializeInterviewButtons() {
    const interviewButtons = document.querySelectorAll('#interviewSection .start-btn');
    interviewButtons.forEach((btn, index) => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const interviewTypes = ['Technical Round', 'HR Round', 'Group Discussion'];
            
            alert(`Starting ${interviewTypes[index]} practice...`);
            
            // Simulate interview completion
            setTimeout(() => {
                const completed = confirm('Practice session completed. Click OK to update progress.');
                if (completed) {
                    updateUserProgress('interview', 1);
                    alert('Interview practice completed! Your progress has been updated.');
                }
            }, 1000);
        });
    });
}

function generateResume(event) {
    event.preventDefault();
    alert('Resume generation feature will download your resume as PDF. This is a demo version.');
    return false;
}

window.onload = function() {
    const loggedInUser = sessionStorage.getItem('loggedInUser');
    if (loggedInUser) {
        currentUser = JSON.parse(loggedInUser);
        showDashboard(currentUser);
    }
    
    // Initialize button listeners after a short delay to ensure DOM is ready
    setTimeout(() => {
        initializeQuizButtons();
        initializeCodingButtons();
        initializeInterviewButtons();
    }, 500);
};