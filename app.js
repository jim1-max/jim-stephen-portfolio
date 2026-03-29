import { db, auth } from './firebase-config.js';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Utility: Show Toast
window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000); // 3 seconds total
}

// --- PUBLIC PAGE LOGIC ---
if (document.getElementById('projects-container')) {
    // Load projects from Firestore
    const projectsContainer = document.getElementById('projects-container');
    
    const loadProjects = async () => {
        projectsContainer.innerHTML = '<div class="col-span-full text-center text-gray-500 py-10">Loading projects...</div>';
        try {
            const querySnapshot = await getDocs(collection(db, "projects"));
            if(querySnapshot.empty) {
                projectsContainer.innerHTML = '<div class="col-span-full text-center text-gray-500 py-10">No projects found.</div>';
                return;
            }
            
            projectsContainer.innerHTML = '';
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                const card = document.createElement('div');
                card.className = "bg-white rounded-xl overflow-hidden shadow-lg card-hover transition-all duration-300 border border-gray-100 flex flex-col";
                card.innerHTML = `
                    <div class="h-48 overflow-hidden">
                        <img src="${data.imageUrl}" alt="${data.title}" class="w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image';">
                    </div>
                    <div class="p-6 flex flex-col flex-grow">
                        <h3 class="text-xl font-bold mb-2 break-words">${data.title}</h3>
                        <p class="text-gray-600 mb-4 flex-grow break-words text-sm">${data.description}</p>
                        <div class="mb-4 flex flex-wrap gap-2 text-xs text-gray-700 italic border-t pt-2 mt-auto">
                            <b>Tech:</b> ${data.technologies}
                        </div>
                        <a href="${data.link}" target="_blank" class="text-center btn-cta py-2 px-4 rounded-lg block w-full mt-2">Live Demo</a>
                    </div>
                `;
                projectsContainer.appendChild(card);
            });
        } catch (error) {
            console.error("Error loading projects: ", error);
            projectsContainer.innerHTML = '<div class="col-span-full text-center text-red-500 py-10">Failed to load projects. Ensure Firebase is configured correctly.</div>';
        }
    };
    
    loadProjects();
}

