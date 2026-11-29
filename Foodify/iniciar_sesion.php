
<?php
// Permitir conexiones desde React
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Responder solicitudes previas del navegador
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require "Conexion.php";

// Función para devolver respuestas JSON
function responder($estado, $mensaje, $codigo = 200, $usuario = null) {
    http_response_code($codigo);

    $respuesta = [
        "estado" => $estado,
        "mensaje" => $mensaje
    ];

    if ($usuario !== null) {
        $respuesta["usuario"] = $usuario;
    }

    echo json_encode($respuesta);
    exit();
}

// Verificar método
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    responder("error", "Método no permitido", 405);
}

// Recibir datos
$correo = trim($_POST["correo"] ?? "");
$contrasena = $_POST["contrasena"] ?? "";

if ($correo === "" || $contrasena === "") {
    responder("error", "Todos los campos son obligatorios", 400);
}

// Buscar usuario
$sql = "SELECT id_usuario, nombre, correo, contrasena, rol
        FROM usuario
        WHERE correo = ?";

$stmt = mysqli_prepare($miconexion, $sql);

if (!$stmt) {
    responder("error", "Error al preparar la consulta", 500);
}

mysqli_stmt_bind_param($stmt, "s", $correo);
mysqli_stmt_execute($stmt);

$resultado = mysqli_stmt_get_result($stmt);

if (!$resultado) {
    mysqli_stmt_close($stmt);
    responder("error", "Error al consultar el usuario", 500);
}

if (mysqli_num_rows($resultado) === 0) {
    mysqli_stmt_close($stmt);
    responder("error", "El correo no está registrado", 404);
}

$usuario = mysqli_fetch_assoc($resultado);

// Verificar contraseña
if (!password_verify($contrasena, $usuario["contrasena"])) {
    mysqli_stmt_close($stmt);
    responder("error", "Contraseña incorrecta", 401);
}

// Preparar datos del usuario
$datosUsuario = [
    "id_usuario" => $usuario["id_usuario"],
    "nombre" => $usuario["nombre"],
    "correo" => $usuario["correo"],
    "rol" => $usuario["rol"]
];

mysqli_stmt_close($stmt);
mysqli_close($miconexion);

// Login correcto
responder("ok", "Inicio de sesión exitoso", 200, $datosUsuario);
?>
