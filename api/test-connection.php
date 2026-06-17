<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://localhost:4200');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {
    require __DIR__ . '/database.php';

    $connection = getDatabaseConnection();
    $database = $connection->query('SELECT DATABASE()')->fetchColumn();
    $server = $connection->query('SELECT VERSION()')->fetchColumn();

    echo json_encode([
        'ok' => true,
        'message' => 'Conexion correcta con MySQL.',
        'database' => $database,
        'server' => $server,
    ]);
} catch (Throwable $error) {
    http_response_code(500);

    echo json_encode([
        'ok' => false,
        'message' => 'Error conectando con MySQL: ' . $error->getMessage(),
    ]);
}
