document.addEventListener("DOMContentLoaded", () => {
    // 👁️ Mostrar / ocultar contraseña
    document.querySelectorAll(".toggle-password").forEach(icon => {
        icon.addEventListener("click", () => {
            const targetId = icon.getAttribute("data-target");
            const input = document.getElementById(targetId);

            if (input.type === "password") {
                input.type = "text";
                icon.textContent = "visibility_off";
            } else {
                input.type = "password";
                icon.textContent = "visibility";
            }
        });
    });

  // 👇 AQUÍ VA el código del drag & drop + click del section
    const dropArea = document.getElementById("dropArea");
    const pdfInput = document.getElementById("pdfInput");
    const fileName = document.getElementById("fileName");

    const passwordInput = document.getElementById("password");
    const confirmInput = document.getElementById("confirmar-password");
    const encryptBtn = document.getElementById("encryptBtn");
    const passwordMessage = document.getElementById("passwordMessage");

    function validarPasswords() {
        const pass = passwordInput.value;
        const confirmPass = confirmInput.value;

        if (pass === "" || confirmPass === "") {
            passwordMessage.textContent = "";
            encryptBtn.disabled = true;
            return;
        }

        if (pass === confirmPass) {
            passwordMessage.textContent = "✅ Contraseña confirmada";
            passwordMessage.style.color = "lime";
            encryptBtn.disabled = false;
        } else {
            passwordMessage.textContent = "❌ Las contraseñas no coinciden";
            passwordMessage.style.color = "red";
            encryptBtn.disabled = true;
        }
    }

    passwordInput.addEventListener("input", validarPasswords);
    confirmInput.addEventListener("input", validarPasswords);

    dropArea.addEventListener("click", () => {
        pdfInput.click();
    });

    document.querySelector(".btn-upload").addEventListener("click", (e) => {
        e.stopPropagation();
    });

    pdfInput.addEventListener("change", () => {
        if (pdfInput.files.length === 0) {
            fileName.textContent = "Ningún archivo seleccionado";
        } else if (pdfInput.files.length === 1) {
            fileName.textContent = pdfInput.files[0].name;
        } else {
            fileName.textContent = `${pdfInput.files.length} archivos seleccionados`;
        }
    });

    dropArea.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropArea.classList.add("drag-active");
    });

    dropArea.addEventListener("dragleave", () => {
        dropArea.classList.remove("drag-active");
    });

    dropArea.addEventListener("drop", (e) => {
        e.preventDefault();
        dropArea.classList.remove("drag-active");

        pdfInput.files = e.dataTransfer.files;

        if (pdfInput.files.length === 1) {
            fileName.textContent = pdfInput.files[0].name;
        } else {
            fileName.textContent = `${pdfInput.files.length} archivos seleccionados`;
        }
    });

    document.getElementById("encryptBtn").addEventListener("click", async () => {

        const files = document.getElementById("pdfInput").files;
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmar-password").value;

        if (!files.length) {
        alert("Selecciona al menos un PDF.");
        return;
        }

        if (!password || !confirmPassword) {
        alert("Debes ingresar y confirmar la contraseña.");
        return;
        }

        if (password !== confirmPassword) {
        alert("Las contraseñas no coinciden.");
        return;
        }

        const loader = document.getElementById("loader");
        const btnText = document.getElementById("btnText");
        const encryptBtn = document.getElementById("encryptBtn");

        // Mostrar loader
        btnText.style.display = "none";
        loader.style.display = "flex";
        encryptBtn.disabled = true;

        // Forzar render
        await new Promise(resolve => setTimeout(resolve, 50));

        const downloadArea = document.getElementById("downloadArea");
        downloadArea.innerHTML = "";

        for (let file of files) {

        const formData = new FormData();
        formData.append("file", file);
        formData.append("password", password);

        const response = await fetch("https://pdfvault-vkug.onrender.com/encrypt", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            alert("Error al encriptar el PDF.");
            return;
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "encrypted_" + file.name;
        link.innerHTML = `
            <span class="material-symbols-outlined">download</span>
            <span>${file.name}</span>
            `;

            link.style.display = "flex";
            link.style.alignItems = "center";
            link.style.justifyContent = "center";
            link.style.gap = "5px";
            link.style.marginTop = "10px";
            link.style.color = "white";
            link.style.fontWeight = "bold";
            link.style.textDecoration = "none";

        downloadArea.appendChild(link);
        }

        // 🔽 RESTAURAR BOTÓN
        loader.style.display = "none";
        btnText.style.display = "inline";
        encryptBtn.disabled = false;

    });

});
