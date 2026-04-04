// State
let currentUser = null;
let posts = [];
let users = [
    { username: "john_doe", name: "John Doe", avatar: "https://ui-avatars.com/api/?name=John+Doe&background=random", followers: 120, following: 85, isFollowing: false },
    { username: "sarah_smith", name: "Sarah Smith", avatar: "https://ui-avatars.com/api/?name=Sarah+Smith&background=random", followers: 340, following: 120, isFollowing: true },
    { username: "alex_dev", name: "Alex Developer", avatar: "https://ui-avatars.com/api/?name=Alex+Dev&background=random", followers: 95, following: 200, isFollowing: false }
];

// DOM Elements
const authOverlay = document.getElementById('authOverlay');
const navTabs = document.querySelectorAll('.nav-tab');
const viewSections = document.querySelectorAll('.view-section');
const appContainer = document.getElementById('appContainer');
const authForm = document.getElementById('authForm');
const postContent = document.getElementById('postContent');
const postBtn = document.getElementById('postBtn');
const feedContainer = document.getElementById('feedContainer');
const suggestionList = document.getElementById('suggestionList');

// Profile modal elements
const profileOverlay = document.getElementById('profileOverlay');
const closeProfileBtn = document.getElementById('closeProfileBtn');
const navProfileBtn = document.getElementById('navProfileBtn');

// Initialize App
function initApp() {
    loadMockData();
    checkAuth();
    
    authForm.addEventListener('submit', handleLogin);
    postBtn.addEventListener('click', handlePostCreation);
    closeProfileBtn.addEventListener('click', () => profileOverlay.classList.add('hidden'));
    navProfileBtn.addEventListener('click', () => openProfile(currentUser.username));
    document.getElementById('logoutBtn').addEventListener('click', logout);

    // Setup navigation tabs
    navTabs.forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab));
    });
}

function switchTab(clickedTab) {
    // Update active class on tabs
    navTabs.forEach(t => t.classList.remove('active'));
    clickedTab.classList.add('active');

    // Hide all views, show targeted view
    const targetId = clickedTab.getAttribute('data-target');
    viewSections.forEach(section => {
        section.classList.add('hidden');
    });
    document.getElementById(targetId).classList.remove('hidden');
}

