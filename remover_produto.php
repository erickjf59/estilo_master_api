<?php
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, DELETE");

require "conexao.php";

$dados = json_decode(file_get_contents("php://input"), true);

if (!$dados || !isset($dados["id"])) {
    echo json_encode(["erro" => "ID não informado"]);
    exit;
}

$sql = $con->prepare("DELETE FROM produtos WHERE id = ?");
$sql->bind_param("i", $dados["id"]);

if ($sql->execute()) {
    echo json_encode(["sucesso" => true]);
} else {
    echo json_encode(["erro" => "Erro ao excluir produto"]);
}
