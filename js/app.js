
const formulario = document.getElementById("formulario-validacion");
const resultado = document.getElementById("resultado");

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const codigo = document.getElementById("codigo").value.trim();
    const ci = document.getElementById("ci").value.trim();

    if (!codigo || !ci) {
        resultado.textContent = "Completa los dos campos.";
        return;
    }

    resultado.textContent =
        "La conexión con el servicio seguro de validación todavía está pendiente.";
});
