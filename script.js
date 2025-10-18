document.addEventListener('DOMContentLoaded', () => {
    // --- Initialisation et Variables Globales ---
    const datetimeElement = document.getElementById('datetime');
    const responsableNameInput = document.getElementById('responsable-name');
    let responsableName = localStorage.getItem('responsableName') || '';

    // Mettre à jour la date et l'heure
    function updateDateTime() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        };
        datetimeElement.textContent = now.toLocaleDateString('fr-FR', options);
    }

    // Sauvegarder le nom du responsable
    responsableNameInput.value = responsableName;
    responsableNameInput.addEventListener('change', (e) => {
        responsableName = e.target.value;
        localStorage.setItem('responsableName', responsableName);
        // Mettre à jour tous les champs de responsable dans les formulaires
        document.querySelectorAll('input[id$="-responsable-form"]').forEach(input => {
            input.value = responsableName;
        });
        updateAllTables(); // Rafraîchir les tableaux pour refléter le changement
    });

    // Mettre à jour l'heure toutes les secondes
    setInterval(updateDateTime, 1000);
    updateDateTime(); // Appel initial

    // Stockage des données (un objet pour chaque type de données)
    let entrepriseData = JSON.parse(localStorage.getItem('entrepriseData')) || [];
    let superviseurData = JSON.parse(localStorage.getItem('superviseurData')) || [];
    let travailleurDirecteData = JSON.parse(localStorage.getItem('travailleurDirecteData')) || [];
    let versementTravailleurDirecteData = JSON.parse(localStorage.getItem('versementTravailleurDirecteData')) || [];
    let maisonData = JSON.parse(localStorage.getItem('maisonData')) || [];
    let locataireData = JSON.parse(localStorage.getItem('locataireData')) || [];
    let paiementLoyerData = JSON.parse(localStorage.getItem('paiementLoyerData')) || [];
    let pointDeVenteData = JSON.parse(localStorage.getItem('pointDeVenteData')) || [];
    let versementPDVData = JSON.parse(localStorage.getItem('versementPDVData')) || [];

    // Numéros de rapport pour chaque type
    let reportNumbers = JSON.parse(localStorage.getItem('reportNumbers')) || {
        'ENT': 0, 'SUP': 0, 'TRV': 0, 'VTD': 0, 'MAI': 0, 'LOC': 0, 'LOY': 0, 'PDV': 0, 'VPV': 0
    };

    // --- Fonctions Utilitaires ---

    // Générer un ID unique
    function generateUniqueId() {
        return '_' + Math.random().toString(36).substr(2, 9);
    }

    // Générer un numéro de rapport
    function generateReportNumber(prefix) {
        const year = new Date().getFullYear();
        reportNumbers[prefix]++;
        localStorage.setItem('reportNumbers', JSON.stringify(reportNumbers));
        return `${prefix}-${year}-${String(reportNumbers[prefix]).padStart(3, '0')}`;
    }

    // Sauvegarder les données dans le localStorage
    function saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    // Remplir les dropdowns de sélection d'entreprise
    function populateEntrepriseDropdowns() {
        const dropdowns = document.querySelectorAll('select[id$="-type-entreprise"]');
        dropdowns.forEach(dropdown => {
            const selectedValue = dropdown.value; // Conserver la valeur sélectionnée
            dropdown.innerHTML = '<option value="" disabled selected hidden>-- Sélectionnez un type d\'entreprise --</option>';
            const uniqueEntrepriseTypes = [...new Set(entrepriseData.map(e => e.type))];
            uniqueEntrepriseTypes.forEach(type => {
                const option = document.createElement('option');
                option.value = type;
                option.textContent = type;
                dropdown.appendChild(option);
            });
            if (selectedValue && uniqueEntrepriseTypes.includes(selectedValue)) {
                dropdown.value = selectedValue;
            }
        });
    }

    // Remplir les dropdowns de sélection de superviseur
    function populateSuperviseurDropdowns() {
        const dropdown = document.getElementById('pdv-superviseur');
        const selectedValue = dropdown.value;
        dropdown.innerHTML = '<option value="" disabled selected hidden>-- Sélectionnez un superviseur --</option>';
        superviseurData.forEach(superviseur => {
            const option = document.createElement('option');
            option.value = superviseur.id;
            option.textContent = `${superviseur.nom} (${superviseur.codeService})`;
            dropdown.appendChild(option);
        });
        if (selectedValue && superviseurData.some(s => s.id === selectedValue)) {
            dropdown.value = selectedValue;
        }
    }

    // Remplir le dropdown de code service pour versement travailleur directe
    function populateVTDCodeServiceDropdown() {
        const dropdown = document.getElementById('vtd-code-service');
        const selectedValue = dropdown.value;
        dropdown.innerHTML = '<option value="" disabled selected hidden>-- Sélectionnez un code de service --</option>';
        travailleurDirecteData.forEach(td => {
            const option = document.createElement('option');
            option.value = td.id; // Utiliser l'ID pour lier les données
            option.textContent = `${td.codeService} - ${td.nom}`;
            dropdown.appendChild(option);
        });
        if (selectedValue && travailleurDirecteData.some(td => td.id === selectedValue)) {
            dropdown.value = selectedValue;
        }
    }

    // Remplir le dropdown de code maison pour locataire
    function populateMaisonCodeDropdown() {
        const dropdown = document.getElementById('locataire-code-maison');
        const selectedValue = dropdown.value;
        dropdown.innerHTML = '<option value="" disabled selected hidden>-- Sélectionnez une maison --</option>';
        maisonData.forEach(maison => {
            const option = document.createElement('option');
            option.value = maison.id;
            option.textContent = `${maison.code} - ${maison.adresse} (${maison.statut})`;
            dropdown.appendChild(option);
        });
        if (selectedValue && maisonData.some(m => m.id === selectedValue)) {
            dropdown.value = selectedValue;
        }
    }

    // Remplir le dropdown de locataire pour paiement loyer
    function populatePaiementLoyerLocataireDropdown() {
        const dropdown = document.getElementById('paiement-loyer-locataire');
        const selectedValue = dropdown.value;
        dropdown.innerHTML = '<option value="" disabled selected hidden>-- Sélectionnez un locataire --</option>';
        locataireData.forEach(locataire => {
            const option = document.createElement('option');
            option.value = locataire.id;
            option.textContent = `${locataire.nom} (${locataire.codeMaison})`; // Afficher le nom et le code maison
            dropdown.appendChild(option);
        });
        if (selectedValue && locataireData.some(l => l.id === selectedValue)) {
            dropdown.value = selectedValue;
        }
    }

    // Remplir le dropdown de point de vente pour versement PDV
    function populateVersementPDVDropdown() {
        const dropdown = document.getElementById('versement-point-de-vente');
        const selectedValue = dropdown.value;
        dropdown.innerHTML = '<option value="" disabled selected hidden>-- Sélectionnez un point de vente --</option>';
        pointDeVenteData.forEach(pdv => {
            const option = document.createElement('option');
            option.value = pdv.id;
            option.textContent = `${pdv.nom} (${pdv.vendeur})`;
            dropdown.appendChild(option);
        });
        if (selectedValue && pointDeVenteData.some(p => p.id === selectedValue)) {
            dropdown.value = selectedValue;
        }
    }

    // --- Fonctions d'Affichage des Tableaux ---
    function displayEntrepriseTable() {
        const tableBody = document.querySelector('#entreprise-table tbody');
        tableBody.innerHTML = '';
        entrepriseData.forEach(data => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.type;
            row.insertCell().textContent = data.responsableEntreprise;
            row.insertCell().textContent = data.responsableApp;

            const actionsCell = row.insertCell();
            const editButton = document.createElement('button');
            editButton.textContent = 'Modifier';
            editButton.className = 'edit-button';
            editButton.onclick = () => editEntreprise(data.id);
            actionsCell.appendChild(editButton);

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Supprimer';
            deleteButton.className = 'delete-button';
            deleteButton.onclick = () => deleteData(data.id, entrepriseData, 'entrepriseData', displayEntrepriseTable);
            actionsCell.appendChild(deleteButton);
        });
    }

    function displaySuperviseurTable() {
        const tableBody = document.querySelector('#superviseur-table tbody');
        tableBody.innerHTML = '';
        superviseurData.forEach(data => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.codeService;
            row.insertCell().textContent = data.nom;
            row.insertCell().textContent = data.telephone;
            row.insertCell().textContent = data.adresse;
            row.insertCell().textContent = data.typeEntreprise;
            row.insertCell().textContent = data.pointDeVente;
            const photoCell = row.insertCell();
            if (data.photo) {
                const img = document.createElement('img');
                img.src = data.photo;
                img.alt = 'Photo Superviseur';
                img.style.maxWidth = '50px';
                img.style.maxHeight = '50px';
                photoCell.appendChild(img);
            } else {
                photoCell.textContent = 'Non disponible';
            }
            row.insertCell().textContent = data.responsableApp;

            const actionsCell = row.insertCell();
            const editButton = document.createElement('button');
            editButton.textContent = 'Modifier';
            editButton.className = 'edit-button';
            editButton.onclick = () => editSuperviseur(data.id);
            actionsCell.appendChild(editButton);

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Supprimer';
            deleteButton.className = 'delete-button';
            deleteButton.onclick = () => deleteData(data.id, superviseurData, 'superviseurData', displaySuperviseurTable);
            actionsCell.appendChild(deleteButton);
        });
    }

    function displayTravailleurDirecteTable() {
        const tableBody = document.querySelector('#travailleur-directe-table tbody');
        tableBody.innerHTML = '';
        travailleurDirecteData.forEach(data => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.codeService;
            row.insertCell().textContent = data.nom;
            row.insertCell().textContent = data.telephone;
            row.insertCell().textContent = data.typeEntreprise;
            row.insertCell().textContent = data.pointDeVente;
            const photoCell = row.insertCell();
            if (data.photo) {
                const img = document.createElement('img');
                img.src = data.photo;
                img.alt = 'Photo Travailleur Direct';
                img.style.maxWidth = '50px';
                img.style.maxHeight = '50px';
                photoCell.appendChild(img);
            } else {
                photoCell.textContent = 'Non disponible';
            }
            row.insertCell().textContent = data.responsableApp;

            const actionsCell = row.insertCell();
            const editButton = document.createElement('button');
            editButton.textContent = 'Modifier';
            editButton.className = 'edit-button';
            editButton.onclick = () => editTravailleurDirecte(data.id);
            actionsCell.appendChild(editButton);

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Supprimer';
            deleteButton.className = 'delete-button';
            deleteButton.onclick = () => deleteData(data.id, travailleurDirecteData, 'travailleurDirecteData', displayTravailleurDirecteTable);
            actionsCell.appendChild(deleteButton);
        });
    }

    function displayVersementTravailleurDirecteTable() {
        const tableBody = document.querySelector('#versement-travailleur-directe-table tbody');
        tableBody.innerHTML = '';
        versementTravailleurDirecteData.forEach(data => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.codeService;
            row.insertCell().textContent = data.nomPrenom;
            row.insertCell().textContent = data.typeEntreprise;
            row.insertCell().textContent = data.pointDeVente;
            row.insertCell().textContent = `${data.montantVerser.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = `${data.depenses.toLocaleString('fr-FR')} FCFA`;
            const justificatifCell = row.insertCell();
            if (data.justificatif) {
                const link = document.createElement('a');
                link.href = data.justificatif;
                link.textContent = 'Voir Justificatif';
                link.target = '_blank';
                justificatifCell.appendChild(link);
            } else {
                justificatifCell.textContent = 'Non disponible';
            }
            row.insertCell().textContent = data.responsableApp;

            const actionsCell = row.insertCell();
            const editButton = document.createElement('button');
            editButton.textContent = 'Modifier';
            editButton.className = 'edit-button';
            editButton.onclick = () => editVersementTravailleurDirecte(data.id);
            actionsCell.appendChild(editButton);

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Supprimer';
            deleteButton.className = 'delete-button';
            deleteButton.onclick = () => deleteData(data.id, versementTravailleurDirecteData, 'versementTravailleurDirecteData', displayVersementTravailleurDirecteTable);
            actionsCell.appendChild(deleteButton);
        });
    }

    function displayMaisonTable() {
        const tableBody = document.querySelector('#maison-table tbody');
        tableBody.innerHTML = '';
        maisonData.forEach(data => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.code;
            row.insertCell().textContent = `${data.montantLouer.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = `${data.quotient.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = data.adresse;
            row.insertCell().textContent = data.pieces;
            row.insertCell().textContent = data.description;
            row.insertCell().textContent = data.statut;
            row.insertCell().textContent = data.responsableApp;

            const actionsCell = row.insertCell();
            const editButton = document.createElement('button');
            editButton.textContent = 'Modifier';
            editButton.className = 'edit-button';
            editButton.onclick = () => editMaison(data.id);
            actionsCell.appendChild(editButton);

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Supprimer';
            deleteButton.className = 'delete-button';
            deleteButton.onclick = () => deleteData(data.id, maisonData, 'maisonData', displayMaisonTable);
            actionsCell.appendChild(deleteButton);
        });
    }

    function displayLocataireTable() {
        const tableBody = document.querySelector('#locataire-table tbody');
        tableBody.innerHTML = '';
        locataireData.forEach(data => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.codeMaison; // Afficher le code maison
            row.insertCell().textContent = data.nom;
            row.insertCell().textContent = data.profession;
            const photoCell = row.insertCell();
            if (data.photo) {
                const img = document.createElement('img');
                img.src = data.photo;
                img.alt = 'Photo Locataire';
                img.style.maxWidth = '50px';
                img.style.maxHeight = '50px';
                photoCell.appendChild(img);
            } else {
                photoCell.textContent = 'Non disponible';
            }
            row.insertCell().textContent = data.responsableApp;

            const actionsCell = row.insertCell();
            const editButton = document.createElement('button');
            editButton.textContent = 'Modifier';
            editButton.className = 'edit-button';
            editButton.onclick = () => editLocataire(data.id);
            actionsCell.appendChild(editButton);

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Supprimer';
            deleteButton.className = 'delete-button';
            deleteButton.onclick = () => deleteData(data.id, locataireData, 'locataireData', displayLocataireTable);
            actionsCell.appendChild(deleteButton);
        });
    }

    function displayPaiementLoyerTable() {
        const tableBody = document.querySelector('#paiement-loyer-table tbody');
        tableBody.innerHTML = '';
        paiementLoyerData.forEach(data => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.nomLocataire;
            row.insertCell().textContent = data.typeEntreprise;
            row.insertCell().textContent = data.codeMaison;
            row.insertCell().textContent = data.datePaiement;
            row.insertCell().textContent = data.moisLoyer;
            row.insertCell().textContent = `${data.prixLoyer.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = `${data.depenses.toLocaleString('fr-FR')} FCFA`;
            const justificatifsCell = row.insertCell();
            if (data.justificatifs && data.justificatifs.length > 0) {
                data.justificatifs.forEach((src, index) => {
                    const link = document.createElement('a');
                    link.href = src;
                    link.textContent = `Voir Justificatif ${index + 1}`;
                    link.target = '_blank';
                    justificatifsCell.appendChild(link);
                    justificatifsCell.appendChild(document.createElement('br'));
                });
            } else {
                justificatifsCell.textContent = 'Non disponible';
            }
            row.insertCell().textContent = data.responsableApp;

            const actionsCell = row.insertCell();
            const editButton = document.createElement('button');
            editButton.textContent = 'Modifier';
            editButton.className = 'edit-button';
            editButton.onclick = () => editPaiementLoyer(data.id);
            actionsCell.appendChild(editButton);

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Supprimer';
            deleteButton.className = 'delete-button';
            deleteButton.onclick = () => deleteData(data.id, paiementLoyerData, 'paiementLoyerData', displayPaiementLoyerTable);
            actionsCell.appendChild(deleteButton);
        });
    }

    function displayPointDeVenteTable() {
        const tableBody = document.querySelector('#point-de-vente-table tbody');
        tableBody.innerHTML = '';
        pointDeVenteData.forEach(data => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.nom;
            row.insertCell().textContent = data.vendeur;
            row.insertCell().textContent = data.telephone;
            row.insertCell().textContent = data.autresVendeurs;
            row.insertCell().textContent = data.adresse;
            row.insertCell().textContent = data.superviseurNom;
            row.insertCell().textContent = data.responsableApp;

            const actionsCell = row.insertCell();
            const editButton = document.createElement('button');
            editButton.textContent = 'Modifier';
            editButton.className = 'edit-button';
            editButton.onclick = () => editPointDeVente(data.id);
            actionsCell.appendChild(editButton);

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Supprimer';
            deleteButton.className = 'delete-button';
            deleteButton.onclick = () => deleteData(data.id, pointDeVenteData, 'pointDeVenteData', displayPointDeVenteTable);
            actionsCell.appendChild(deleteButton);
        });
    }

    function displayVersementPDVTable() {
        const tableBody = document.querySelector('#versement-table tbody');
        tableBody.innerHTML = '';
        versementPDVData.forEach(data => {
            const row = tableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.typeEntreprise;
            row.insertCell().textContent = data.pointDeVenteNom;
            row.insertCell().textContent = data.superviseurNom;
            row.insertCell().textContent = data.vendeurPrincipal;
            row.insertCell().textContent = `${data.montantVerse.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = `${data.depenses.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = data.description;
            row.insertCell().textContent = data.responsableApp;

            const actionsCell = row.insertCell();
            const editButton = document.createElement('button');
            editButton.textContent = 'Modifier';
            editButton.className = 'edit-button';
            editButton.onclick = () => editVersementPDV(data.id);
            actionsCell.appendChild(editButton);

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Supprimer';
            deleteButton.className = 'delete-button';
            deleteButton.onclick = () => deleteData(data.id, versementPDVData, 'versementPDVData', displayVersementPDVTable);
            actionsCell.appendChild(deleteButton);
        });
    }

    // Fonction générique de suppression
    function deleteData(id, dataArray, storageKey, displayFunction) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cet élément ?')) {
            const initialLength = dataArray.length;
            const newDataArray = dataArray.filter(item => item.id !== id);

            if (newDataArray.length < initialLength) {
                // Si un élément a été réellement supprimé, mettez à jour la référence
                switch (storageKey) {
                    case 'entrepriseData':
                        entrepriseData = newDataArray;
                        break;
                    case 'superviseurData':
                        superviseurData = newDataArray;
                        break;
                    case 'travailleurDirecteData':
                        travailleurDirecteData = newDataArray;
                        break;
                    case 'versementTravailleurDirecteData':
                        versementTravailleurDirecteData = newDataArray;
                        break;
                    case 'maisonData':
                        maisonData = newDataArray;
                        break;
                    case 'locataireData':
                        locataireData = newDataArray;
                        break;
                    case 'paiementLoyerData':
                        paiementLoyerData = newDataArray;
                        break;
                    case 'pointDeVenteData':
                        pointDeVenteData = newDataArray;
                        break;
                    case 'versementPDVData':
                        versementPDVData = newDataArray;
                        break;
                }
                saveData(storageKey, newDataArray);
                displayFunction();
                updateAllDropdowns();
                updateBilan();
                updateCharts();
                alert('Élément supprimé avec succès !');
            } else {
                alert('Erreur: Élément non trouvé ou déjà supprimé.');
            }
        }
    }

    // Fonction pour mettre à jour tous les tableaux
    function updateAllTables() {
        displayEntrepriseTable();
        displaySuperviseurTable();
        displayTravailleurDirecteTable();
        displayVersementTravailleurDirecteTable();
        displayMaisonTable();
        displayLocataireTable();
        displayPaiementLoyerTable();
        displayPointDeVenteTable();
        displayVersementPDVTable();
    }

    // Fonction pour mettre à jour tous les dropdowns
    function updateAllDropdowns() {
        populateEntrepriseDropdowns();
        populateSuperviseurDropdowns();
        populateVTDCodeServiceDropdown();
        populateMaisonCodeDropdown();
        populatePaiementLoyerLocataireDropdown();
        populateVersementPDVDropdown();
    }

    // --- Gestion des Formulaires ---

    // Formulaire Entreprise
    const entrepriseForm = document.getElementById('entreprise-form');
    if (entrepriseForm) {
        entrepriseForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('entreprise-id').value;
            const rapportNum = document.getElementById('entreprise-rapport').value;
            const type = document.getElementById('entreprise-type').value;

            const newEntry = {
                id: id || generateUniqueId(),
                rapportNum: rapportNum || generateReportNumber('ENT'),
                type: type,
                responsableEntreprise: responsableName, // Le responsable de l'app est le responsable de l'entreprise ici
                responsableApp: responsableName,
                timestamp: new Date().toISOString()
            };

            if (id) {
                // Modification
                const index = entrepriseData.findIndex(item => item.id === id);
                if (index !== -1) {
                    entrepriseData[index] = newEntry;
                    alert('Entreprise modifiée avec succès !');
                }
            } else {
                // Ajout
                entrepriseData.push(newEntry);
                alert('Entreprise enregistrée avec succès !');
            }
            saveData('entrepriseData', entrepriseData);
            displayEntrepriseTable();
            populateEntrepriseDropdowns();
            entrepriseForm.reset();
            document.getElementById('entreprise-id').value = ''; // Réinitialiser l'ID
            document.getElementById('entreprise-rapport').value = ''; // Réinitialiser le rapport
        });
    }

    function editEntreprise(id) {
        const entry = entrepriseData.find(item => item.id === id);
        if (entry) {
            document.getElementById('entreprise-id').value = entry.id;
            document.getElementById('entreprise-rapport').value = entry.rapportNum;
            document.getElementById('entreprise-type').value = entry.type;
            // Le champ responsable-form est readonly et mis à jour automatiquement par le header
            document.getElementById('entreprise-responsable-form').value = responsableName;
            // Activer la section
            showSection('entreprise-section');
        }
    }

    // Formulaire Superviseur
    const superviseurForm = document.getElementById('superviseur-form');
    if (superviseurForm) {
        superviseurForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('superviseur-id').value;
            const rapportNum = document.getElementById('superviseur-rapport').value;
            const codeService = document.getElementById('superviseur-code').value;
            const nom = document.getElementById('superviseur-nom').value;
            const telephone = document.getElementById('superviseur-telephone').value;
            const adresse = document.getElementById('superviseur-adresse').value;
            const typeEntreprise = document.getElementById('superviseur-type-entreprise').value;
            const pointDeVente = document.getElementById('superviseur-point-de-vente').value;
            const photoInput = document.getElementById('superviseur-photo');

            let photoBase64 = '';
            const file = photoInput.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    photoBase64 = reader.result;
                    saveSuperviseurData(id, rapportNum, codeService, nom, telephone, adresse, typeEntreprise, pointDeVente, photoBase64);
                };
                reader.readAsDataURL(file);
            } else {
                // Si pas de nouvelle photo, et c'est une modification, garder l'ancienne
                if (id) {
                    const existingEntry = superviseurData.find(item => item.id === id);
                    if (existingEntry) {
                        photoBase64 = existingEntry.photo || '';
                    }
                }
                saveSuperviseurData(id, rapportNum, codeService, nom, telephone, adresse, typeEntreprise, pointDeVente, photoBase64);
            }
        });
    }

    function saveSuperviseurData(id, rapportNum, codeService, nom, telephone, adresse, typeEntreprise, pointDeVente, photoBase64) {
        const newEntry = {
            id: id || generateUniqueId(),
            rapportNum: rapportNum || generateReportNumber('SUP'),
            codeService: codeService,
            nom: nom,
            telephone: telephone,
            adresse: adresse,
            typeEntreprise: typeEntreprise,
            pointDeVente: pointDeVente,
            photo: photoBase64,
            responsableApp: responsableName,
            timestamp: new Date().toISOString()
        };

        if (id) {
            const index = superviseurData.findIndex(item => item.id === id);
            if (index !== -1) {
                superviseurData[index] = newEntry;
                alert('Superviseur modifié avec succès !');
            }
        } else {
            superviseurData.push(newEntry);
            alert('Superviseur enregistré avec succès !');
        }
        saveData('superviseurData', superviseurData);
        displaySuperviseurTable();
        populateSuperviseurDropdowns();
        superviseurForm.reset();
        document.getElementById('superviseur-id').value = '';
        document.getElementById('superviseur-rapport').value = '';
    }

    function editSuperviseur(id) {
        const entry = superviseurData.find(item => item.id === id);
        if (entry) {
            document.getElementById('superviseur-id').value = entry.id;
            document.getElementById('superviseur-rapport').value = entry.rapportNum;
            document.getElementById('superviseur-code').value = entry.codeService;
            document.getElementById('superviseur-nom').value = entry.nom;
            document.getElementById('superviseur-telephone').value = entry.telephone;
            document.getElementById('superviseur-adresse').value = entry.adresse;
            document.getElementById('superviseur-type-entreprise').value = entry.typeEntreprise;
            document.getElementById('superviseur-point-de-vente').value = entry.pointDeVente;
            // La photo n'est pas pré-remplie pour des raisons de sécurité, l'utilisateur doit la re-sélectionner si besoin
            showSection('superviseur-section');
        }
    }

    // Formulaire Travailleur Direct
    const travailleurDirecteForm = document.getElementById('travailleur-directe-form');
    if (travailleurDirecteForm) {
        travailleurDirecteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('travailleur-directe-id').value;
            const rapportNum = document.getElementById('travailleur-directe-rapport').value;
            const codeService = document.getElementById('travailleur-directe-code-service').value;
            const nom = document.getElementById('travailleur-directe-nom').value;
            const telephone = document.getElementById('travailleur-directe-telephone').value;
            const typeEntreprise = document.getElementById('travailleur-directe-type-entreprise').value;
            const pointDeVente = document.getElementById('travailleur-directe-point-de-vente').value;
            const photoInput = document.getElementById('travailleur-directe-photo');

            let photoBase64 = '';
            const file = photoInput.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    photoBase64 = reader.result;
                    saveTravailleurDirecteData(id, rapportNum, codeService, nom, telephone, typeEntreprise, pointDeVente, photoBase64);
                };
                reader.readAsDataURL(file);
            } else {
                if (id) {
                    const existingEntry = travailleurDirecteData.find(item => item.id === id);
                    if (existingEntry) {
                        photoBase64 = existingEntry.photo || '';
                    }
                }
                saveTravailleurDirecteData(id, rapportNum, codeService, nom, telephone, typeEntreprise, pointDeVente, photoBase64);
            }
        });
    }

    function saveTravailleurDirecteData(id, rapportNum, codeService, nom, telephone, typeEntreprise, pointDeVente, photoBase64) {
        const newEntry = {
            id: id || generateUniqueId(),
            rapportNum: rapportNum || generateReportNumber('TRV'),
            codeService: codeService,
            nom: nom,
            telephone: telephone,
            typeEntreprise: typeEntreprise,
            pointDeVente: pointDeVente,
            photo: photoBase64,
            responsableApp: responsableName,
            timestamp: new Date().toISOString()
        };

        if (id) {
            const index = travailleurDirecteData.findIndex(item => item.id === id);
            if (index !== -1) {
                travailleurDirecteData[index] = newEntry;
                alert('Travailleur Direct modifié avec succès !');
            }
        } else {
            travailleurDirecteData.push(newEntry);
            alert('Travailleur Direct enregistré avec succès !');
        }
        saveData('travailleurDirecteData', travailleurDirecteData);
        displayTravailleurDirecteTable();
        populateVTDCodeServiceDropdown(); // Mise à jour pour le formulaire de versement
        travailleurDirecteForm.reset();
        document.getElementById('travailleur-directe-id').value = '';
        document.getElementById('travailleur-directe-rapport').value = '';
    }

    function editTravailleurDirecte(id) {
        const entry = travailleurDirecteData.find(item => item.id === id);
        if (entry) {
            document.getElementById('travailleur-directe-id').value = entry.id;
            document.getElementById('travailleur-directe-rapport').value = entry.rapportNum;
            document.getElementById('travailleur-directe-code-service').value = entry.codeService;
            document.getElementById('travailleur-directe-nom').value = entry.nom;
            document.getElementById('travailleur-directe-telephone').value = entry.telephone;
            document.getElementById('travailleur-directe-type-entreprise').value = entry.typeEntreprise;
            document.getElementById('travailleur-directe-point-de-vente').value = entry.pointDeVente;
            showSection('travailleur-directe-section');
        }
    }

    // Formulaire Versement Travailleur Direct
    const versementTravailleurDirecteForm = document.getElementById('versement-travailleur-directe-form');
    if (versementTravailleurDirecteForm) {
        // Remplir les champs Nom & Prénom, Type d'entreprise, Point de vente automatiquement
        document.getElementById('vtd-code-service').addEventListener('change', (e) => {
            const selectedTd = travailleurDirecteData.find(td => td.id === e.target.value);
            if (selectedTd) {
                document.getElementById('vtd-nom-prenom').value = selectedTd.nom;
                document.getElementById('vtd-type-entreprise').value = selectedTd.typeEntreprise;
                document.getElementById('vtd-point-de-vente').value = selectedTd.pointDeVente;
            } else {
                document.getElementById('vtd-nom-prenom').value = '';
                document.getElementById('vtd-type-entreprise').value = '';
                document.getElementById('vtd-point-de-vente').value = '';
            }
        });

        versementTravailleurDirecteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('versement-travailleur-directe-id').value;
            const rapportNum = document.getElementById('vtd-numero-rapport').value;
            const codeServiceId = document.getElementById('vtd-code-service').value;
            const montantVerser = parseFloat(document.getElementById('vtd-montant-verser').value);
            const depenses = parseFloat(document.getElementById('vtd-depenses').value);
            const justificatifInput = document.getElementById('vtd-justificatif');

            const selectedTd = travailleurDirecteData.find(td => td.id === codeServiceId);
            if (!selectedTd) {
                alert("Veuillez sélectionner un travailleur direct valide.");
                return;
            }

            let justificatifBase64 = '';
            const file = justificatifInput.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    justificatifBase64 = reader.result;
                    saveVersementTravailleurDirecteData(id, rapportNum, selectedTd, montantVerser, depenses, justificatifBase64);
                };
                reader.readAsDataURL(file);
            } else {
                if (id) {
                    const existingEntry = versementTravailleurDirecteData.find(item => item.id === id);
                    if (existingEntry) {
                        justificatifBase64 = existingEntry.justificatif || '';
                    }
                }
                saveVersementTravailleurDirecteData(id, rapportNum, selectedTd, montantVerser, depenses, justificatifBase64);
            }
        });
    }

    function saveVersementTravailleurDirecteData(id, rapportNum, selectedTd, montantVerser, depenses, justificatifBase64) {
        const newEntry = {
            id: id || generateUniqueId(),
            rapportNum: rapportNum || generateReportNumber('VTD'),
            codeService: selectedTd.codeService, // Stocker le code service
            nomPrenom: selectedTd.nom, // Stocker le nom pour l'affichage
            typeEntreprise: selectedTd.typeEntreprise,
            pointDeVente: selectedTd.pointDeVente,
            montantVerser: montantVerser,
            depenses: depenses,
            justificatif: justificatifBase64,
            responsableApp: responsableName,
            timestamp: new Date().toISOString()
        };

        if (id) {
            const index = versementTravailleurDirecteData.findIndex(item => item.id === id);
            if (index !== -1) {
                versementTravailleurDirecteData[index] = newEntry;
                alert('Versement Travailleur Direct modifié avec succès !');
            }
        } else {
            versementTravailleurDirecteData.push(newEntry);
            alert('Versement Travailleur Direct enregistré avec succès !');
        }
        saveData('versementTravailleurDirecteData', versementTravailleurDirecteData);
        displayVersementTravailleurDirecteTable();
        versementTravailleurDirecteForm.reset();
        document.getElementById('versement-travailleur-directe-id').value = '';
        document.getElementById('vtd-numero-rapport').value = '';
        document.getElementById('vtd-nom-prenom').value = ''; // Réinitialiser les champs auto-remplis
        document.getElementById('vtd-type-entreprise').value = '';
        document.getElementById('vtd-point-de-vente').value = '';
        updateBilan();
        updateCharts();
    }

    function editVersementTravailleurDirecte(id) {
        const entry = versementTravailleurDirecteData.find(item => item.id === id);
        if (entry) {
            document.getElementById('versement-travailleur-directe-id').value = entry.id;
            document.getElementById('vtd-numero-rapport').value = entry.rapportNum;
            // Sélectionner l'option dans le dropdown en retrouvant l'ID du travailleur direct
            const td = travailleurDirecteData.find(t => t.codeService === entry.codeService && t.nom === entry.nomPrenom);
            if (td) {
                document.getElementById('vtd-code-service').value = td.id;
                document.getElementById('vtd-nom-prenom').value = td.nom;
                document.getElementById('vtd-type-entreprise').value = td.typeEntreprise;
                document.getElementById('vtd-point-de-vente').value = td.pointDeVente;
            }
            document.getElementById('vtd-montant-verser').value = entry.montantVerser;
            document.getElementById('vtd-depenses').value = entry.depenses;
            // Justificatif non pré-rempli
            showSection('formulaire-versement-travailleur-directe-section');
        }
    }

    // Formulaire Maison
    const maisonForm = document.getElementById('maison-form');
    if (maisonForm) {
        maisonForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('maison-id').value;
            const rapportNum = document.getElementById('maison-rapport').value;
            const code = document.getElementById('maison-code').value;
            const montantLouer = parseFloat(document.getElementById('maison-montant-louer').value);
            const quotient = parseFloat(document.getElementById('maison-quotient').value);
            const adresse = document.getElementById('maison-adresse').value;
            const pieces = parseInt(document.getElementById('maison-pieces').value);
            const description = document.getElementById('maison-description').value;
            const statut = document.getElementById('maison-statut').value;

            const newEntry = {
                id: id || generateUniqueId(),
                rapportNum: rapportNum || generateReportNumber('MAI'),
                code: code,
                montantLouer: montantLouer,
                quotient: quotient,
                adresse: adresse,
                pieces: pieces,
                description: description,
                statut: statut,
                responsableApp: responsableName,
                timestamp: new Date().toISOString()
            };

            if (id) {
                const index = maisonData.findIndex(item => item.id === id);
                if (index !== -1) {
                    maisonData[index] = newEntry;
                    alert('Maison modifiée avec succès !');
                }
            } else {
                maisonData.push(newEntry);
                alert('Maison enregistrée avec succès !');
            }
            saveData('maisonData', maisonData);
            displayMaisonTable();
            populateMaisonCodeDropdown(); // Mise à jour pour le formulaire locataire
            maisonForm.reset();
            document.getElementById('maison-id').value = '';
            document.getElementById('maison-rapport').value = '';
        });
    }

    function editMaison(id) {
        const entry = maisonData.find(item => item.id === id);
        if (entry) {
            document.getElementById('maison-id').value = entry.id;
            document.getElementById('maison-rapport').value = entry.rapportNum;
            document.getElementById('maison-code').value = entry.code;
            document.getElementById('maison-montant-louer').value = entry.montantLouer;
            document.getElementById('maison-quotient').value = entry.quotient;
            document.getElementById('maison-adresse').value = entry.adresse;
            document.getElementById('maison-pieces').value = entry.pieces;
            document.getElementById('maison-description').value = entry.description;
            document.getElementById('maison-statut').value = entry.statut;
            showSection('maison-section');
        }
    }

    // Formulaire Locataire
    const locataireForm = document.getElementById('locataire-form');
    if (locataireForm) {
        // Mettre à jour le statut de la maison à 'Occupée' quand un locataire est enregistré
        locataireForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('locataire-id').value;
            const rapportNum = document.getElementById('locataire-rapport').value;
            const codeMaisonId = document.getElementById('locataire-code-maison').value;
            const nom = document.getElementById('locataire-nom').value;
            const profession = document.getElementById('locataire-profession').value;
            const photoInput = document.getElementById('locataire-photo');

            const selectedMaison = maisonData.find(m => m.id === codeMaisonId);
            if (!selectedMaison) {
                alert("Veuillez sélectionner une maison valide.");
                return;
            }

            let photoBase64 = '';
            const file = photoInput.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    photoBase64 = reader.result;
                    saveLocataireData(id, rapportNum, codeMaisonId, nom, profession, photoBase64);
                };
                reader.readAsDataURL(file);
            } else {
                if (id) {
                    const existingEntry = locataireData.find(item => item.id === id);
                    if (existingEntry) {
                        photoBase64 = existingEntry.photo || '';
                    }
                }
                saveLocataireData(id, rapportNum, codeMaisonId, nom, profession, photoBase64);
            }
        });
    }

    function saveLocataireData(id, rapportNum, codeMaisonId, nom, profession, photoBase64) {
        const newEntry = {
            id: id || generateUniqueId(),
            rapportNum: rapportNum || generateReportNumber('LOC'),
            codeMaison: maisonData.find(m => m.id === codeMaisonId).code, // Stocker le code de la maison
            maisonId: codeMaisonId, // Stocker l'ID de la maison
            nom: nom,
            profession: profession,
            photo: photoBase64,
            responsableApp: responsableName,
            timestamp: new Date().toISOString()
        };

        if (id) {
            // Modification
            const index = locataireData.findIndex(item => item.id === id);
            if (index !== -1) {
                // Si la maison change, réinitialiser le statut de l'ancienne maison
                const oldMaisonId = locataireData[index].maisonId;
                if (oldMaisonId !== codeMaisonId) {
                    const oldMaison = maisonData.find(m => m.id === oldMaisonId);
                    if (oldMaison) oldMaison.statut = 'Disponible'; // Ou une logique pour vérifier si d'autres locataires l'occupent
                }
                locataireData[index] = newEntry;
                alert('Locataire modifié avec succès !');
            }
        } else {
            // Ajout
            locataireData.push(newEntry);
            alert('Locataire enregistré avec succès !');
        }

        // Mettre à jour le statut de la maison à "Occupée"
        const maisonToUpdate = maisonData.find(m => m.id === codeMaisonId);
        if (maisonToUpdate) {
            maisonToUpdate.statut = 'Occupée';
        }

        saveData('locataireData', locataireData);
        saveData('maisonData', maisonData); // Sauvegarder les maisons car leur statut a pu changer
        displayLocataireTable();
        displayMaisonTable(); // Rafraîchir le tableau des maisons pour montrer le statut mis à jour
        populatePaiementLoyerLocataireDropdown(); // Mise à jour pour le formulaire paiement loyer
        locataireForm.reset();
        document.getElementById('locataire-id').value = '';
        document.getElementById('locataire-rapport').value = '';
    }

    function editLocataire(id) {
        const entry = locataireData.find(item => item.id === id);
        if (entry) {
            document.getElementById('locataire-id').value = entry.id;
            document.getElementById('locataire-rapport').value = entry.rapportNum;
            document.getElementById('locataire-code-maison').value = entry.maisonId; // Utiliser l'ID pour le select
            document.getElementById('locataire-nom').value = entry.nom;
            document.getElementById('locataire-profession').value = entry.profession;
            showSection('locataire-section');
        }
    }

    // Formulaire Paiement Loyer
    const paiementLoyerForm = document.getElementById('paiement-loyer-form');
    if (paiementLoyerForm) {
        // Remplir le code maison et le prix du loyer automatiquement
        document.getElementById('paiement-loyer-locataire').addEventListener('change', (e) => {
            const selectedLocataire = locataireData.find(loc => loc.id === e.target.value);
            if (selectedLocataire) {
                const maison = maisonData.find(m => m.id === selectedLocataire.maisonId);
                if (maison) {
                    document.getElementById('paiement-loyer-code-maison').value = maison.code;
                    document.getElementById('paiement-loyer-prix').value = maison.montantLouer;
                } else {
                    document.getElementById('paiement-loyer-code-maison').value = '';
                    document.getElementById('paiement-loyer-prix').value = '';
                }
            } else {
                document.getElementById('paiement-loyer-code-maison').value = '';
                document.getElementById('paiement-loyer-prix').value = '';
            }
        });

        paiementLoyerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('paiement-loyer-id').value;
            const rapportNum = document.getElementById('paiement-loyer-rapport').value;
            const locataireId = document.getElementById('paiement-loyer-locataire').value;
            const typeEntreprise = document.getElementById('paiement-loyer-type-entreprise').value;
            const codeMaison = document.getElementById('paiement-loyer-code-maison').value;
            const datePaiement = document.getElementById('paiement-loyer-date').value;
            const moisLoyer = document.getElementById('paiement-loyer-mois').value;
            const prixLoyer = parseFloat(document.getElementById('paiement-loyer-prix').value);
            const depenses = parseFloat(document.getElementById('paiement-loyer-depenses').value);
            const justificatifsInput = document.getElementById('paiement-loyer-justificatifs');

            const selectedLocataire = locataireData.find(loc => loc.id === locataireId);
            if (!selectedLocataire) {
                alert("Veuillez sélectionner un locataire valide.");
                return;
            }

            let justificatifsBase64 = [];
            const files = justificatifsInput.files;

            if (files.length > 0) {
                let filesProcessed = 0;
                Array.from(files).forEach(file => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        justificatifsBase64.push(reader.result);
                        filesProcessed++;
                        if (filesProcessed === files.length) {
                            savePaiementLoyerData(id, rapportNum, selectedLocataire.nom, typeEntreprise, codeMaison, datePaiement, moisLoyer, prixLoyer, depenses, justificatifsBase64);
                        }
                    };
                    reader.readAsDataURL(file);
                });
            } else {
                if (id) {
                    const existingEntry = paiementLoyerData.find(item => item.id === id);
                    if (existingEntry) {
                        justificatifsBase64 = existingEntry.justificatifs || [];
                    }
                }
                savePaiementLoyerData(id, rapportNum, selectedLocataire.nom, typeEntreprise, codeMaison, datePaiement, moisLoyer, prixLoyer, depenses, justificatifsBase64);
            }
        });
    }

    function savePaiementLoyerData(id, rapportNum, nomLocataire, typeEntreprise, codeMaison, datePaiement, moisLoyer, prixLoyer, depenses, justificatifsBase64) {
        const newEntry = {
            id: id || generateUniqueId(),
            rapportNum: rapportNum || generateReportNumber('LOY'),
            nomLocataire: nomLocataire,
            typeEntreprise: typeEntreprise,
            codeMaison: codeMaison,
            datePaiement: datePaiement,
            moisLoyer: moisLoyer,
            prixLoyer: prixLoyer,
            depenses: depenses,
            justificatifs: justificatifsBase64,
            responsableApp: responsableName,
            timestamp: new Date().toISOString()
        };

        if (id) {
            const index = paiementLoyerData.findIndex(item => item.id === id);
            if (index !== -1) {
                paiementLoyerData[index] = newEntry;
                alert('Paiement de loyer modifié avec succès !');
            }
        } else {
            paiementLoyerData.push(newEntry);
            alert('Paiement de loyer enregistré avec succès !');
        }
        saveData('paiementLoyerData', paiementLoyerData);
        displayPaiementLoyerTable();
        paiementLoyerForm.reset();
        document.getElementById('paiement-loyer-id').value = '';
        document.getElementById('paiement-loyer-rapport').value = '';
        document.getElementById('paiement-loyer-code-maison').value = '';
        document.getElementById('paiement-loyer-prix').value = '';
        updateBilan();
        updateCharts();
    }

    function editPaiementLoyer(id) {
        const entry = paiementLoyerData.find(item => item.id === id);
        if (entry) {
            document.getElementById('paiement-loyer-id').value = entry.id;
            document.getElementById('paiement-loyer-rapport').value = entry.rapportNum;
            const locataire = locataireData.find(l => l.nom === entry.nomLocataire && l.codeMaison === entry.codeMaison);
            if (locataire) {
                document.getElementById('paiement-loyer-locataire').value = locataire.id;
            }
            document.getElementById('paiement-loyer-type-entreprise').value = entry.typeEntreprise;
            document.getElementById('paiement-loyer-code-maison').value = entry.codeMaison;
            document.getElementById('paiement-loyer-date').value = entry.datePaiement;
            document.getElementById('paiement-loyer-mois').value = entry.moisLoyer;
            document.getElementById('paiement-loyer-prix').value = entry.prixLoyer;
            document.getElementById('paiement-loyer-depenses').value = entry.depenses;
            // Justificatifs non pré-remplis
            showSection('paiement-loyer-section');
        }
    }

    // Formulaire Ajout de Point de Vente
    const pointDeVenteForm = document.getElementById('point-de-vente-form');
    if (pointDeVenteForm) {
        pointDeVenteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('point-de-vente-id').value;
            const rapportNum = document.getElementById('pdv-rapport').value;
            const nom = document.getElementById('pdv-nom').value;
            const vendeur = document.getElementById('pdv-vendeur').value;
            const telephone = document.getElementById('pdv-telephone').value;
            const autresVendeurs = document.getElementById('pdv-autres-vendeurs').value;
            const adresse = document.getElementById('pdv-adresse').value;
            const superviseurId = document.getElementById('pdv-superviseur').value;

            const selectedSuperviseur = superviseurData.find(s => s.id === superviseurId);
            if (!selectedSuperviseur) {
                alert("Veuillez sélectionner un superviseur valide.");
                return;
            }

            const newEntry = {
                id: id || generateUniqueId(),
                rapportNum: rapportNum || generateReportNumber('PDV'),
                nom: nom,
                vendeur: vendeur,
                telephone: telephone,
                autresVendeurs: autresVendeurs,
                adresse: adresse,
                superviseurId: superviseurId,
                superviseurNom: selectedSuperviseur.nom, // Stocker le nom pour l'affichage
                responsableApp: responsableName,
                timestamp: new Date().toISOString()
            };

            if (id) {
                const index = pointDeVenteData.findIndex(item => item.id === id);
                if (index !== -1) {
                    pointDeVenteData[index] = newEntry;
                    alert('Point de Vente modifié avec succès !');
                }
            } else {
                pointDeVenteData.push(newEntry);
                alert('Point de Vente enregistré avec succès !');
            }
            saveData('pointDeVenteData', pointDeVenteData);
            displayPointDeVenteTable();
            populateVersementPDVDropdown(); // Mise à jour pour le formulaire de versement PDV
            pointDeVenteForm.reset();
            document.getElementById('point-de-vente-id').value = '';
            document.getElementById('pdv-rapport').value = '';
        });
    }

    function editPointDeVente(id) {
        const entry = pointDeVenteData.find(item => item.id === id);
        if (entry) {
            document.getElementById('point-de-vente-id').value = entry.id;
            document.getElementById('pdv-rapport').value = entry.rapportNum;
            document.getElementById('pdv-nom').value = entry.nom;
            document.getElementById('pdv-vendeur').value = entry.vendeur;
            document.getElementById('pdv-telephone').value = entry.telephone;
            document.getElementById('pdv-autres-vendeurs').value = entry.autresVendeurs;
            document.getElementById('pdv-adresse').value = entry.adresse;
            document.getElementById('pdv-superviseur').value = entry.superviseurId;
            showSection('point-de-vente-section');
        }
    }

    // Formulaire Versement des Points de Vente
    const versementForm = document.getElementById('versement-form');
    if (versementForm) {
        // Remplir superviseur et vendeur principal automatiquement
        document.getElementById('versement-point-de-vente').addEventListener('change', (e) => {
            const selectedPdv = pointDeVenteData.find(pdv => pdv.id === e.target.value);
            if (selectedPdv) {
                document.getElementById('versement-superviseur').value = selectedPdv.superviseurNom;
                document.getElementById('versement-vendeur-principal').value = selectedPdv.vendeur;
            } else {
                document.getElementById('versement-superviseur').value = '';
                document.getElementById('versement-vendeur-principal').value = '';
            }
        });

        versementForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('versement-id').value;
            const rapportNum = document.getElementById('versement-numero').value;
            const typeEntreprise = document.getElementById('versement-entreprise').value;
            const pointDeVenteId = document.getElementById('versement-point-de-vente').value;
            const montantVerse = parseFloat(document.getElementById('versement-montant').value);
            const depenses = parseFloat(document.getElementById('versement-depenses').value);
            const description = document.getElementById('versement-description').value;

            const selectedPdv = pointDeVenteData.find(pdv => pdv.id === pointDeVenteId);
            if (!selectedPdv) {
                alert("Veuillez sélectionner un point de vente valide.");
                return;
            }

            const newEntry = {
                id: id || generateUniqueId(),
                rapportNum: rapportNum || generateReportNumber('VPV'),
                typeEntreprise: typeEntreprise,
                pointDeVenteId: pointDeVenteId,
                pointDeVenteNom: selectedPdv.nom, // Stocker le nom pour l'affichage
                superviseurNom: selectedPdv.superviseurNom,
                vendeurPrincipal: selectedPdv.vendeur,
                montantVerse: montantVerse,
                depenses: depenses,
                description: description,
                responsableApp: responsableName,
                timestamp: new Date().toISOString()
            };

            if (id) {
                const index = versementPDVData.findIndex(item => item.id === id);
                if (index !== -1) {
                    versementPDVData[index] = newEntry;
                    alert('Versement de Point de Vente modifié avec succès !');
                }
            } else {
                versementPDVData.push(newEntry);
                alert('Versement de Point de Vente enregistré avec succès !');
            }
            saveData('versementPDVData', versementPDVData);
            displayVersementPDVTable();
            versementForm.reset();
            document.getElementById('versement-id').value = '';
            document.getElementById('versement-numero').value = '';
            document.getElementById('versement-superviseur').value = '';
            document.getElementById('versement-vendeur-principal').value = '';
            updateBilan();
            updateCharts();
        });
    }

    function editVersementPDV(id) {
        const entry = versementPDVData.find(item => item.id === id);
        if (entry) {
            document.getElementById('versement-id').value = entry.id;
            document.getElementById('versement-numero').value = entry.rapportNum;
            document.getElementById('versement-entreprise').value = entry.typeEntreprise;
            document.getElementById('versement-point-de-vente').value = entry.pointDeVenteId;
            document.getElementById('versement-superviseur').value = entry.superviseurNom;
            document.getElementById('versement-vendeur-principal').value = entry.vendeurPrincipal;
            document.getElementById('versement-montant').value = entry.montantVerse;
            document.getElementById('versement-depenses').value = entry.depenses;
            document.getElementById('versement-description').value = entry.description;
            showSection('versement-section');
        }
    }

    // --- Navigation et Affichage des Sections ---
    const navLinks = document.querySelectorAll('.nav-link');
    const formSections = document.querySelectorAll('.form-section');

    function showSection(targetId) {
        formSections.forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none'; // Cacher toutes les sections
        });
        const activeSection = document.getElementById(targetId);
        if (activeSection) {
            activeSection.classList.add('active');
            activeSection.style.display = 'block'; // Afficher la section active

            // Logique spécifique pour la section Reçu de Rapport
            if (targetId === 'rapport-reçu-section') {
                // S'assurer que les dropdowns sont à jour lors de l'affichage
                // Pas besoin de pré-remplir, ils sont gérés par les événements change
            }
            // Mettre à jour les bilans et diagrammes si ces sections sont activées
            if (targetId === 'bilan-section') {
                updateBilan();
            } else if (targetId === 'diagrammes-section') {
                updateCharts();
            }
        }
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
            const targetId = `${link.dataset.target}-section`;
            showSection(targetId);
        });
    });

    // Afficher la première section au chargement
    showSection('entreprise-section'); // Par défaut, afficher la section Entreprise

    // --- Fonctionnalité d'impression ---
    document.querySelectorAll('.print-button').forEach(button => {
        button.addEventListener('click', (event) => {
            const targetId = event.target.dataset.targetId; // Pour les tableaux
            const receiptTitle = event.target.dataset.receiptTitle; // Pour les titres de reçu

            if (targetId) { // Boutons "Imprimer Tableau"
                const tableToPrint = document.getElementById(targetId);
                if (tableToPrint) {
                    printElement(tableToPrint, receiptTitle);
                } else {
                    alert('Le tableau à imprimer n\'a pas été trouvé.');
                }
            }
            // Les boutons "Imprimer Liste du Tableau" et "Imprimer Reçu" de la section "Reçu de Rapport" seront gérés séparément.
        });
    });

    function printElement(element, title = 'Document') {
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write(`
            <html>
            <head>
                <title>${title}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    h1 { text-align: center; margin-bottom: 20px; }
                    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                    th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                    img { max-width: 100px; max-height: 100px; display: block; margin: auto; }
                    a { color: blue; text-decoration: underline; }
                </style>
            </head>
            <body>
                <h1>${title}</h1>
                ${element.outerHTML}
                <p style="text-align: right; margin-top: 30px;">Responsable: ${responsableName}</p>
                <p style="text-align: right;">Date: ${new Date().toLocaleDateString('fr-FR')}</p>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    // --- Logique du Bilan Global ---
    function updateBilan() {
        let totalLoyersRecus = 0;
        let totalVersementsTD = 0;
        let totalDepensesLoyers = 0;
        let totalDepensesVTD = 0;
        let totalVersementsPDV = 0;
        let totalDepensesPDV = 0;

        paiementLoyerData.forEach(p => {
            totalLoyersRecus += p.prixLoyer;
            totalDepensesLoyers += p.depenses;
        });

        versementTravailleurDirecteData.forEach(v => {
            totalVersementsTD += v.montantVerser;
            totalDepensesVTD += v.depenses;
        });

        versementPDVData.forEach(v => {
            totalVersementsPDV += v.montantVerse;
            totalDepensesPDV += v.depenses;
        });

        const soldeGlobalNet = (totalLoyersRecus + totalVersementsPDV) - (totalVersementsTD + totalDepensesLoyers + totalDepensesVTD + totalDepensesPDV);

        document.getElementById('total-loyers-recus').textContent = `${totalLoyersRecus.toLocaleString('fr-FR')} FCFA`;
        document.getElementById('total-vtd').textContent = `${totalVersementsTD.toLocaleString('fr-FR')} FCFA`;
        document.getElementById('total-depenses-loyers').textContent = `${totalDepensesLoyers.toLocaleString('fr-FR')} FCFA`;
        document.getElementById('total-depenses-vtd').textContent = `${totalDepensesVTD.toLocaleString('fr-FR')} FCFA`;
        document.getElementById('total-versements-pdv').textContent = `${totalVersementsPDV.toLocaleString('fr-FR')} FCFA`;
        document.getElementById('total-depenses-pdv').textContent = `${totalDepensesPDV.toLocaleString('fr-FR')} FCFA`;
        document.getElementById('solde-global-net').textContent = `${soldeGlobalNet.toLocaleString('fr-FR')} FCFA`;

        // Remplir les tableaux de détail
        const bilanPaiementsLoyerTableBody = document.querySelector('#bilan-paiements-loyer-table tbody');
        bilanPaiementsLoyerTableBody.innerHTML = '';
        paiementLoyerData.forEach(data => {
            const row = bilanPaiementsLoyerTableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.nomLocataire;
            row.insertCell().textContent = data.moisLoyer;
            row.insertCell().textContent = `${data.prixLoyer.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = `${data.depenses.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = data.datePaiement;
            row.insertCell().textContent = data.responsableApp;
        });

        const bilanVTDTableBody = document.querySelector('#bilan-vtd-table tbody');
        bilanVTDTableBody.innerHTML = '';
        versementTravailleurDirecteData.forEach(data => {
            const row = bilanVTDTableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.nomPrenom;
            row.insertCell().textContent = `${data.montantVerser.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = `${data.depenses.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = new Date(data.timestamp).toLocaleDateString('fr-FR');
            row.insertCell().textContent = data.responsableApp;
        });

        const bilanPDVTableBody = document.querySelector('#bilan-versements-pdv-table tbody');
        bilanPDVTableBody.innerHTML = '';
        versementPDVData.forEach(data => {
            const row = bilanPDVTableBody.insertRow();
            row.insertCell().textContent = data.rapportNum;
            row.insertCell().textContent = data.pointDeVenteNom;
            row.insertCell().textContent = `${data.montantVerse.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = `${data.depenses.toLocaleString('fr-FR')} FCFA`;
            row.insertCell().textContent = new Date(data.timestamp).toLocaleDateString('fr-FR');
            row.insertCell().textContent = data.responsableApp;
        });
    }

    // --- Logique des Diagrammes ---
    let loyerChart, depensesChart, comparisonChart;

    function updateCharts() {
        // Données pour LoyerChart (Revenus par Mois)
        const loyerDataByMonth = {};
        paiementLoyerData.forEach(p => {
            const date = new Date(p.datePaiement);
            const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            loyerDataByMonth[monthYear] = (loyerDataByMonth[monthYear] || 0) + p.prixLoyer;
        });
        const sortedLoyerMonths = Object.keys(loyerDataByMonth).sort();
        const loyerAmounts = sortedLoyerMonths.map(month => loyerDataByMonth[month]);
        const loyerLabels = sortedLoyerMonths.map(month => {
            const [year, monthNum] = month.split('-');
            const date = new Date(year, parseInt(monthNum) - 1, 1);
            return date.toLocaleString('fr-FR', {
                month: 'long',
                year: 'numeric'
            });
        });

        // Données pour DepensesChart (Dépenses par Catégorie)
        let totalDepensesLoyers = 0;
        let totalDepensesVTD = 0;
        let totalDepensesPDV = 0;
        paiementLoyerData.forEach(p => totalDepensesLoyers += p.depenses);
        versementTravailleurDirecteData.forEach(v => totalDepensesVTD += v.depenses);
        versementPDVData.forEach(v => totalDepensesPDV += v.depenses);

        const depensesLabels = ['Dépenses Loyers', 'Dépenses Travailleurs Directs', 'Dépenses Points de Vente'];
        const depensesAmounts = [totalDepensesLoyers, totalDepensesVTD, totalDepensesPDV];

        // Données pour ComparisonChart (Loyers vs Versements TD)
        const comparisonLabels = ['Loyers Reçus', 'Versements Travailleurs Directs'];
        const comparisonAmounts = [
            paiementLoyerData.reduce((sum, p) => sum + p.prixLoyer, 0),
            versementTravailleurDirecteData.reduce((sum, v) => sum + v.montantVerser, 0)
        ];

        // Détruire les anciens graphiques si ils existent
        if (loyerChart) loyerChart.destroy();
        if (depensesChart) depensesChart.destroy();
        if (comparisonChart) comparisonChart.destroy();

        // Initialiser LoyerChart
        const ctxLoyer = document.getElementById('loyerChart').getContext('2d');
        loyerChart = new Chart(ctxLoyer, {
            type: 'bar',
            data: {
                labels: loyerLabels,
                datasets: [{
                    label: 'Montant des Loyers Reçus (FCFA)',
                    data: loyerAmounts,
                    backgroundColor: 'rgba(75, 192, 192, 0.6)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Montant (FCFA)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Mois'
                        }
                    }
                }
            }
        });

        // Initialiser DepensesChart
        const ctxDepenses = document.getElementById('depensesChart').getContext('2d');
        depensesChart = new Chart(ctxDepenses, {
            type: 'pie',
            data: {
                labels: depensesLabels,
                datasets: [{
                    label: 'Dépenses par Catégorie (FCFA)',
                    data: depensesAmounts,
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.6)',
                        'rgba(54, 162, 235, 0.6)',
                        'rgba(255, 206, 86, 0.6)'
                    ],
                    borderColor: [
                        'rgba(255, 99, 132, 1)',
                        'rgba(54, 162, 235, 1)',
                        'rgba(255, 206, 86, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed !== null) {
                                    label += context.parsed.toLocaleString('fr-FR') + ' FCFA';
                                }
                                return label;
                            }
                        }
                    }
                }
            }
        });

        // Initialiser ComparisonChart
        const ctxComparison = document.getElementById('comparisonChart').getContext('2d');
        comparisonChart = new Chart(ctxComparison, {
            type: 'bar',
            data: {
                labels: comparisonLabels,
                datasets: [{
                    label: 'Montant (FCFA)',
                    data: comparisonAmounts,
                    backgroundColor: [
                        'rgba(153, 102, 255, 0.6)',
                        'rgba(255, 159, 64, 0.6)'
                    ],
                    borderColor: [
                        'rgba(153, 102, 255, 1)',
                        'rgba(255, 159, 64, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Montant (FCFA)'
                        }
                    }
                }
            }
        });
    }

    // --- Nouvelle Logique pour "Reçu de Rapport" ---
    const reportMonthSelect = document.getElementById('report-month');
    const reportYearInput = document.getElementById('report-year');
    const reportTypeSelect = document.getElementById('report-type-selection');
    const reportNumberSelect = document.getElementById('report-number-selection');
    const imprimerListeTableauBtn = document.getElementById('imprimer-liste-tableau-button');
    const imprimerRecuBtn = document.getElementById('imprimer-reçu-button');
    const reportDetailsContainer = document.getElementById('report-details-container');

    // Mettre l'année par défaut à l'année actuelle
    reportYearInput.value = new Date().getFullYear();

    // Fonction pour obtenir toutes les données brutes
    function getAllData() {
        return {
            entreprise: entrepriseData,
            superviseur: superviseurData,
            travailleurDirecte: travailleurDirecteData,
            'formulaire-versement-travailleur-directe': versementTravailleurDirecteData,
            maison: maisonData,
            locataire: locataireData,
            'paiement-loyer': paiementLoyerData,
            'point-de-vente': pointDeVenteData,
            versement: versementPDVData
        };
    }

    // Mettre à jour les numéros de rapport en fonction des sélections
    function updateReportNumberOptions() {
        const selectedMonth = reportMonthSelect.value;
        const selectedYear = reportYearInput.value;
        const selectedType = reportTypeSelect.value;
        const allData = getAllData();
        let filteredReports = [];

        if (selectedMonth && selectedYear && selectedType && allData[selectedType]) {
            filteredReports = allData[selectedType].filter(item => {
                const itemDate = new Date(item.timestamp);
                const itemMonth = String(itemDate.getMonth() + 1).padStart(2, '0');
                const itemYear = itemDate.getFullYear().toString();
                return itemMonth === selectedMonth && itemYear === selectedYear;
            });
        }

        reportNumberSelect.innerHTML = '<option value="" disabled selected hidden>-- Sélectionnez un numéro de rapport --</option>';
        filteredReports.sort((a, b) => { // Trier les rapports par numéro ou date
            if (a.rapportNum && b.rapportNum) {
                return a.rapportNum.localeCompare(b.rapportNum);
            }
            return new Date(a.timestamp) - new Date(b.timestamp);
        }).forEach(item => {
            const option = document.createElement('option');
            option.value = item.id; // Utiliser l'ID pour récupérer les détails
            option.textContent = item.rapportNum || `ID: ${item.id.substring(0, 5)}...`; // Afficher le numéro de rapport si dispo
            reportNumberSelect.appendChild(option);
        });
        reportDetailsContainer.innerHTML = '<p>Sélectionnez un type de rapport, un mois, une année et un numéro de rapport pour afficher les détails.</p>';
        imprimerRecuBtn.disabled = true;
    }

    // Afficher les détails du rapport sélectionné
    function displayReportDetails() {
        const selectedType = reportTypeSelect.value;
        const selectedReportId = reportNumberSelect.value;
        const allData = getAllData();

        reportDetailsContainer.innerHTML = '';
        imprimerRecuBtn.disabled = true;

        if (selectedType && selectedReportId) {
            const dataArray = allData[selectedType];
            const selectedReport = dataArray ? dataArray.find(item => item.id === selectedReportId) : null;

            if (selectedReport) {
                let detailsHTML = '<h3>Détails du Reçu</h3>';
                detailsHTML += '<p><strong>Numéro de Rapport:</strong> ' + (selectedReport.rapportNum || 'N/A') + '</p>';
                detailsHTML += '<p><strong>Date d\'Enregistrement:</strong> ' + new Date(selectedReport.timestamp).toLocaleString('fr-FR') + '</p>';
                detailsHTML += '<p><strong>Responsable Application:</strong> ' + (selectedReport.responsableApp || 'N/A') + '</p>';

                // Ajout des détails spécifiques pour chaque type de rapport
                switch (selectedType) {
                    case 'entreprise':
                        detailsHTML += '<p><strong>Type d\'Entreprise:</strong> ' + selectedReport.type + '</p>';
                        detailsHTML += '<p><strong>Nom du Responsable (Entreprise):</strong> ' + selectedReport.responsableEntreprise + '</p>';
                        break;
                    case 'superviseur':
                        detailsHTML += '<p><strong>Code de Service:</strong> ' + selectedReport.codeService + '</p>';
                        detailsHTML += '<p><strong>Nom & Prénom:</strong> ' + selectedReport.nom + '</p>';
                        detailsHTML += '<p><strong>Téléphone:</strong> ' + selectedReport.telephone + '</p>';
                        detailsHTML += '<p><strong>Adresse:</strong> ' + selectedReport.adresse + '</p>';
                        detailsHTML += '<p><strong>Type d\'entreprise:</strong> ' + selectedReport.typeEntreprise + '</p>';
                        detailsHTML += '<p><strong>Points de Vente Contrôlés:</strong> ' + selectedReport.pointDeVente + '</p>';
                        if (selectedReport.photo) {
                            detailsHTML += `<p><strong>Photo:</strong><br><img src="${selectedReport.photo}" alt="Photo Superviseur" style="max-width:200px; max-height:200px;"></p>`;
                        }
                        break;
                    case 'travailleur-directe':
                        detailsHTML += '<p><strong>Code de Service:</strong> ' + selectedReport.codeService + '</p>';
                        detailsHTML += '<p><strong>Nom & Prénom:</strong> ' + selectedReport.nom + '</p>';
                        detailsHTML += '<p><strong>Téléphone:</strong> ' + selectedReport.telephone + '</p>';
                        detailsHTML += '<p><strong>Type d\'entreprise:</strong> ' + selectedReport.typeEntreprise + '</p>';
                        detailsHTML += '<p><strong>Point de Vente:</strong> ' + selectedReport.pointDeVente + '</p>';
                        if (selectedReport.photo) {
                            detailsHTML += `<p><strong>Photo:</strong><br><img src="${selectedReport.photo}" alt="Photo Travailleur Direct" style="max-width:200px; max-height:200px;"></p>`;
                        }
                        break;
                    case 'formulaire-versement-travailleur-directe':
                        detailsHTML += '<p><strong>Code Service:</strong> ' + selectedReport.codeService + '</p>';
                        detailsHTML += '<p><strong>Nom & Prénom (Travailleur):</strong> ' + selectedReport.nomPrenom + '</p>';
                        detailsHTML += '<p><strong>Type d\'entreprise:</strong> ' + selectedReport.typeEntreprise + '</p>';
                        detailsHTML += '<p><strong>Point de Vente:</strong> ' + selectedReport.pointDeVente + '</p>';
                        detailsHTML += '<p><strong>Montant Versé:</strong> ' + selectedReport.montantVerser.toLocaleString('fr-FR') + ' FCFA</p>';
                        detailsHTML += '<p><strong>Dépenses:</strong> ' + selectedReport.depenses.toLocaleString('fr-FR') + ' FCFA</p>';
                        if (selectedReport.justificatif) {
                            detailsHTML += `<p><strong>Justificatif:</strong> <a href="${selectedReport.justificatif}" target="_blank">Voir Justificatif</a></p>`;
                        }
                        break;
                    case 'maison':
                        detailsHTML += '<p><strong>Code de Maison:</strong> ' + selectedReport.code + '</p>';
                        detailsHTML += '<p><strong>Montant du Loyer:</strong> ' + selectedReport.montantLouer.toLocaleString('fr-FR') + ' FCFA</p>';
                        detailsHTML += '<p><strong>Quotient:</strong> ' + selectedReport.quotient.toLocaleString('fr-FR') + ' FCFA</p>';
                        detailsHTML += '<p><strong>Adresse & Quartier:</strong> ' + selectedReport.adresse + '</p>';
                        detailsHTML += '<p><strong>Nombre de Pièces:</strong> ' + selectedReport.pieces + '</p>';
                        detailsHTML += '<p><strong>Description:</strong> ' + selectedReport.description + '</p>';
                        detailsHTML += '<p><strong>Statut:</strong> ' + selectedReport.statut + '</p>';
                        break;
                    case 'locataire':
                        detailsHTML += '<p><strong>Code Maison:</strong> ' + selectedReport.codeMaison + '</p>';
                        detailsHTML += '<p><strong>Nom & Prénom:</strong> ' + selectedReport.nom + '</p>';
                        detailsHTML += '<p><strong>Profession:</strong> ' + selectedReport.profession + '</p>';
                        if (selectedReport.photo) {
                            detailsHTML += `<p><strong>Photo:</strong><br><img src="${selectedReport.photo}" alt="Photo Locataire" style="max-width:200px; max-height:200px;"></p>`;
                        }
                        break;
                    case 'paiement-loyer':
                        detailsHTML += '<p><strong>Nom & Prénom Locataire:</strong> ' + selectedReport.nomLocataire + '</p>';
                        detailsHTML += '<p><strong>Type d\'entreprise:</strong> ' + selectedReport.typeEntreprise + '</p>';
                        detailsHTML += '<p><strong>Code Maison:</strong> ' + selectedReport.codeMaison + '</p>';
                        detailsHTML += '<p><strong>Date du Paiement:</strong> ' + selectedReport.datePaiement + '</p>';
                        detailsHTML += '<p><strong>Mois de Loyer:</strong> ' + selectedReport.moisLoyer + '</p>';
                        detailsHTML += '<p><strong>Prix du Loyer:</strong> ' + selectedReport.prixLoyer.toLocaleString('fr-FR') + ' FCFA</p>';
                        detailsHTML += '<p><strong>Dépenses Associées:</strong> ' + selectedReport.depenses.toLocaleString('fr-FR') + ' FCFA</p>';
                        if (selectedReport.justificatifs && selectedReport.justificatifs.length > 0) {
                            detailsHTML += '<p><strong>Justificatifs:</strong></p><ul>';
                            selectedReport.justificatifs.forEach((src, index) => {
                                detailsHTML += `<li><a href="${src}" target="_blank">Voir Justificatif ${index + 1}</a></li>`;
                            });
                            detailsHTML += '</ul>';
                        }
                        break;
                    case 'point-de-vente':
                        detailsHTML += '<p><strong>Nom du Point de Vente:</strong> ' + selectedReport.nom + '</p>';
                        detailsHTML += '<p><strong>Vendeur principal:</strong> ' + selectedReport.vendeur + '</p>';
                        detailsHTML += '<p><strong>Téléphone:</strong> ' + selectedReport.telephone + '</p>';
                        detailsHTML += '<p><strong>Autres Vendeurs:</strong> ' + selectedReport.autresVendeurs + '</p>';
                        detailsHTML += '<p><strong>Adresse & Quartier:</strong> ' + selectedReport.adresse + '</p>';
                        detailsHTML += '<p><strong>Superviseur:</strong> ' + selectedReport.superviseurNom + '</p>';
                        break;
                    case 'versement':
                        detailsHTML += '<p><strong>Type d\'entreprise:</strong> ' + selectedReport.typeEntreprise + '</p>';
                        detailsHTML += '<p><strong>Point de Vente:</strong> ' + selectedReport.pointDeVenteNom + '</p>';
                        detailsHTML += '<p><strong>Superviseur:</strong> ' + selectedReport.superviseurNom + '</p>';
                        detailsHTML += '<p><strong>Vendeur Principal:</strong> ' + selectedReport.vendeurPrincipal + '</p>';
                        detailsHTML += '<p><strong>Montant Versé:</strong> ' + selectedReport.montantVerse.toLocaleString('fr-FR') + ' FCFA</p>';
                        detailsHTML += '<p><strong>Dépenses:</strong> ' + selectedReport.depenses.toLocaleString('fr-FR') + ' FCFA</p>';
                        detailsHTML += '<p><strong>Description:</strong> ' + selectedReport.description + '</p>';
                        break;
                    case 'bilan':
                        // Le bilan est global, pas un reçu par enregistrement.
                        // On pourrait afficher un message spécifique ou les totaux filtrés si souhaité.
                        detailsHTML += '<p>Le "Bilan Global" n\'a pas de reçu individuel. Veuillez consulter la section Bilan Global pour les totaux.</p>';
                        imprimerRecuBtn.disabled = true; // Désactiver l'impression de reçu pour le bilan
                        break;
                    case 'diagrammes':
                        detailsHTML += '<p>Les "Diagrammes" sont des visualisations, ils n\'ont pas de reçu individuel.</p>';
                        imprimerRecuBtn.disabled = true; // Désactiver l'impression de reçu pour les diagrammes
                        break;
                }
                reportDetailsContainer.innerHTML = detailsHTML;
                // Activer le bouton imprimer reçu seulement si ce n'est pas bilan ou diagrammes
                if (selectedType !== 'bilan' && selectedType !== 'diagrammes') {
                    imprimerRecuBtn.disabled = false;
                }
            } else {
                reportDetailsContainer.innerHTML = '<p>Détails du rapport non trouvés pour la sélection.</p>';
            }
        } else {
            reportDetailsContainer.innerHTML = '<p>Sélectionnez un type de rapport, un mois, une année et un numéro de rapport pour afficher les détails.</p>';
        }
    }

    // Écouteurs d'événements pour la section "Reçu de Rapport"
    reportMonthSelect.addEventListener('change', updateReportNumberOptions);
    reportYearInput.addEventListener('change', updateReportNumberOptions);
    reportTypeSelect.addEventListener('change', updateReportNumberOptions);
    reportNumberSelect.addEventListener('change', displayReportDetails);

    // Bouton "Imprimer Liste du Tableau" pour la section "Reçu de Rapport"
    imprimerListeTableauBtn.addEventListener('click', () => {
        const selectedType = reportTypeSelect.value;
        let tableToPrint;
        let title = 'Liste du Tableau';

        switch (selectedType) {
            case 'entreprise':
                tableToPrint = document.getElementById('entreprise-table');
                title = 'Liste des Entreprises';
                break;
            case 'superviseur':
                tableToPrint = document.getElementById('superviseur-table');
                title = 'Liste des Superviseurs';
                break;
            case 'travailleur-directe':
                tableToPrint = document.getElementById('travailleur-directe-table');
                title = 'Liste des Travailleurs Directs';
                break;
            case 'formulaire-versement-travailleur-directe':
                tableToPrint = document.getElementById('versement-travailleur-directe-table');
                title = 'Liste des Versements Travailleurs Directs';
                break;
            case 'maison':
                tableToPrint = document.getElementById('maison-table');
                title = 'Liste des Maisons';
                break;
            case 'locataire':
                tableToPrint = document.getElementById('locataire-table');
                title = 'Liste des Locataires';
                break;
            case 'paiement-loyer':
                tableToPrint = document.getElementById('paiement-loyer-table');
                title = 'Liste des Paiements de Loyer';
                break;
            case 'point-de-vente':
                tableToPrint = document.getElementById('point-de-vente-table');
                title = 'Liste des Points de Vente';
                break;
            case 'versement':
                tableToPrint = document.getElementById('versement-table');
                title = 'Liste des Versements des Points de Vente';
                break;
            case 'bilan':
                // Pour le bilan, on peut imprimer la section entière ou un résumé
                // Ici, on va imprimer les tables de détail du bilan
                const bilanSection = document.getElementById('bilan-section');
                if (bilanSection) {
                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = `
                        <h2>Bilan Global</h2>
                        ${document.querySelector('.summary-cards').outerHTML}
                        <h3>Détail des Transactions (Paiements de Loyer)</h3>
                        ${document.getElementById('bilan-paiements-loyer-table').outerHTML}
                        <h3>Détail des Transactions (Versements Travailleurs Directs)</h3>
                        ${document.getElementById('bilan-vtd-table').outerHTML}
                        <h3>Détail des Transactions (Versements Points de Vente)</h3>
                        ${document.getElementById('bilan-versements-pdv-table').outerHTML}
                    `;
                    printElement(tempDiv, 'Bilan Global Détaillé');
                    return; // Sortir après l'impression du bilan
                } else {
                    alert('Section Bilan Global non trouvée.');
                    return;
                }
            case 'diagrammes':
                alert('Pour imprimer les diagrammes, veuillez utiliser la fonction d\'impression de votre navigateur directement sur la section Diagrammes.');
                return; // Ne rien faire
            default:
                alert('Veuillez sélectionner un type de rapport valide pour imprimer la liste.');
                return;
        }

        if (tableToPrint) {
            printElement(tableToPrint, title);
        } else {
            alert('Aucune liste à imprimer pour le type de rapport sélectionné.');
        }
    });

    // Bouton "Imprimer Reçu" pour la section "Reçu de Rapport"
    imprimerRecuBtn.addEventListener('click', () => {
        const detailsContent = reportDetailsContainer.innerHTML;
        if (detailsContent && detailsContent.includes('Détails du Reçu')) {
            printElement(reportDetailsContainer, 'Reçu Détaillé du Rapport');
        } else {
            alert('Aucun reçu détaillé à imprimer. Veuillez sélectionner un numéro de rapport et afficher ses détails.');
        }
    });

    // --- Appel initial des fonctions ---
    updateAllDropdowns();
    updateAllTables();
    updateBilan();
    updateCharts();
});



//CODE DE PROTECTION



// Définis le mot de passe requis
const motDePasseRequis = '00C1';

// Demande à l'utilisateur d'entrer le mot de passe
let motDePasseSaisi = prompt('Veuillez entrer le mot de passe pour accéder à l\'application.');

// Vérifie si le mot de passe saisi est correct
if (motDePasseSaisi === motDePasseRequis) {
  // Le mot de passe est correct, tu peux continuer
  alert('Accès accordé !');
  // Ici, tu peux mettre tout le code de ton application
  // Par exemple, afficher le contenu de la page
} else {
  // Le mot de passe est incorrect
  alert('Mot de passe incorrect. Accès refusé !');
  // Tu peux rediriger l'utilisateur ou cacher le contenu
  window.location.href = ''; // Exemple de redirection
}
