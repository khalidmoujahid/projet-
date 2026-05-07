let currentStep = 1;
let students = JSON.parse(localStorage.getItem('students')) || [];
let currentUser = null;
let isAdmin = false;
let currentStudentForVerification = null;

document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    initializeDemoData();
    showSection('inscriptionSection');
});

function initializeEventListeners() {
    document.getElementById('next1').addEventListener('click', () => navigateToStep(2));
    document.getElementById('next2').addEventListener('click', () => navigateToStep(3));
    document.getElementById('next3').addEventListener('click', () => navigateToStep(4));
    
    document.getElementById('prev2').addEventListener('click', () => navigateToStep(1));
    document.getElementById('prev3').addEventListener('click', () => navigateToStep(2));
    document.getElementById('prev4').addEventListener('click', () => navigateToStep(3));

    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registrationForm').addEventListener('submit', handleRegistration);
    document.getElementById('addStudentForm').addEventListener('submit', handleAddStudent);

    document.getElementById('showInscription').addEventListener('click', () => showSection('inscriptionSection'));
    document.getElementById('showLogin').addEventListener('click', () => showSection('loginSection'));
    document.getElementById('inscriptionLink').addEventListener('click', () => showSection('inscriptionSection'));

    document.getElementById('studentLoginOption').addEventListener('click', () => selectLoginOption('student'));
    document.getElementById('adminLoginOption').addEventListener('click', () => selectLoginOption('admin'));
 
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', (e) => showAdminTab(e.target.dataset.tab));
    });
    
    document.getElementById('showAddStudentModal').addEventListener('click', showAddStudentModal);
    document.getElementById('exportStudentsData').addEventListener('click', exportStudentsData);
    document.getElementById('searchStudentsBtn').addEventListener('click', searchStudents);
    document.getElementById('filiereFilter').addEventListener('change', filterStudents);
    document.getElementById('niveauFilter').addEventListener('change', filterStudents);
    document.getElementById('statusFilter').addEventListener('change', filterStudents);

    document.getElementById('editStudentProfile').addEventListener('click', editStudentProfile);

    document.getElementById('closeStudentDetailsModal').addEventListener('click', closeStudentDetailsModal);
    document.getElementById('closeAddStudentModal').addEventListener('click', closeAddStudentModal);
    document.getElementById('cancelAddStudent').addEventListener('click', closeAddStudentModal);
    document.getElementById('closeDetailsModalBtn').addEventListener('click', closeStudentDetailsModal);
    document.getElementById('approveStudentBtn').addEventListener('click', approveStudent);
    document.getElementById('rejectStudentBtn').addEventListener('click', rejectStudent);
 
    document.getElementById('adminLogout').addEventListener('click', logout);
    document.getElementById('studentLogout').addEventListener('click', logout);
}

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.style.display = 'none';
    });
    document.getElementById('inscriptionSection').style.display = 'none';

    if (sectionId === 'inscriptionSection') {
        document.getElementById('inscriptionSection').style.display = 'flex';
    } else {
        document.getElementById(sectionId).style.display = 'block';
    }
}

function navigateToStep(step) {
    if (validateStep(currentStep)) {
        document.getElementById(`step${currentStep}`).classList.remove('active');
        document.querySelectorAll('.progress-step')[currentStep - 1].classList.remove('active');

        currentStep = step;
        document.getElementById(`step${currentStep}`).classList.add('active');
        document.querySelectorAll('.progress-step')[currentStep - 1].classList.add('active');
    }
}

function validateStep(step) {
    let isValid = true;
    document.querySelectorAll('.error-message').forEach(msg => {
        msg.style.display = 'none';
    });

    if (step === 1) {
        if (!document.getElementById('nom').value.trim()) {
            document.getElementById('nomError').style.display = 'block';
            isValid = false;
        }
        if (!document.getElementById('prenom').value.trim()) {
            document.getElementById('prenomError').style.display = 'block';
            isValid = false;
        }
    } else if (step === 2) {
        const email = document.getElementById('email').value;
        if (!email || !email.includes('@')) {
            document.getElementById('emailError').style.display = 'block';
            isValid = false;
        }
        if (!document.getElementById('telephone').value.trim()) {
            document.getElementById('telephoneError').style.display = 'block';
            isValid = false;
        }
    } else if (step === 3) {
        if (!document.getElementById('filiere').value) {
            document.getElementById('filiereError').style.display = 'block';
            isValid = false;
        }
        if (!document.getElementById('niveau').value) {
            document.getElementById('niveauError').style.display = 'block';
            isValid = false;
        }
    } else if (step === 4) {
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        if (password.length < 8) {
            document.getElementById('passwordError').style.display = 'block';
            isValid = false;
        }
        if (password !== confirmPassword) {
            document.getElementById('confirmPasswordError').style.display = 'block';
            isValid = false;
        }
        if (!document.getElementById('conditions').checked) {
            document.getElementById('conditionsError').style.display = 'block';
            isValid = false;
        }
    }

    return isValid;
}

