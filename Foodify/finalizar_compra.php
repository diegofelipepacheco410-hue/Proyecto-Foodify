
<?php
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require_once "Conexion.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "Datos inválidos"
    ]);
    exit;
}

$id_usuario = intval($data["id_usuario"] ?? 0);
$direccion = trim($data["direccion"] ?? "");
$metodo_pago = $data["metodo_pago"] ?? "";
$productos = $data["productos"] ?? [];

if (
    $id_usuario <= 0 ||
    $direccion === "" ||
    !in_array($metodo_pago, ["efectivo", "transferencia"]) ||
    empty($productos)
) {
    echo json_encode([
        "estado" => "error",
        "mensaje" => "Completa todos los datos del pedido."
    ]);
    exit;
}

try {
    $miconexion->begin_transaction();

    $total = 0;
    $productosValidados = [];

    // Validar productos y calcular total desde MySQL
    foreach ($productos as $item) {
        $id_producto = intval($item["id_producto"] ?? 0);
        $cantidad = intval($item["cantidad"] ?? 0);

        if ($id_producto <= 0 || $cantidad <= 0) {
            throw new Exception("Producto o cantidad inválida.");
        }

        $consulta = $miconexion->prepare(
            "SELECT precio, stock, nombre
             FROM producto
             WHERE id_producto = ? AND visible = 1
             FOR UPDATE"
        );

        $consulta->bind_param("i", $id_producto);
        $consulta->execute();

        $resultado = $consulta->get_result();
        $producto = $resultado->fetch_assoc();

        if (!$producto) {
            throw new Exception("Uno de los productos no está disponible.");
        }

        if ($cantidad > intval($producto["stock"])) {
            throw new Exception(
                "Stock insuficiente para " . $producto["nombre"]
            );
        }

        $precio = floatval($producto["precio"]);
        $subtotal = $precio * $cantidad;

        $total += $subtotal;

        $productosValidados[] = [
            "id_producto" => $id_producto,
            "cantidad" => $cantidad,
            "precio" => $precio,
            "subtotal" => $subtotal
        ];
    }

    // Crear pedido
    $tipo_servicio = "domicilio";
    $estado_pedido = "pendiente";

    $consultaPedido = $miconexion->prepare(
        "INSERT INTO pedidos
         (id_usuario, total, tipo_servicio, direccion, estado_pedido)
         VALUES (?, ?, ?, ?, ?)"
    );

    $consultaPedido->bind_param(
        "idsss",
        $id_usuario,
        $total,
        $tipo_servicio,
        $direccion,
        $estado_pedido
    );

    $consultaPedido->execute();

    $id_pedido = $miconexion->insert_id;

    // Registrar detalles y descontar inventario
    foreach ($productosValidados as $item) {
        $consultaDetalle = $miconexion->prepare(
            "INSERT INTO detalle_pedido
             (id_pedido, id_producto, cantidad, precio_unitario, subtotal)
             VALUES (?, ?, ?, ?, ?)"
        );

        $consultaDetalle->bind_param(
            "iiidd",
            $id_pedido,
            $item["id_producto"],
            $item["cantidad"],
            $item["precio"],
            $item["subtotal"]
        );

        $consultaDetalle->execute();

        $consultaStock = $miconexion->prepare(
            "UPDATE producto
             SET stock = stock - ?
             WHERE id_producto = ?"
        );

        $consultaStock->bind_param(
            "ii",
            $item["cantidad"],
            $item["id_producto"]
        );

        $consultaStock->execute();
    }

    // Registrar envío
    $estado_envio = "pendiente";

    $consultaEnvio = $miconexion->prepare(
        "INSERT INTO envio
        (id_pedido, direccion, estado_envio)
        VALUES (?, ?, ?)"
    );

    $consultaEnvio->bind_param(
        "iss",
        $id_pedido,
        $direccion,
        $estado_envio
    );

    $consultaEnvio->execute();

    // Registrar pago
    $estado_pago = "pendiente";

    $consultaPago = $miconexion->prepare(
        "INSERT INTO pago
        (id_pedido, metodo_pago, estado_pago)
        VALUES (?, ?, ?)"
    );

    $consultaPago->bind_param(
        "iss",
        $id_pedido,
        $metodo_pago,
        $estado_pago
    );

    $consultaPago->execute();

    $miconexion->commit();

    echo json_encode([
        "estado" => "ok",
        "mensaje" => "Pedido registrado correctamente",
        "id_pedido" => $id_pedido,
        "total" => $total
    ]);

} catch (Exception $e) {
    $miconexion->rollback();

    echo json_encode([
        "estado" => "error",
        "mensaje" => $e->getMessage()
    ]);
}
?>
