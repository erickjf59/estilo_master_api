<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
echo "Arquivo carregou!";
$body = json_decode(file_get_contents("php://input"), true);

if (!$body) {
    die("Nenhum JSON recebido");
}

echo "<pre>";
print_r($body);
echo "</pre>";
exit;
<?php
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");

require "conexao.php";

// Receber JSON enviado
$dados = json_decode(file_get_contents("php://input"), true);

if (!$dados) {
    echo json_encode(["erro" => "Nenhum dado recebido"]);
    exit;
}

$sql = $con->prepare("
    INSERT INTO produtos 
    (nome, descricao, preco, avaliacao, reviews, vendidos, promocao, estoque, novo, img)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
");

$sql->bind_param(
    "ssdiisiiss",
    $dados["nome"],
    $dados["descricao"],
    $dados["preco"],
    $dados["avaliacao"],
    $dados["reviews"],
    $dados["vendidos"],
    $dados["promocao"],
    $dados["estoque"],
    $dados["novo"],
    $dados["img"]
);

if ($sql->execute()) {
    echo json_encode(["sucesso" => true, "id" => $con->insert_id]);
} else {
    echo json_encode(["erro" => "Falha ao inserir produto"]);
}