function selectLoginOption(option) {
    document.querySelectorAll('.login-option').forEach(opt => {
        opt.classList.remove('active');
    });
    
    if (option === 'student') {
        document.getElementById('studentLoginOption').classList.add('active');
        document.getElementById('loginLabel').textContent = 'ID Étudiant';
        document.getElementById('loginId').placeholder = 'Votre ID étudiant';
    } else {
        document.getElementById('adminLoginOption').classList.add('active');
        document.getElementById('loginLabel').textContent = 'Nom d\'utilisateur';
        document.getElementById('loginId').placeholder = 'Nom d\'utilisateur admin';
    }
}

function handleLogin(e) {
    e.preventDefault();
    
    const loginId = document.getElementById('loginId').value;
    const password = document.getElementById('loginPassword').value;
    const isStudentLogin = document.getElementById('studentLoginOption').classList.contains('active');
    
    if (isStudentLogin) {
        const student = students.find(s => s.id === loginId && s.password === password);
        if (student) {
            currentUser = student;
            isAdmin = false;
            showStudentDashboard();
        } else {
            alert('ID étudiant ou mot de passe incorrect!');
        }
    } else {
        if (loginId === 'admin' && password === 'admin123') {
            currentUser = { nom: 'Administrateur', prenom: '' };
            isAdmin = true;
            showAdminDashboard();
        } else {
            alert('Identifiants administrateur incorrects!');
        }
    }
}

function handleRegistration(e) {
    e.preventDefault();
    
    if (validateStep(4)) {
        const studentId = 'ETU' + Math.floor(10000 + Math.random() * 90000);
        
        const formData = {
            id: studentId,
            nom: document.getElementById('nom').value.trim(),
            prenom: document.getElementById('prenom').value.trim(),
            dateNaissance: document.getElementById('date_naissance').value,
            email: document.getElementById('email').value.trim(),
            telephone: document.getElementById('telephone').value.trim(),
            adresse: document.getElementById('adresse').value.trim(),
            filiere: document.getElementById('filiere').value,
            niveau: document.getElementById('niveau').value,
            dateInscription: new Date().toLocaleDateString('fr-FR'),
            verificationStatus: 'pending',
            verifiedBy: '',
            verificationDate: '',
            password: document.getElementById('password').value
        };
        
        students.push(formData);
        localStorage.setItem('students', JSON.stringify(students));
        
        document.getElementById('studentId').textContent = studentId;
        document.getElementById('successMessage').style.display = 'block';
        
        setTimeout(() => {
            document.getElementById('registrationForm').reset();
            currentStep = 1;
            navigateToStep(1);
            document.getElementById('successMessage').style.display = 'none';
            alert(`Inscription réussie! Votre ID: ${studentId}\nVous pouvez maintenant vous connecter.`);
        }, 3000);
    }
}

function showAdminDashboard() {
    document.getElementById('mainHeader').style.display = 'none';
    showSection('adminSection');
    loadAdminData();
}

function showStudentDashboard() {
    document.getElementById('mainHeader').style.display = 'none';
    showSection('studentSection');
    loadStudentData();
}

