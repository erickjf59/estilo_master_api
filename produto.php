<?php
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");

require "conexao.php";

$sql = "SELECT * FROM produtos";
$result = $con->query($sql);

$produtos = [];

while ($row = $result->fetch_assoc()) {

    // Converte valores para os tipos esperados no JS
    $row["preco"]     = floatval($row["preco"]);
    $row["avaliacao"] = floatval($row["avaliacao"]);
    $row["reviews"]   = intval($row["reviews"]);
    $row["vendidos"]  = intval($row["vendidos"]);
    $row["promocao"]  = intval($row["promocao"]);
    $row["estoque"]   = intval($row["estoque"]);
    $row["novo"]      = intval($row["novo"]);

    // O JS usa isto ↓
    // produto.img
    $row["img"]       = $row["img"];

    // Em caso de avaliações futuras
    $row["avaliacoes"] = [];

    $produtos[] = $row;
}

echo json_encode($produtos, JSON_PRETTY_PRINT);
