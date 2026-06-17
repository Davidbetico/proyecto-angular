<?php

declare(strict_types=1);

require_once __DIR__ . '/db.php';

$allowedOrigins = [
    'http://localhost:4200&#39;,
    'http://127.0.0.1:4200&#39;,
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: {$origin}");
}

header('Vary: Origin');
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

function respond(array $payload, int $statusCode = 200): never
{
    http_response_code($statusCode);
    echo json_encode($payload);
    exit;
}

function textLength(string $value): int
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($value, 'UTF-8');
    }

    return strlen($value);
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond([
        'ok' => false,
        'error' => 'Metodo no permitido',
    ], 405);
}

$payload = json_decode((string) file_get_contents('php://input'), true);

if (!is_array($payload)) {
    respond([
        'ok' => false,
        'error' => 'Datos invalidos',
    ], 400);
}

$nombre = trim((string) ($payload['nombre'] ?? ''));
$email = trim((string) ($payload['email'] ?? ''));
$password = (string) ($payload['password'] ?? '');

if ($nombre === '' || textLength($nombre) > 50) {
    respond([
        'ok' => false,
        'error' => 'El nombre es obligatorio y debe tener maximo 50 caracteres',
    ], 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || textLength($email) > 50) {
    respond([
        'ok' => false,
        'error' => 'Ingresa un email valido de maximo 50 caracteres',
    ], 422);
}

if (strlen($password) < 8) {
    respond([
        'ok' => false,
        'error' => 'La contrasena debe tener al menos 8 caracteres',
    ], 422);
}

try {
    $pdo = getDatabaseConnection();

    $existingUser = $pdo->prepare('SELECT id FROM usuarios WHERE email = :email LIMIT 1');
    $existingUser->execute(['email' => $email]);

    if ($existingUser->fetch()) {
        respond([
            'ok' => false,
            'error' => 'Ya existe un usuario con ese email',
        ], 409);
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    if ($passwordHash === false) {
        throw new RuntimeException('No se pudo generar el hash de la contrasena');
    }

    $insertUser = $pdo->prepare(
        'INSERT INTO usuarios (nombre, email, password) VALUES (:nombre, :email, :password)'
    );
    $insertUser->execute([
        'nombre' => $nombre,
        'email' => $email,
        'password' => $passwordHash,
    ]);

    respond([
        'ok' => true,
        'userId' => (int) $pdo->lastInsertId(),
        'message' => 'Usuario registrado correctamente',
    ], 201);
} catch (Throwable $exception) {
    error_log($exception->getMessage());

    respond([
        'ok' => false,
        'error' => 'No se pudo registrar el usuario',
    ], 500);
}