function loadStudentData() {
    if (currentUser) {
        document.getElementById('studentWelcome').textContent = `Bienvenue, ${currentUser.prenom} ${currentUser.nom}!`;

        document.getElementById('studentProfileInfo').innerHTML = `
            <div class="info-item">
                <span class="info-label">Nom & Prénom:</span>
                <span class="info-value">${currentUser.nom} ${currentUser.prenom}</span>
            </div>
            <div class="info-item">
                <span class="info-label">ID Étudiant:</span>
                <span class="info-value">${currentUser.id}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Email:</span>
                <span class="info-value">${currentUser.email}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Téléphone:</span>
                <span class="info-value">${currentUser.telephone}</span>
            </div>
        `;

        document.getElementById('studentAcademicInfo').innerHTML = `
            <div class="info-item">
                <span class="info-label">Filière:</span>
                <span class="info-value">${currentUser.filiere}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Niveau:</span>
                <span class="info-value">${currentUser.niveau}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Date d'inscription:</span>
                <span class="info-value">${currentUser.dateInscription}</span>
            </div>
        `;
 
        const statusText = getVerificationStatusText(currentUser.verificationStatus);
        const statusClass = currentUser.verificationStatus === 'approved' ? 'status-approved' : 
                          currentUser.verificationStatus === 'rejected' ? 'status-rejected' : 'status-pending';
        
        document.getElementById('studentStatusInfo').innerHTML = `
            <div class="info-item">
                <span class="info-label">Statut:</span>
                <span class="info-value ${statusClass}">${statusText}</span>
            </div>
        `;
    }
}

function editStudentProfile() {
    document.getElementById('nom').value = currentUser.nom;
    document.getElementById('prenom').value = currentUser.prenom;
    document.getElementById('date_naissance').value = currentUser.dateNaissance;
    document.getElementById('email').value = currentUser.email;
    document.getElementById('telephone').value = currentUser.telephone;
    document.getElementById('adresse').value = currentUser.adresse || '';
    document.getElementById('filiere').value = currentUser.filiere;
    document.getElementById('niveau').value = currentUser.niveau;

    document.getElementById('step4').style.display = 'none';

    showSection('inscriptionSection');

    document.querySelector('.form-header h2').textContent = 'Modifier mon Profil';

    const form = document.getElementById('registrationForm');
    form.onsubmit = function(e) {
        e.preventDefault();
        updateStudentProfile();
    };
}

function updateStudentProfile() {
    if (validateStep(3)) {
        const studentIndex = students.findIndex(s => s.id === currentUser.id);
        if (studentIndex !== -1) {
            students[studentIndex] = {
                ...students[studentIndex],
                nom: document.getElementById('nom').value.trim(),
                prenom: document.getElementById('prenom').value.trim(),
                dateNaissance: document.getElementById('date_naissance').value,
                email: document.getElementById('email').value.trim(),
                telephone: document.getElementById('telephone').value.trim(),
                adresse: document.getElementById('adresse').value.trim(),
                filiere: document.getElementById('filiere').value,
                niveau: document.getElementById('niveau').value
            };
            
            currentUser = students[studentIndex];
            localStorage.setItem('students', JSON.stringify(students));
            
            alert('Profil mis à jour avec succès!');
            showStudentDashboard();
        }
    }
}

function loadAdminData() {
    students = JSON.parse(localStorage.getItem('students')) || [];
    loadStudentsTable();
    loadPendingRequests();
    loadStats();
}

