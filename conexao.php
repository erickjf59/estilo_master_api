<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

$host = "127.0.0.1";
$user = "root";
$pass = "";
$db   = "estilo_master";
$porta = 3306; // se sua porta for 3306, troque aqui

$con = new mysqli($host, $user, $pass, $db, $porta);

if ($con->connect_error) {
    die("Erro de conexão: " . $con->connect_error);
}
?>
