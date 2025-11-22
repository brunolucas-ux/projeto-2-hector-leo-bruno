const API_URL = 'http://localhost:3000/api';

// State
let state = {
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    events: [],
    registrations: []
};

// DOM Elements
const app = document.getElementById('app');
const navLinks = document.getElementById('navLinks');
const eventModal = document.getElementById('eventModal');
const modalBody = document.getElementById('modalBody');

// Router
const routes = {
    'home': renderHome,
    'login': renderLogin,
    'register': renderRegister,
    'events': renderEvents,
    'dashboard': renderDashboard,
    'blogs': renderBlogs
};

function navigate(route) {
    if (route === 'dashboard' && !state.token) return navigate('login');
    // if ((route === 'login' || route === 'register') && state.token) return navigate('events'); // Allow access to blogs even if logged in

    const renderer = routes[route] || renderHome;
    renderer();
    updateNavbar();
    window.scrollTo(0, 0);
}

// Navbar
function updateNavbar() {
    if (state.user) {
        navLinks.innerHTML = `
            <a href="#" onclick="navigate('events')">Eventos</a>
            <a href="#" onclick="navigate('blogs')">Blogs</a>
            <a href="#" onclick="navigate('dashboard')">Meus Eventos</a>
            <span style="color: var(--primary); font-weight: 600;">${state.user.name}</span>
            <a href="#" onclick="logout()" class="btn-outline" style="padding: 0.5rem 1rem; border-radius: 8px;">Sair</a>
        `;
    } else {
        navLinks.innerHTML = `
            <a href="#" onclick="navigate('events')">Eventos</a>
            <a href="#" onclick="navigate('blogs')">Blogs</a>
            <a href="#" onclick="navigate('login')">Entrar</a>
            <a href="#" onclick="navigate('register')" class="btn-primary" style="padding: 0.5rem 1.2rem;">Registar</a>
        `;
    }
}

// ... (keep existing views)