// --- ADMIN PANEL LOGIC ---
if (document.getElementById('admin-login-section')) {
    const loginSection = document.getElementById('admin-login-section');
    const dashboardSection = document.getElementById('admin-dashboard-section');
    const loginForm = document.getElementById('login-form');
    const projectForm = document.getElementById('project-form');
    const projectsList = document.getElementById('admin-projects-list');
    const logoutBtn = document.getElementById('logout-btn');
    const modal = document.getElementById('project-modal');
    const addProjectBtn = document.getElementById('add-project-btn');
    const closeModalBtn = document.getElementById('close-modal');
    
    let currentEditId = null;

    // Check Auth State
    onAuthStateChanged(auth, (user) => {
        if (user) {
            loginSection.classList.add('hidden');
            dashboardSection.classList.remove('hidden');
            loadAdminProjects();
        } else {
            loginSection.classList.remove('hidden');
            dashboardSection.classList.add('hidden');
        }
    });

    // Login
    if(loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const btn = loginForm.querySelector('button');
            const originalText = btn.textContent;
            
            try {
                btn.textContent = 'Logging in...';
                btn.disabled = true;
                await signInWithEmailAndPassword(auth, email, password);
                showToast("Logged in successfully!", "success");
            } catch (error) {
                console.error("Login Error", error);
                showToast(error.message, "error");
            } finally {
                btn.textContent = originalText;
                btn.disabled = false;
            }
        });
    }

    // Logout
    if(logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            signOut(auth);
            showToast("Logged out.", "success");
        });
    }
    
    // Modal controls
    if(addProjectBtn) {
        addProjectBtn.addEventListener('click', () => {
            currentEditId = null;
            document.getElementById('modal-title').textContent = 'Add New Project';
            projectForm.reset();
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            document.body.classList.add('modal-open');
        });
    }
    if(closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            document.body.classList.remove('modal-open');
        });
    }

    // Load Projects for Admin
    const loadAdminProjects = () => {
        // Real-time listener
        onSnapshot(collection(db, "projects"), (snapshot) => {
            projectsList.innerHTML = '';
            if(snapshot.empty) {
                projectsList.innerHTML = '<tr><td colspan="4" class="px-6 py-4 text-center text-gray-500">No projects found.</td></tr>';
                return;
            }
            
            snapshot.forEach((documentSnapshot) => {
                const data = documentSnapshot.data();
                const id = documentSnapshot.id;
                
                const tr = document.createElement('tr');
                tr.className = "border-b hover:bg-gray-50";
                tr.innerHTML = `
                    <td class="px-6 py-4">
                        <div class="flex items-center">
                            <div class="h-10 w-10 flex-shrink-0 bg-gray-200 overflow-hidden rounded-md border">
                                <img class="h-full w-full object-cover" src="${data.imageUrl}" alt="" onerror="this.src='https://via.placeholder.com/50?text=None';">
                            </div>
                            <div class="ml-4">
                                <div class="text-sm font-medium text-gray-900">${data.title}</div>
                            </div>
                        </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-gray-500 max-w-xs truncate">${data.technologies}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <a href="${data.link}" target="_blank" class="text-blue-600 hover:text-blue-900 text-sm">View Demo</a>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button class="text-indigo-600 hover:text-indigo-900 mr-4 edit-btn" data-id="${id}">Edit</button>
                        <button class="text-red-600 hover:text-red-900 delete-btn" data-id="${id}">Delete</button>
                    </td>
                `;
                projectsList.appendChild(tr);
            });
            
            // Attach event listeners for edit and delete buttons
            document.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const id = e.target.getAttribute('data-id');
                    try {
                        const projectDoc = await getDocs(collection(db, "projects"));
                        let projectData = null;
                        projectDoc.forEach(d => {
                            if(d.id === id) projectData = d.data();
                        });
                        
                        if(projectData) {
                            currentEditId = id;
                            document.getElementById('modal-title').textContent = 'Edit Project';
                            document.getElementById('title').value = projectData.title;
                            document.getElementById('description').value = projectData.description;
                            document.getElementById('imageUrl').value = projectData.imageUrl;
                            document.getElementById('technologies').value = projectData.technologies;
                            document.getElementById('link').value = projectData.link;
                            
                            modal.classList.remove('hidden');
                            modal.classList.add('flex');
                            document.body.classList.add('modal-open');
                        }
                    } catch(err) {
                        showToast("Error fetching project details.", "error");
                    }
                });
            });
            
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const id = e.target.getAttribute('data-id');
                    if(confirm("Are you sure you want to delete this project?")) {
                        try {
                            await deleteDoc(doc(db, "projects", id));
                            showToast("Project deleted successfully.", "success");
                        } catch(err) {
                            showToast("Error deleting project: " + err.message, "error");
                        }
                    }
                });
            });
        }, (error) => {
            console.error("Snapshot error: ", error);
            showToast("Failed to sync projects: " + error.message, "error");
        });
    };

    // Save Project (Add or Update)
    if(projectForm) {
        projectForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = document.getElementById('title').value;
            const description = document.getElementById('description').value;
            const imageUrl = document.getElementById('imageUrl').value;
            const technologies = document.getElementById('technologies').value;
            const link = document.getElementById('link').value;
            const btn = projectForm.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            
            const projectData = { title, description, imageUrl, technologies, link, updatedAt: new Date() };

            try {
                btn.textContent = 'Saving...';
                btn.disabled = true;
                
                if(currentEditId) {
                    await updateDoc(doc(db, "projects", currentEditId), projectData);
                    showToast("Project updated successfully!", "success");
                } else {
                    projectData.createdAt = new Date();
                    await addDoc(collection(db, "projects"), projectData);
                    showToast("Project added successfully!", "success");
                }
                
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                document.body.classList.remove('modal-open');
                projectForm.reset();
            } catch (error) {
                console.error("Save Error", error);
                showToast("Error saving project: " + error.message, "error");
            } finally {
                btn.textContent = originalText;
                btn.disabled = false;
            }
        });
    }
}
