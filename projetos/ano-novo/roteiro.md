# Ano Novo: "Falta a foto"

Roteiro de teste (2026-12-23). Vertical, cerca de 26 s. Cada pessoa da família vem de um lugar e todos se
juntam para tirar a foto; o filme termina exatamente na foto enviada, com os votos da família.

Família de teste: inventada por IA só por texto, seis pessoas (avós, pais, menino e menina), em
`cenas/ano-novo/familia-ia-v1.png` (fora do Git). A foto real que inspirou a ideia não foi enviada a nenhum serviço.

Praia inventada, noite azulada, varal de luzes quentes, mesma luz do início ao fim. Todos de branco.

| Tempo | Cena | Câmera |
|---|---|---|
| 0–3 s | Praia vazia; máquina fotográfica antiga num tripé, com a lente virada para nós | avança devagar |
| 3–6 s | Avós de costas, de mãos dadas, na passarela de madeira | segue atrás |
| 6–9 s | Pés do menino em passinhos na beira da água; ouve-se o riso dele | segue rente ao chão |
| 9–12 s | Mãe de costas, cabelo ruivo ao vento; a espuma chega perto dos pés | segue atrás, mesma velocidade |
| 12–15 s | Pai e menina de costas, de mãos dadas, ela com a lanterninha | segue atrás, mesma velocidade |
| 15–18,75 s | Os seis abraçados, de costas, em silhueta; fogos dourados; contagem 3, 2, 1 | avança devagar |
| 18,75 s | A máquina dispara; o flash deixa a tela branca | parada |
| 18,75–26,25 s | A foto, inteira e sem alteração; faíscas douradas; "Feliz Ano Novo! Com carinho, família ___" | quase parada |

Som: mar e piano com cordas (música própria, feita no PC); cresce até o flash.

Montagem sem custo: `python scripts/recordacao.py projetos/ano-novo/receita.json tudo`.

## Regras

- A câmera só avança; sem giro. O flash esconde a passagem da praia para o estúdio.
- Pessoas nas cenas: de costas, em silhueta ou em detalhe. Os rostos aparecem só na foto, montada aqui no PC.
- Cabelo e roupa das cenas devem combinar com a foto: a diferença aparece mesmo de costas.
- As cenas ficam guardadas por tipo de pessoa, para outra família reaproveitar.
- Quadros vizinhos não repetem o mesmo fundo: recortar mais perto ou mudar o ponto da praia, senão parece truque.
- Os pés do menino vêm logo depois dos avós; ao lado da mãe parecem ser os dela.
- Contorno dourado forte numa pessoa não se conserta com retoque: gerar a imagem de novo, com luz suave.
- Imagem e texto ficam prontos antes da revisão; qualquer mudança depois obriga a revisar de novo.

## Filme completo (2026-12-23)

Montado em `cenas/ano-novo/ano-novo-v1.mp4` (fora do Git): 26,25 s, 1080x1920. Custo de todo o teste: US$ 4,35, com as
imagens descartadas. Os cinco clipes finais saíram de primeira. À espera da nota do dono.