async function renderBlogs() {
    app.innerHTML = '<div class="container" style="padding-top: 4rem;"><p style="text-align: center;">Carregando blogs...</p></div>';
    try {
        const res = await fetch(`${API_URL}/blogs`);
        const data = await res.json();
        const blogs = data.blogs;

        app.innerHTML = `
            <div class="container animate-fade-in" style="padding-top: 2rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <h2 class="section-title" style="margin-bottom: 0;">Comunidade <span class="text-gradient">Tech</span></h2>
                    ${state.user ? `<button onclick="openBlogModal()" class="btn btn-primary">Escrever Post</button>` : ''}
                </div>
                
                <div class="grid">
                    ${blogs.map(blog => `
                        <div class="card">
                            <div style="margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${blog.author_name}" style="width: 30px; height: 30px; border-radius: 50%;">
                                <span style="color: var(--text-muted); font-size: 0.9rem;">${blog.author_name}</span>
                                <span style="color: var(--text-muted); font-size: 0.8rem;">• ${new Date(blog.created_at).toLocaleDateString()}</span>
                            </div>
                            <h3>${blog.title}</h3>
                            <p style="color: var(--text-muted); margin-bottom: 1.5rem; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;">
                                ${blog.content}
                            </p>
                            ${blog.external_link ? `
                                <a href="${blog.external_link}" target="_blank" class="btn btn-outline" style="width: 100%; text-align: center; display: block;">Ler Artigo Completo ↗</a>
                            ` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } catch (err) {
        showToast('Erro ao carregar blogs', 'error');
    }
}

// Blog Modal
function openBlogModal() {
    modalBody.innerHTML = `
        <h2 style="font-size: 1.5rem; margin-bottom: 1.5rem;">Criar Novo Post</h2>
        <form onsubmit="handleCreateBlog(event)">
            <div class="form-group">
                <label class="form-label">Título</label>
                <input type="text" name="title" class="form-input" required placeholder="Ex: O Futuro da IA">
            </div>
            <div class="form-group">
                <label class="form-label">Conteúdo (Resumo ou Texto Completo)</label>
                <textarea name="content" class="form-input" rows="5" required placeholder="Escreva aqui..."></textarea>
            </div>
            <div class="form-group">
                <label class="form-label">Link Externo (Opcional)</label>
                <input type="url" name="external_link" class="form-input" placeholder="https://meublog.com/artigo">
            </div>
            <div style="display: flex; justify-content: flex-end; gap: 1rem;">
                <button type="button" onclick="closeModal()" class="btn btn-outline">Cancelar</button>
                <button type="submit" class="btn btn-primary">Publicar</button>
            </div>
        </form>
    `;
    eventModal.classList.add('active');
}

async function handleCreateBlog(e) {
    e.preventDefault();
    const title = e.target.title.value;
    const content = e.target.content.value;
    const external_link = e.target.external_link.value;

    try {
        const res = await fetch(`${API_URL}/blogs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({ title, content, external_link })
        });
        const data = await res.json();

        if (res.ok) {
            showToast('Post publicado com sucesso!');
            closeModal();
            renderBlogs();
        } else {
            showToast(data.message || 'Erro ao publicar', 'error');
        }
    } catch (err) {
        showToast('Erro de conexão', 'error');
    }
}

// Views
function renderHome() {
    app.innerHTML = `
        <section class="hero animate-fade-in">
            <div class="container">
                <h1>O Futuro da Tecnologia <br><span class="text-gradient">Começa Aqui</span></h1>
                <p>Junte-se aos líderes da indústria, desenvolvedores e visionários no maior evento de tecnologia do ano.</p>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button onclick="navigate('events')" class="btn btn-primary">Explorar Eventos</button>
                    ${!state.user ? `<button onclick="navigate('register')" class="btn btn-outline">Criar Conta Grátis</button>` : ''}
                </div>
            </div>
        </section>

        <section class="container" style="margin-bottom: 4rem;">
            <h2 class="section-title">Palestrantes em Destaque</h2>
            <div class="speakers-grid">
                ${[1, 2, 3, 4].map(i => `
                    <div class="speaker-card card">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${i}" class="speaker-img" alt="Speaker">
                        <h3>Tech Leader ${i}</h3>
                        <p style="color: var(--text-muted); font-size: 0.9rem;">Senior Engineer @ BigTech</p>
                    </div>
                `).join('')}
            </div>
        </section>

        <section class="container" style="margin-bottom: 4rem;">
            <h2 class="section-title">O que dizem sobre nós</h2>
            <div class="grid">
                <div class="card">
                    <p style="font-style: italic; margin-bottom: 1rem;">"O melhor evento de tecnologia que já participei. A organização e o conteúdo foram impecáveis."</p>
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" style="width: 40px; height: 40px; border-radius: 50%;">
                        <div>
                            <strong>João Silva</strong><br>
                            <span style="font-size: 0.8rem; color: var(--text-muted);">Dev Full Stack</span>
                        </div>
                    </div>
                </div>
                <div class="card">
                    <p style="font-style: italic; margin-bottom: 1rem;">"Networking incrível e palestras de altíssimo nível. Mal posso esperar pelo próximo ano!"</p>
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka" style="width: 40px; height: 40px; border-radius: 50%;">
                        <div>
                            <strong>Maria Santos</strong><br>
                            <span style="font-size: 0.8rem; color: var(--text-muted);">Product Manager</span>
                        </div>
                    </div>
                </div>
                <div class="card">
                    <p style="font-style: italic; margin-bottom: 1rem;">"A plataforma de inscrição é super intuitiva e o evento foi transformador para minha carreira."</p>
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Bob" style="width: 40px; height: 40px; border-radius: 50%;">
                        <div>
                            <strong>Pedro Costa</strong><br>
                            <span style="font-size: 0.8rem; color: var(--text-muted);">CTO @ Startup</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    `;
}

function renderLogin() {
    app.innerHTML = `
        <div class="container animate-fade-in">
            <div class="form-container">
                <h2 style="text-align: center; margin-bottom: 2rem; font-size: 2rem;">Bem-vindo de volta</h2>
                <form onsubmit="handleLogin(event)">
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" name="email" class="form-input" placeholder="seu@email.com" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Password</label>
                        <input type="password" name="password" class="form-input" placeholder="••••••••" required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Entrar na Plataforma</button>
                </form>
                <p style="text-align: center; margin-top: 1.5rem; color: var(--text-muted);">
                    Ainda não tem conta? <a href="#" onclick="navigate('register')" style="color: var(--primary);">Registe-se gratuitamente</a>
                </p>
            </div>
        </div>
    `;
}

function renderRegister() {
    app.innerHTML = `
        <div class="container animate-fade-in">
            <div class="form-container">
                <h2 style="text-align: center; margin-bottom: 2rem; font-size: 2rem;">Crie sua conta</h2>
                <form onsubmit="handleRegister(event)">
                    <div class="form-group">
                        <label class="form-label">Nome Completo</label>
                        <input type="text" name="name" class="form-input" placeholder="João Silva" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" name="email" class="form-input" placeholder="seu@email.com" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Password</label>
                        <input type="password" name="password" class="form-input" placeholder="••••••••" required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Começar Agora</button>
                </form>
                <p style="text-align: center; margin-top: 1.5rem; color: var(--text-muted);">
                    Já tem conta? <a href="#" onclick="navigate('login')" style="color: var(--primary);">Entrar</a>
                </p>
            </div>
        </div>
    `;
}

async function renderEvents() {
    app.innerHTML = '<div class="container" style="padding-top: 4rem;"><p style="text-align: center;">Carregando experiências...</p></div>';
    try {
        const res = await fetch(`${API_URL}/events`);
        const data = await res.json();
        state.events = data.events;

        app.innerHTML = `
            <div class="container animate-fade-in" style="padding-top: 2rem;">
                <h2 class="section-title">Próximos <span class="text-gradient">Eventos</span></h2>
                <div class="grid">
                    ${state.events.map(event => `
                        <div class="card">
                            <div style="margin-bottom: 1rem;">
                                <span style="background: rgba(99, 102, 241, 0.2); color: var(--primary); padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600;">
                                    ${new Date(event.date).toLocaleDateString()}
                                </span>
                            </div>
                            <h3>${event.title}</h3>
                            <div class="card-meta">
                                <span>📍 ${event.location}</span>
                                <span>👥 ${event.capacity} vagas</span>
                            </div>
                            <p style="color: var(--text-muted); margin-bottom: 1.5rem; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
                                ${event.description}
                            </p>
                            <div style="display: flex; gap: 0.5rem;">
                                <button onclick="openEventModal(${event.id})" class="btn btn-outline" style="flex: 1; font-size: 0.9rem;">Detalhes</button>
                                <button onclick="registerForEvent(${event.id})" class="btn btn-primary" style="flex: 1; font-size: 0.9rem;">Inscrever</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } catch (err) {
        showToast('Erro ao carregar eventos', 'error');
    }
}

async function renderDashboard() {
    app.innerHTML = '<div class="container" style="padding-top: 4rem;"><p style="text-align: center;">Carregando seu painel...</p></div>';
    try {
        const res = await fetch(`${API_URL}/registrations`, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        const data = await res.json();
        state.registrations = data.registrations;

        if (state.registrations.length === 0) {
            app.innerHTML = `
                <div class="container animate-fade-in" style="padding-top: 2rem;">
                    <h2 class="section-title">Meus Eventos</h2>
                    <div class="card" style="text-align: center; padding: 4rem;">
                        <h3 style="margin-bottom: 1rem;">Sua agenda está vazia</h3>
                        <p style="color: var(--text-muted); margin-bottom: 2rem;">Explore os eventos disponíveis e comece a sua jornada.</p>
                        <button onclick="navigate('events')" class="btn btn-primary">Explorar Eventos</button>
                    </div>
                </div>
            `;
            return;
        }

        app.innerHTML = `
            <div class="container animate-fade-in" style="padding-top: 2rem;">
                <h2 class="section-title">Minhas <span class="text-gradient">Inscrições</span></h2>
                <div class="grid">
                    ${state.registrations.map(reg => `
                        <div class="card">
                            <div style="position: absolute; top: 1rem; right: 1rem;">
                                <span style="background: rgba(16, 185, 129, 0.2); color: #34d399; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.7rem; font-weight: 600;">CONFIRMADO</span>
                            </div>
                            <h3 style="margin-top: 1rem;">${reg.title}</h3>
                            <div class="card-meta">
                                <span>📅 ${new Date(reg.date).toLocaleDateString()}</span>
                                <span>📍 ${reg.location}</span>
                            </div>
                            <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border);">
                                <button onclick="cancelRegistration(${reg.id})" class="btn btn-danger" style="width: 100%; font-size: 0.9rem;">Cancelar Inscrição</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } catch (err) {
        showToast('Erro ao carregar inscrições', 'error');
    }
}

// Modal Logic
function openEventModal(eventId) {
    const event = state.events.find(e => e.id === eventId);
    if (!event) return;

    modalBody.innerHTML = `
        <h2 style="font-size: 2rem; margin-bottom: 1rem;">${event.title}</h2>
        <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem; color: var(--text-muted);">
            <span>📅 ${new Date(event.date).toLocaleString()}</span>
            <span>📍 ${event.location}</span>
        </div>
        <p style="line-height: 1.8; margin-bottom: 2rem; color: var(--text-main);">
            ${event.description}
        </p>
        <div style="display: flex; justify-content: flex-end; gap: 1rem;">
            <button onclick="closeModal()" class="btn btn-outline">Fechar</button>
            <button onclick="registerForEvent(${event.id}); closeModal()" class="btn btn-primary">Garantir Vaga</button>
        </div>
    `;
    eventModal.classList.add('active');
}

function closeModal(e) {
    if (e && e.target !== eventModal && e.target.closest('.modal-content')) return;
    eventModal.classList.remove('active');
}

// Actions (Login, Register, etc - kept same logic but updated UI feedback if needed)
async function handleLogin(e) {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok) {
            state.token = data.token;
            state.user = data.user;
            localStorage.setItem('token', state.token);
            localStorage.setItem('user', JSON.stringify(state.user));
            showToast(`Bem-vindo de volta, ${state.user.name}!`);
            navigate('events');
        } else {
            showToast(data.message || 'Erro no login', 'error');
        }
    } catch (err) {
        showToast('Erro de conexão', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = e.target.name.value;
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();

        if (res.ok) {
            state.token = data.token;
            state.user = data.user;
            localStorage.setItem('token', state.token);
            localStorage.setItem('user', JSON.stringify(state.user));
            showToast('Conta criada com sucesso! Bem-vindo!');
            navigate('events');
        } else {
            showToast(data.message || 'Erro no registo', 'error');
        }
    } catch (err) {
        showToast('Erro de conexão', 'error');
    }
}

function logout() {
    state.token = null;
    state.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showToast('Sessão terminada. Até logo!');
    navigate('home');
}

async function registerForEvent(eventId) {
    if (!state.token) {
        showToast('Faça login para se inscrever', 'error');
        navigate('login');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/registrations/${eventId}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        const data = await res.json();

        if (res.ok) {
            showToast('Inscrição confirmada com sucesso!');
            navigate('dashboard');
        } else {
            showToast(data.message || 'Erro ao inscrever', 'error');
        }
    } catch (err) {
        showToast('Erro de conexão', 'error');
    }
}

async function cancelRegistration(regId) {
    if (!confirm('Tem a certeza que deseja cancelar esta inscrição?')) return;

    try {
        const res = await fetch(`${API_URL}/registrations/${regId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${state.token}` }
        });

        if (res.ok) {
            showToast('Inscrição cancelada');
            renderDashboard();
        } else {
            const data = await res.json();
            showToast(data.message || 'Erro ao cancelar', 'error');
        }
    } catch (err) {
        showToast('Erro de conexão', 'error');
    }
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.borderLeft = type === 'error' ? '4px solid #ef4444' : '4px solid #10b981';
    toast.style.padding = '1rem 1.5rem';
    toast.style.borderRadius = '8px';
    toast.style.marginTop = '0.5rem';
    toast.style.animation = 'fadeIn 0.3s ease-out';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Init
window.addEventListener('load', () => {
    updateNavbar();
    navigate('home');
});