function loadStudentsTable() {
    const tbody = document.getElementById('adminStudentsTableBody');
    tbody.innerHTML = '';

    if (students.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 30px;">
                    <i class="fas fa-users" style="font-size: 3rem; color: #ddd; margin-bottom: 15px; display: block;"></i>
                    <p>Aucun étudiant inscrit</p>
                </td>
            </tr>
        `;
        return;
    }

    students.forEach(student => {
        const verificationBadge = getVerificationBadge(student.verificationStatus);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.nom} ${student.prenom}</td>
            <td>${student.email}</td>
            <td>${student.filiere}</td>
            <td>${student.niveau}</td>
            <td>${student.telephone}</td>
            <td>${student.dateInscription}</td>
            <td>${verificationBadge}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-view" onclick="viewStudentDetails('${student.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action btn-edit" onclick="editStudentFromAdmin('${student.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="deleteStudent('${student.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function getVerificationBadge(status) {
    switch(status) {
        case 'pending': return '<span class="status-badge status-pending">En Attente</span>';
        case 'approved': return '<span class="status-badge status-approved">Approuvé</span>';
        case 'rejected': return '<span class="status-badge status-rejected">Rejeté</span>';
        default: return '<span class="status-badge status-pending">En Attente</span>';
    }
}

function getVerificationStatusText(status) {
    switch(status) {
        case 'pending': return 'En attente de vérification';
        case 'approved': return 'Inscription approuvée';
        case 'rejected': return 'Inscription rejetée';
        default: return 'Statut inconnu';
    }
}

function loadPendingRequests() {
    const pendingContainer = document.getElementById('pendingRequests');
    const pendingStudents = students.filter(s => s.verificationStatus === 'pending');
    
    if (pendingStudents.length === 0) {
        pendingContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle" style="font-size: 3rem; margin-bottom: 15px;"></i>
                <h3>Aucune demande en attente</h3>
                <p>Toutes les inscriptions ont été traitées</p>
            </div>
        `;
        return;
    }
    
    pendingContainer.innerHTML = '';
    pendingStudents.forEach(student => {
        const requestItem = document.createElement('div');
        requestItem.className = 'request-item';
        requestItem.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 20px; border: 1px solid #eee; border-radius: 8px; margin-bottom: 15px; background: #f9f9f9;';
        requestItem.innerHTML = `
            <div class="request-info">
                <h4>${student.nom} ${student.prenom}</h4>
                <p><strong>ID:</strong> ${student.id} | <strong>Filière:</strong> ${student.filiere}</p>
                <p><strong>Email:</strong> ${student.email} | <strong>Téléphone:</strong> ${student.telephone}</p>
                <p><strong>Date d'inscription:</strong> ${student.dateInscription}</p>
            </div>
            <div class="request-actions">
                <button class="btn btn-primary" onclick="viewStudentDetails('${student.id}')">
                    <i class="fas fa-eye"></i> Vérifier
                </button>
            </div>
        `;
        pendingContainer.appendChild(requestItem);
    });
}

function loadStats() {
    const total = students.length;
    const approved = students.filter(s => s.verificationStatus === 'approved').length;
    const pending = students.filter(s => s.verificationStatus === 'pending').length;
    
    document.getElementById('totalStudents').textContent = total;
    document.getElementById('approvedStudents').textContent = approved;
    document.getElementById('pendingStudents').textContent = pending;
}

function showAddStudentModal() {
    document.getElementById('addStudentModal').style.display = 'flex';
}

function closeAddStudentModal() {
    document.getElementById('addStudentModal').style.display = 'none';
    document.getElementById('addStudentForm').reset();
}

function handleAddStudent(e) {
    e.preventDefault();
    
    const studentId = 'ETU' + Math.floor(10000 + Math.random() * 90000);
    
    const formData = {
        id: studentId,
        nom: document.getElementById('addNom').value.trim(),
        prenom: document.getElementById('addPrenom').value.trim(),
        email: document.getElementById('addEmail').value.trim(),
        filiere: document.getElementById('addFiliere').value,
        niveau: document.getElementById('addNiveau').value,
        dateInscription: new Date().toLocaleDateString('fr-FR'),
        verificationStatus: 'approved',
        verifiedBy: 'Admin',
        verificationDate: new Date().toLocaleDateString('fr-FR'),
        password: 'default123'
    };
    
    students.push(formData);
    localStorage.setItem('students', JSON.stringify(students));
    
    closeAddStudentModal();
    loadAdminData();
    
    alert(`Étudiant ajouté avec succès! ID: ${studentId}`);
}

