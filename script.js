document.addEventListener("DOMContentLoaded", function () {
    let currentAudio = null; // contrôle si un audio est en cours ou non
    let numCase = 0; // sert pour différencier tous les audios entre eux
    let trackCount = 0;

    // Variable pour l'API
    const login = "delavigne";

    const overlay = document.getElementById("overlay");
    const overlayContent = document.getElementById("overlay-content");
    const listContainer = document.querySelector(".list-nonclick");

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function formatTime(seconds) {
        if (!isFinite(seconds) || seconds < 0) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return mins + ":" + (secs < 10 ? "0" : "") + secs;
    }

    function fermerOverlay() {
        overlay.classList.remove("is-open");
        overlay.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        if (currentAudio) {
            currentAudio.pause();
            currentAudio.currentTime = 0;
            currentAudio = null;
        }
    }

    // Fermer l'overlay au clic sur le fond ou avec Échap
    overlay.addEventListener("click", function (event) {
        if (event.target === overlay) {
            fermerOverlay();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && overlay.classList.contains("is-open")) {
            fermerOverlay();
        }
    });

    // Charger les données depuis musique.json
    fetch("musique.json")
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            console.log("Données chargées :", data);
            data.forEach(function (contenuCase) {
                ajouterMusique(contenuCase);
            });
        });

    // Fonction pour afficher une musique (carte pochette + vinyle qui dépasse)
    function ajouterMusique(contenuCase) {
        trackCount++;
        const numero = trackCount < 10 ? "0" + trackCount : String(trackCount);

        const blocMusique = document.createElement("section");
        blocMusique.className = "music-card";
        blocMusique.setAttribute("tabindex", "0");
        blocMusique.setAttribute("role", "button");
        blocMusique.setAttribute("aria-label", "Découvrir " + contenuCase.nom);

        blocMusique.innerHTML =
            '<div class="card-top">' +
                '<span class="track-num">' + numero + '</span>' +
                '<span class="card-category">' + escapeHtml(contenuCase.categorie) + '</span>' +
            '</div>' +
            '<div class="vinyl-sleeve-wrapper">' +
                '<img src="./img/vinyle.png" alt="" class="card-vinyl" aria-hidden="true">' +
                '<div class="cover-frame">' +
                    '<img src="' + escapeHtml(contenuCase.img) + '" class="pochette-img" alt="Pochette de la musique : ' + escapeHtml(contenuCase.nom) + '">' +
                '</div>' +
            '</div>' +
            '<div class="card-info">' +
                '<h2><em>' + escapeHtml(contenuCase.nom) + '</em></h2>' +
                '<span class="card-arrow" aria-hidden="true">&rarr;</span>' +
            '</div>';

        // Clic ou clavier pour afficher l'overlay
        blocMusique.addEventListener("click", function () {
            afficherOverlay(contenuCase);
        });
        blocMusique.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                afficherOverlay(contenuCase);
            }
        });

        listContainer.append(blocMusique);
    }

    // Fonction pour afficher l'overlay avec le lecteur vinyle et toutes les infos
    function afficherOverlay(contenuCase) {
        if (currentAudio) {
            currentAudio.pause();
            currentAudio = null;
        }

        const audioId = "audio" + numCase;
        const playId = "play" + numCase;

        const platformItems = [];
        if (contenuCase.urlspotify) {
            platformItems.push(
                '<li><a class="platform-pill" href="' + escapeHtml(contenuCase.urlspotify) + '" target="_blank" rel="noopener noreferrer">' +
                '<img src="./img/spotify.png" alt="" aria-hidden="true"><span>Spotify</span></a></li>'
            );
        }
        if (contenuCase.urlytb) {
            platformItems.push(
                '<li><a class="platform-pill" href="' + escapeHtml(contenuCase.urlytb) + '" target="_blank" rel="noopener noreferrer">' +
                '<img src="./img/youtube.png" alt="" aria-hidden="true"><span>YouTube</span></a></li>'
            );
        }
        if (contenuCase.urlapplemusic) {
            platformItems.push(
                '<li><a class="platform-pill" href="' + escapeHtml(contenuCase.urlapplemusic) + '" target="_blank" rel="noopener noreferrer">' +
                '<img src="./img/applemusic.png" alt="" aria-hidden="true"><span>Apple Music</span></a></li>'
            );
        }

        const contenuOverlay =
            '<button id="closeOverlay" class="close-button" aria-label="Fermer la fenêtre">&#10005;</button>' +
            '<div class="modal-grid">' +
                '<div class="modal-vinyl-stage" id="modalVinylStage">' +
                    '<img src="./img/vinyle.png" alt="" class="modal-vinyl-disc" aria-hidden="true">' +
                    '<img src="' + escapeHtml(contenuCase.img) + '" class="modal-cover" id="pochette" alt="Pochette de la musique : ' + escapeHtml(contenuCase.nom) + '">' +
                '</div>' +
                '<div class="modal-details">' +
                    '<span class="modal-cat">' + escapeHtml(contenuCase.categorie) + '</span>' +
                    '<h2>' + escapeHtml(contenuCase.nom) + '</h2>' +
                    '<p class="modal-description">' + escapeHtml(contenuCase.description) + '</p>' +
                    '<audio id="' + audioId + '" preload="metadata">' +
                        '<source src="' + escapeHtml(contenuCase.audio) + '" type="audio/mpeg">' +
                    '</audio>' +
                    '<div class="audio-player">' +
                        '<button type="button" class="audio-button" id="' + playId + '" aria-label="Lire ou mettre en pause l\'extrait">&#9654;</button>' +
                        '<div class="audio-progress-wrap">' +
                            '<div class="audio-meta">' +
                                '<span id="audioStatus">Extrait 15s</span>' +
                                '<span id="audioTime">0:00 / 0:15</span>' +
                            '</div>' +
                            '<div class="audio-bar" id="audioBar" role="slider" aria-label="Progression de l\'extrait">' +
                                '<div class="audio-bar-fill" id="audioBarFill"></div>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                    (platformItems.length ? '<ul class="platform-links">' + platformItems.join("") + '</ul>' : '') +
                    '<p class="modal-credit">' + escapeHtml(contenuCase.credit) + '</p>' +
                '</div>' +
            '</div>';

        overlayContent.innerHTML = contenuOverlay;
        overlay.classList.add("is-open");
        overlay.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";

        // Gestion du lecteur audio et du vinyle
        const audio = document.getElementById(audioId);
        const playButton = document.getElementById(playId);
        const vinylStage = document.getElementById("modalVinylStage");
        const audioStatus = document.getElementById("audioStatus");
        const audioTime = document.getElementById("audioTime");
        const audioBar = document.getElementById("audioBar");
        const audioBarFill = document.getElementById("audioBarFill");

        let isPlaying = false;
        currentAudio = audio;

        function setPlayingUI(playing) {
            isPlaying = playing;
            if (playing) {
                playButton.innerHTML = "&#9208;";
                vinylStage.classList.add("playing");
                audioStatus.textContent = "En lecture";
            } else {
                playButton.innerHTML = "&#9654;";
                vinylStage.classList.remove("playing");
                audioStatus.textContent = "Extrait 15s";
            }
        }

        audio.addEventListener("loadedmetadata", function () {
            audioTime.textContent = "0:00 / " + formatTime(audio.duration);
        });

        audio.addEventListener("timeupdate", function () {
            if (audio.duration) {
                const percent = (audio.currentTime / audio.duration) * 100;
                audioBarFill.style.width = percent + "%";
                audioTime.textContent = formatTime(audio.currentTime) + " / " + formatTime(audio.duration);
            }
        });

        audio.addEventListener("ended", function () {
            setPlayingUI(false);
            audioBarFill.style.width = "0%";
            audio.currentTime = 0;
        });

        playButton.addEventListener("click", function () {
            if (isPlaying) {
                audio.pause();
                setPlayingUI(false);
            } else {
                audio.play();
                setPlayingUI(true);
            }
        });

        audioBar.addEventListener("click", function (event) {
            if (!audio.duration) return;
            const rect = audioBar.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
            audio.currentTime = ratio * audio.duration;
        });

        document.getElementById("closeOverlay").addEventListener("click", fermerOverlay);

        numCase++;
    }

    // Bouton pour masquer et afficher le formulaire
    const formButton = document.getElementById("formButton");
    const formulaireSection = document.getElementById("formulaire-section");

    formButton.addEventListener("click", function () {
        const isHidden = formulaireSection.style.display === "none" || formulaireSection.style.display === "";
        if (isHidden) {
            formulaireSection.style.display = "block";
            formButton.setAttribute("aria-expanded", "true");
            formButton.textContent = "Cacher le formulaire d'ajout";
            formulaireSection.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
            formulaireSection.style.display = "none";
            formButton.setAttribute("aria-expanded", "false");
            formButton.textContent = "Afficher le formulaire d'ajout";
        }
    });

    // Préparation de la récupération des données du formulaire
    const selecteurMail = document.getElementById("mail");
    const selecteurNom = document.getElementById("nom");
    const selecteurDescription = document.getElementById("description");
    const selecteurImage = document.getElementById("fichierimage");
    const selecteurAudio = document.getElementById("fichieraudio");
    const selecteurSpotify = document.getElementById("urlspotify");
    const selecteurYTB = document.getElementById("urlytb");
    const selecteurApple = document.getElementById("urlapple");
    const selecteurCredits = document.getElementById("credits");
    const selecteurCategorie = document.getElementById("categorie");
    const selecteurURL = document.getElementById("send");

    // Prévisualisation en direct
    selecteurNom.addEventListener("input", function () {
        const list = document.getElementById("nominput");
        const value = selecteurNom.value.trim();
        list.innerHTML = "<h2><em>" + escapeHtml(value || "Nom de la musique") + "</em></h2>";
    });

    selecteurImage.addEventListener("input", function () {
        const previewCover = document.getElementById("imageinput");
        const value = selecteurImage.value.trim();
        if (value) {
            previewCover.innerHTML =
                '<img src="' + escapeHtml(value) + '" class="pochette-img" alt="Pochette de la musique : ' + escapeHtml(selecteurNom.value) + '">';
        } else {
            previewCover.innerHTML = '<div class="cover-placeholder">Pochette</div>';
        }
    });

    // Envoi du formulaire
    selecteurURL.addEventListener("click", function () {
        const email = selecteurMail.value.trim();
        const nom = selecteurNom.value.trim();
        const description = selecteurDescription.value.trim();
        const img = selecteurImage.value.trim();
        const audioFile = selecteurAudio.files[0];
        const urlspoti = selecteurSpotify.value.trim();
        const urlytb = selecteurYTB.value.trim();
        const urlapple = selecteurApple.value.trim();
        const credits = selecteurCredits.value.trim();
        const categori = selecteurCategorie.value.trim();

        if (email === "" || nom === "" || description === "" || categori === "" || credits === "" || img === "") {
            alert("Tous les champs obligatoires ne sont pas remplis !");
            return;
        }

        if (!audioFile) {
            alert("Veuillez sélectionner un fichier audio.");
            return;
        }

        const audio = new Audio();
        audio.src = URL.createObjectURL(audioFile);

        const dureeMax = 15;

        audio.onloadedmetadata = function () {
            const duration = audio.duration;
            if (duration > dureeMax) {
                alert("Le fichier audio dépasse la durée maximale de " + dureeMax + " secondes");
                return;
            }

            const audioURL = URL.createObjectURL(audioFile);

            const message =
                "Nom : " + nom +
                ", Description : " + description +
                ", Catégorie : " + categori +
                ", Crédit : " + credits +
                ", URL Spotify : " + urlspoti +
                ", URL YouTube : " + urlytb +
                ", URL Apple Music : " + urlapple;

            const urlVisitee =
                "https://perso-etudiant.u-pem.fr/~gambette/portrait/api.php?format=json&login=" +
                login +
                "&courriel=" +
                encodeURIComponent(email) +
                "&message=" +
                encodeURIComponent(message);

            console.log("URL de l'API :", urlVisitee);

            fetch(urlVisitee).then(function (response) {
                response.json().then(function (data) {
                    console.log("Réponse reçue :", data);
                });
            });

            const nouvelleMusique = {
                nom: nom,
                img: img,
                description: description,
                audio: audioURL,
                urlytb: urlytb,
                urlspotify: urlspoti,
                urlapplemusic: urlapple,
                categorie: categori,
                credit: credits
            };

            ajouterMusique(nouvelleMusique);
            alert("L'envoi du formulaire a fonctionné !");

            selecteurMail.value = "";
            selecteurNom.value = "";
            selecteurDescription.value = "";
            selecteurImage.value = "";
            selecteurAudio.value = "";
            selecteurSpotify.value = "";
            selecteurYTB.value = "";
            selecteurCredits.value = "";
            selecteurApple.value = "";
            selecteurCategorie.value = "";

            document.getElementById("nominput").innerHTML = "<h2><em>Nom de la musique</em></h2>";
            document.getElementById("imageinput").innerHTML = '<div class="cover-placeholder">Pochette</div>';
        };
    });
});
