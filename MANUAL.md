# qbx_idcard: Manual

Documentos físicos: a carteira aparece na mão do personagem, com foto, nome, nascimento e número, e quem está por perto a vê no mundo. Nada abre na tela dos outros.

## Uso

Use o item (`id_card`, `driver_license`, `weaponlicense` ou `lawyerpass`) para segurar o documento.

| Tecla | O que faz |
|---|---|
| `E` | Mostra o documento; quem está à sua frente vê de perto |
| `J` | Entrega para a outra pessoa olhar (ela precisa aceitar). Volta sozinho se ela se afastar ou sair |
| `F` | Olha de perto. O mouse inclina, o espaço vira o verso |

A foto é tirada na emissão do primeiro documento e reaproveitada nos próximos. Documentos emitidos na versão antiga continuam valendo.

## Dependências

`qbx_core`, `ox_lib` (3.27.0 ou mais novo), `oxmysql` e `ox_inventory`. As tabelas são criadas sozinhas na primeira vez que o recurso sobe. O `MugShotBase64` não é mais usado aqui.

## Configuração

Tudo fica em `configs/server.lua`:

| Campo | Descrição |
|---|---|
| `photos` | Refazer a foto a cada emissão e limpeza das fotos sem uso |
| `issuer` | Estado, país e emblema impressos no documento |
| `cards.<item>` | Título, órgão, validade em anos, categoria e texto do verso de cada documento |

## Comandos de administração

| Comando | O que faz |
|---|---|
| `/issueid` | Emite um documento para um jogador |
| `/idcardphoto [id]` | Tira a foto de novo |
| `/idcardcleanup` | Remove fotos sem uso |

## Exports do servidor

```lua
exports.qbx_idcard:CreateMetaLicense(source, { 'id_card', 'driver_license' }) -- entrega os itens
exports.qbx_idcard:GetMetaLicense(source, 'id_card')                          -- só os dados, sem entregar
exports.qbx_idcard:issueCard(source, 'id_card')
exports.qbx_idcard:updatePhoto(source)
```