function viewStudentDetails(studentId) {
    const student = students.find(s => s.id === studentId);
    if (student) {
        currentStudentForVerification = student;
        
        document.getElementById('studentDetailsTitle').textContent = `Détails - ${student.id}`;
        
        const detailsContent = document.getElementById('studentDetailsContent');
        detailsContent.innerHTML = `
            <div class="details-grid">
                <div class="detail-section">
                    <h4>Informations Personnelles</h4>
                    <div class="detail-item">
                        <span class="detail-label">Nom & Prénom:</span>
                        <span class="detail-value">${student.nom} ${student.prenom}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Date de Naissance:</span>
                        <span class="detail-value">${student.dateNaissance || 'Non renseigné'}</span>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Informations de Contact</h4>
                    <div class="detail-item">
                        <span class="detail-label">Email:</span>
                        <span class="detail-value">${student.email}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Téléphone:</span>
                        <span class="detail-value">${student.telephone}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Adresse:</span>
                        <span class="detail-value">${student.adresse || 'Non renseigné'}</span>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Informations Académiques</h4>
                    <div class="detail-item">
                        <span class="detail-label">Filière:</span>
                        <span class="detail-value">${student.filiere}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Niveau:</span>
                        <span class="detail-value">${student.niveau}</span>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Statut</h4>
                    <div class="detail-item">
                        <span class="detail-label">Vérification:</span>
                        <span class="detail-value">${getVerificationStatusText(student.verificationStatus)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Date d'inscription:</span>
                        <span class="detail-value">${student.dateInscription}</span>
                    </div>
                    ${student.verifiedBy ? `
                    <div class="detail-item">
                        <span class="detail-label">Vérifié par:</span>
                        <span class="detail-value">${student.verifiedBy}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Date de vérification:</span>
                        <span class="detail-value">${student.verificationDate}</span>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;
        
        const verificationActions = document.getElementById('verificationActions');
        verificationActions.style.display = student.verificationStatus === 'pending' ? 'flex' : 'none';
        
        document.getElementById('studentDetailsModal').style.display = 'flex';
    }
}

function closeStudentDetailsModal() {
    document.getElementById('studentDetailsModal').style.display = 'none';
}

function approveStudent() {
    if (currentStudentForVerification) {
        const studentIndex = students.findIndex(s => s.id === currentStudentForVerification.id);
        if (studentIndex !== -1) {
            students[studentIndex].verificationStatus = 'approved';
            students[studentIndex].verifiedBy = 'Admin';
            students[studentIndex].verificationDate = new Date().toLocaleDateString('fr-FR');
            
            localStorage.setItem('students', JSON.stringify(students));
            loadAdminData();
            closeStudentDetailsModal();
            alert(`Étudiant ${currentStudentForVerification.id} approuvé!`);
        }
    }
}

function rejectStudent() {
    if (currentStudentForVerification) {
        const reason = prompt("Raison du rejet:");
        if (reason !== null) {
            const studentIndex = students.findIndex(s => s.id === currentStudentForVerification.id);
            if (studentIndex !== -1) {
                students[studentIndex].verificationStatus = 'rejected';
                students[studentIndex].verifiedBy = 'Admin';
                students[studentIndex].verificationDate = new Date().toLocaleDateString('fr-FR');
                students[studentIndex].rejectionReason = reason;
                
                localStorage.setItem('students', JSON.stringify(students));
                loadAdminData();
                closeStudentDetailsModal();
                alert(`Étudiant ${currentStudentForVerification.id} rejeté.`);
            }
        }
    }
}

function editStudentFromAdmin(studentId) {
    const student = students.find(s => s.id === studentId);
    if (student) {
        document.getElementById('nom').value = student.nom;
        document.getElementById('prenom').value = student.prenom;
        document.getElementById('date_naissance').value = student.dateNaissance;
        document.getElementById('email').value = student.email;
        document.getElementById('telephone').value = student.telephone;
        document.getElementById('adresse').value = student.adresse || '';
        document.getElementById('filiere').value = student.filiere;
        document.getElementById('niveau').value = student.niveau;

        document.getElementById('step4').style.display = 'none';

        showSection('inscriptionSection');

        document.querySelector('.form-header h2').textContent = 'Modifier l\'Étudiant';

        const form = document.getElementById('registrationForm');
        form.onsubmit = function(e) {
            e.preventDefault();
            updateStudentFromAdmin(studentId);
        };
    }
}

function updateStudentFromAdmin(studentId) {
    if (validateStep(3)) {
        const studentIndex = students.findIndex(s => s.id === studentId);
        if (studentIndex !== -1) {
            students[studentIndex] = {
                ...students[studentIndex],
                nom: document.getElementById('nom').value.trim(),
                prenom: document.getElementById('prenom').value.trim(),
                dateNaissance: document.getElementById('date_naissance').value,
                email: document.getElementById('email').value.trim(),
                telephone: document.getElementById('telephone').value.trim(),
                adresse: document.getElementById('adresse').value.trim(),
                filiere: document.getElementById('filiere').value,
                niveau: document.getElementById('niveau').value
            };
            
            localStorage.setItem('students', JSON.stringify(students));
            
            alert('Étudiant mis à jour avec succès!');
            showAdminDashboard();
        }
    }
}

