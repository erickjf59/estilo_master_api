<?php
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");

require "conexao.php";

$dados = json_decode(file_get_contents("php://input"), true);

if (!$dados || !isset($dados["id"])) {
    echo json_encode(["erro" => "ID não informado"]);
    exit;
}

$sql = $con->prepare("
    UPDATE produtos SET
        nome = ?, 
        descricao = ?, 
        preco = ?, 
        avaliacao = ?, 
        reviews = ?, 
        vendidos = ?, 
        promocao = ?, 
        estoque = ?, 
        novo = ?, 
        img = ?
    WHERE id = ?
");

$sql->bind_param(
    "ssdiisiissi",
    $dados["nome"],
    $dados["descricao"],
    $dados["preco"],
    $dados["avaliacao"],
    $dados["reviews"],
    $dados["vendidos"],
    $dados["promocao"],
    $dados["estoque"],
    $dados["novo"],
    $dados["img"],
    $dados["id"]
);

if ($sql->execute()) {
    echo json_encode(["sucesso" => true]);
} else {
    echo json_encode(["erro" => "Falha ao atualizar produto"]);
}
