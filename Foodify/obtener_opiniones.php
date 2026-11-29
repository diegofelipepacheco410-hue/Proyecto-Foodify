<?php
 
require "Conexion.php";
 
header("Content-Type: application/json; charset=utf-8");
 
$sql = "SELECT
            id_opinion,
            nombre,
            correo,
            mensaje,
            fecha
        FROM opinion
        ORDER BY id_opinion DESC";
 
$resultado = mysqli_query($miconexion, $sql);
 
if (!$resultado) {
    echo json_encode([
        "estado" => "error",
        "mensaje" => mysqli_error($miconexion)
    ]);
    exit;
}
 
$opiniones = [];
 
while ($op = mysqli_fetch_assoc($resultado)) {
    $opiniones[] = $op;
}
 
echo json_encode($opiniones, JSON_UNESCAPED_UNICODE);
 
mysqli_close($miconexion);
 
?>