function deleteStudent(studentId) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'étudiant ${studentId} ?`)) {
        students = students.filter(student => student.id !== studentId);
        localStorage.setItem('students', JSON.stringify(students));
        loadAdminData();
        alert(`Étudiant ${studentId} supprimé avec succès.`);
    }
}

function searchStudents() {
    const searchTerm = document.getElementById('adminSearchInput').value.toLowerCase();
    const filtered = students.filter(student => 
        student.nom.toLowerCase().includes(searchTerm) ||
        student.prenom.toLowerCase().includes(searchTerm) ||
        student.email.toLowerCase().includes(searchTerm) ||
        student.id.toLowerCase().includes(searchTerm)
    );
    
    const tbody = document.getElementById('adminStudentsTableBody');
    tbody.innerHTML = '';

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 30px;">
                    <i class="fas fa-search" style="font-size: 3rem; color: #ddd; margin-bottom: 15px; display: block;"></i>
                    <p>Aucun étudiant trouvé</p>
                </td>
            </tr>
        `;
        return;
    }

    filtered.forEach(student => {
        const verificationBadge = getVerificationBadge(student.verificationStatus);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.nom} ${student.prenom}</td>
            <td>${student.email}</td>
            <td>${student.filiere}</td>
            <td>${student.niveau}</td>
            <td>${student.telephone}</td>
            <td>${student.dateInscription}</td>
            <td>${verificationBadge}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-view" onclick="viewStudentDetails('${student.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action btn-edit" onclick="editStudentFromAdmin('${student.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="deleteStudent('${student.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function filterStudents() {
    const filiere = document.getElementById('filiereFilter').value;
    const niveau = document.getElementById('niveauFilter').value;
    const status = document.getElementById('statusFilter').value;
    
    let filtered = students;
    
    if (filiere) {
        filtered = filtered.filter(student => student.filiere === filiere);
    }
    
    if (niveau) {
        filtered = filtered.filter(student => student.niveau === niveau);
    }
    
    if (status) {
        filtered = filtered.filter(student => student.verificationStatus === status);
    }
    
    const tbody = document.getElementById('adminStudentsTableBody');
    tbody.innerHTML = '';

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 30px;">
                    <i class="fas fa-filter" style="font-size: 3rem; color: #ddd; margin-bottom: 15px; display: block;"></i>
                    <p>Aucun étudiant ne correspond aux filtres</p>
                </td>
            </tr>
        `;
        return;
    }

    filtered.forEach(student => {
        const verificationBadge = getVerificationBadge(student.verificationStatus);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.nom} ${student.prenom}</td>
            <td>${student.email}</td>
            <td>${student.filiere}</td>
            <td>${student.niveau}</td>
            <td>${student.telephone}</td>
            <td>${student.dateInscription}</td>
            <td>${verificationBadge}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-view" onclick="viewStudentDetails('${student.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action btn-edit" onclick="editStudentFromAdmin('${student.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="deleteStudent('${student.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function exportStudentsData() {
    let csvContent = "ID;Nom;Prénom;Email;Téléphone;Filière;Niveau;Date Inscription;Statut\n";
    
    students.forEach(student => {
        csvContent += `${student.id};${student.nom};${student.prenom};${student.email};${student.telephone};${student.filiere};${student.niveau};${student.dateInscription};${student.verificationStatus}\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "etudiants_universite.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    alert('Données exportées avec succès!');
}

function showAdminTab(tabName) {
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.admin-content').forEach(content => {
        content.classList.remove('active');
    });
    
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName + 'Tab').classList.add('active');
}

function logout() {
    currentUser = null;
    isAdmin = false;
    document.getElementById('mainHeader').style.display = 'flex';
    showSection('inscriptionSection');
}

function initializeDemoData() {
    if (!localStorage.getItem('adminInitialized')) {
        const demoStudents = [

        ];
        
        const existingStudents = JSON.parse(localStorage.getItem('students')) || [];
        const allStudents = [...existingStudents, ...demoStudents];
        localStorage.setItem('students', JSON.stringify(allStudents));
        students = allStudents;
        
        localStorage.setItem('adminInitialized', 'true');
    }
}