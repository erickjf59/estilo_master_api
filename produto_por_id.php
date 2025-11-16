<?php
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");

require "conexao.php";

if (!isset($_GET["id"])) {
    echo json_encode(["erro" => "ID não informado"]);
    exit;
}

$id = intval($_GET["id"]);

$sql = $con->prepare("SELECT * FROM produtos WHERE id = ?");
$sql->bind_param("i", $id);
$sql->execute();

$result = $sql->get_result();
$produto = $result->fetch_assoc();

if ($produto) {
    $produto["preco"] = floatval($produto["preco"]);
    $produto["avaliacao"] = floatval($produto["avaliacao"]);
    $produto["reviews"] = intval($produto["reviews"]);
    $produto["vendidos"] = intval($produto["vendidos"]);
    $produto["promocao"] = intval($produto["promocao"]);
    $produto["estoque"] = intval($produto["estoque"]);
    $produto["novo"] = intval($produto["novo"]);

    echo json_encode($produto, JSON_PRETTY_PRINT);
} else {
    echo json_encode(["erro" => "Produto não encontrado"]);
}
