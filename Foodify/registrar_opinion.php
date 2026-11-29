<?php
 
require "Conexion.php";
 
header("Content-Type: application/json; charset=utf-8");
 
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "Método no permitido"
    ]);
    exit;
}
 
$id_usuario = $_POST["id_usuario"] ?? "";
$nombre = trim($_POST["nombre"] ?? "");
$correo = trim($_POST["correo"] ?? "");
$mensaje = trim($_POST["mensaje"] ?? "");
 
if ($nombre === "" || $correo === "" || $mensaje === "") {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "Todos los campos son obligatorios"
    ]);
    exit;
}
 
if (!is_numeric($id_usuario) || (int)$id_usuario <= 0) {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "Debes iniciar sesión para enviar una opinión"
    ]);
    exit;
}
 
$id_usuario = (int)$id_usuario;
 
$sql = "INSERT INTO opinion
        (id_usuario, nombre, correo, mensaje)
        VALUES (?, ?, ?, ?)";
 
$stmt = mysqli_prepare($miconexion, $sql);
 
if (!$stmt) {
    echo json_encode([
        "estado" => "error",
        "mensaje" => mysqli_error($miconexion)
    ]);
    exit;
}
 
mysqli_stmt_bind_param(
    $stmt,
    "isss",
    $id_usuario,
    $nombre,
    $correo,
    $mensaje
);
 
if (mysqli_stmt_execute($stmt)) {
 
    echo json_encode([
        "estado" => "ok",
        "mensaje" => "Opinión registrada correctamente",
        "id_opinion" => mysqli_insert_id($miconexion)
    ]);
 
} else {
 
    echo json_encode([
        "estado" => "error",
        "mensaje" => mysqli_error($miconexion)
    ]);
}
 
mysqli_stmt_close($stmt);
mysqli_close($miconexion);
 
?>