// Generate an Avatar URL based on name
function getAvatarUrl(name) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6c5ce7&color=fff`;
}

// Auth Logic
function checkAuth() {
    const savedUser = localStorage.getItem('nexus_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        if (!users.find(u => u.username === currentUser.username)) {
            users.push(currentUser); // add self to users list internally
        }
        showApp();
    }
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('usernameInput').value.trim().toLowerCase().replace(/\s+/g, '_');
    const name = document.getElementById('fullNameInput').value.trim();
    
    if (!username || !name) return;

    currentUser = {
        username: username,
        name: name,
        avatar: getAvatarUrl(name),
        followers: 0,
        following: 0,
        isFollowing: false
    };

    localStorage.setItem('nexus_user', JSON.stringify(currentUser));
    
    // Check if exists in mock users, if not add
    if (!users.find(u => u.username === username)) {
         users.push(currentUser);
    }

    showApp();
}

function logout() {
    localStorage.removeItem('nexus_user');
    location.reload();
}

function showApp() {
    authOverlay.classList.add('hidden');
    appContainer.classList.remove('hidden');
    
    // Update sidebar UI
    document.getElementById('currentUserName').textContent = currentUser.name;
    document.getElementById('currentUserHandle').textContent = '@' + currentUser.username;
    
    const avatarImg = document.getElementById('currentUserAvatar');
    avatarImg.src = currentUser.avatar;
    document.querySelector('.create-avatar').src = currentUser.avatar;

    renderFeed();
    renderSuggestions();
}

// Data Mocking
function loadMockData() {
    // If no posts, generate some initial ones
    if (posts.length === 0) {
        posts = [
            {
                id: 1,
                author: users[0],
                content: "Just started exploring this new Nexus platform. The modern glassmorphism design is absolutely stunning! ✨ #design #webdev",
                time: "2h ago",
                likes: 14,
                hasLiked: false,
                comments: []
            },
            {
                id: 2,
                author: users[1],
                content: "Beautiful typography and smooth animations make such a huge difference in user experience. What do you guys think?",
                time: "4h ago",
                likes: 32,
                hasLiked: false,
                comments: [
                    { author: users[2], text: "Totally agree. Micro-interactions are key!" }
                ]
            }
        ];
    }
}

// Post Creation
function handlePostCreation() {
    const content = postContent.value.trim();
    if (!content) return;

    const newPost = {
        id: Date.now(),
        author: currentUser,
        content: content,
        time: "Just now",
        likes: 0,
        hasLiked: false,
        comments: []
    };

    posts.unshift(newPost);
    postContent.value = '';
    renderFeed();
}

// Rendering Posts
function renderFeed() {
    feedContainer.innerHTML = '';
    posts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'post glass-panel';
        
        let commentsHTML = '';
        post.comments.forEach(c => {
            commentsHTML += `
                <div class="comment">
                    <img src="${c.author.avatar}" class="avatar" alt="Avatar">
                    <div class="comment-content">
                        <b>${c.author.name}</b> ${c.text}
                    </div>
                </div>
            `;
        });

        postElement.innerHTML = `
            <div class="post-header">
                <img src="${post.author.avatar}" alt="Avatar" class="avatar" style="cursor:pointer" onclick="openProfile('${post.author.username}')">
                <div class="post-meta">
                    <div class="post-author" onclick="openProfile('${post.author.username}')">${post.author.name}</div>
                    <div class="post-handle">@${post.author.username}</div>
                </div>
                <div class="post-time">${post.time}</div>
            </div>
            <div class="post-content">
                ${post.content}
            </div>
            <div class="post-actions">
                <button class="action-btn ${post.hasLiked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
                    <i class="fa-${post.hasLiked ? 'solid' : 'regular'} fa-heart"></i>
                    <span>${post.likes}</span>
                </button>
                <button class="action-btn" onclick="toggleComments(${post.id})">
                    <i class="fa-regular fa-comment"></i>
                    <span>${post.comments.length}</span>
                </button>
                <button class="action-btn"><i class="fa-solid fa-share-nodes"></i></button>
            </div>
            <div class="comments-section" id="comments-${post.id}">
                <div class="comment-input-area">
                    <input type="text" placeholder="Write a comment..." class="comment-input" id="comment-input-${post.id}">
                    <button class="icon-btn" onclick="addComment(${post.id})"><i class="fa-solid fa-paper-plane"></i></button>
                </div>
                <div class="comment-list" id="comment-list-${post.id}">
                    ${commentsHTML}
                </div>
            </div>
        `;
        feedContainer.appendChild(postElement);
    });
}

function toggleLike(postId) {
    const post = posts.find(p => p.id === postId);
    if (post) {
        if (post.hasLiked) {
            post.likes--;
            post.hasLiked = false;
        } else {
            post.likes++;
            post.hasLiked = true;
        }
        renderFeed();
    }
}

function toggleComments(postId) {
    const section = document.getElementById(`comments-${postId}`);
    section.classList.toggle('visible');
}

function addComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    const text = input.value.trim();
    if (!text) return;

    const post = posts.find(p => p.id === postId);
    if (post) {
        post.comments.push({
            author: currentUser,
            text: text
        });
        input.value = '';
        renderFeed();
        // Keep comments open
        document.getElementById(`comments-${postId}`).classList.add('visible');
    }
}

// Side Suggestions & Following
function renderSuggestions() {
    suggestionList.innerHTML = '';
    
    // Filter out current user
    const suggestedUsers = users.filter(u => u.username !== currentUser.username).slice(0, 3);
    
    suggestedUsers.forEach(user => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.innerHTML = `
            <img src="${user.avatar}" class="avatar" style="cursor:pointer" onclick="openProfile('${user.username}')">
            <div class="suggestion-info">
                <h4 style="cursor:pointer" onclick="openProfile('${user.username}')">${user.name}</h4>
                <p>@${user.username}</p>
            </div>
            <button class="follow-btn ${user.isFollowing ? 'following' : ''}" onclick="toggleFollow('${user.username}')">
                ${user.isFollowing ? 'Following' : 'Follow'}
            </button>
        `;
        suggestionList.appendChild(item);
    });
}

function toggleFollow(username) {
    const userToFollow = users.find(u => u.username === username);
    if (userToFollow) {
        userToFollow.isFollowing = !userToFollow.isFollowing;
        
        // Update current user stats
        if (userToFollow.isFollowing) {
            currentUser.following++;
            userToFollow.followers++;
        } else {
            currentUser.following--;
            userToFollow.followers--;
        }
        
        renderSuggestions();

        // If profile modal is open for this user, trigger an update
        if (!profileOverlay.classList.contains('hidden') && document.getElementById('modalProfileHandle').textContent === `@${username}`) {
            document.getElementById('statFollowers').textContent = userToFollow.followers;
        }
        if (!profileOverlay.classList.contains('hidden') && document.getElementById('modalProfileHandle').textContent === `@${currentUser.username}`) {
             document.getElementById('statFollowing').textContent = currentUser.following;
        }
    }
}

// Profile Profile
function openProfile(username) {
    const user = users.find(u => u.username === username) || currentUser;
    
    document.getElementById('modalProfileName').textContent = user.name;
    document.getElementById('modalProfileHandle').textContent = `@${user.username}`;
    document.getElementById('modalProfileAvatar').src = user.avatar;
    document.getElementById('statFollowers').textContent = user.followers || 0;
    document.getElementById('statFollowing').textContent = user.following || 0;
    
    const profilePostsContainer = document.getElementById('profilePostsContainer');
    profilePostsContainer.innerHTML = '';
    
    // Filter posts from this user
    const userPosts = posts.filter(p => p.author.username === user.username);
    
    if (userPosts.length === 0) {
        profilePostsContainer.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No posts yet.</p>';
    } else {
        userPosts.forEach(post => {
            const tempDiv = document.createElement('div');
            tempDiv.className = 'post glass-panel';
            tempDiv.style.marginBottom = '1rem';
            tempDiv.innerHTML = `
                <div class="post-content">${post.content}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted); margin-top:0.5rem;">${post.likes} Likes · ${post.comments.length} Comments</div>
            `;
            profilePostsContainer.appendChild(tempDiv);
        });
    }

    profileOverlay.classList.remove('hidden');
}

// Start
initApp();
