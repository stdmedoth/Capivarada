// Um exemplo resolvido, com outros números, para cada tipo de conta que a lição cobra. Entra no fim da aula.
export const PASSO = String.raw`
## finais:0:0
# Quando a regra do quadrado falha
A regra supõe que o rei corre **livre pela diagonal**. Se há um peão no caminho, seu ou dele, o rei precisa **desviar**. Cada desvio custa um tempo, e um tempo basta para não alcançar. Com obstáculo na diagonal, conte lance por lance.
## tat:0:2
# O que cada torre faz na escada
As duas têm trabalhos diferentes. A que dá **xeque** empurra o rei para a fila seguinte. A outra fica parada, **controlando a fila de onde ele saiu**: é ela que o impede de **voltar uma fila**. No lance seguinte, trocam de papel.
# Atualizar a imagem
Depois de **cada** lance que você calcula, **atualize a posição na cabeça** antes do próximo: qual peça saiu? Que casa ficou vazia? A maioria dos erros vem de contar com uma peça que já não está mais lá.
## tat:1:0
# Exemplo resolvido: o saldo da troca
Some o que você **ganha** e subtraia o que **entrega**, pelos valores: peão 1, cavalo e bispo 3, torre 5, dama 9.

- Entrega um bispo e recebe uma dama: $9-3=6$ a favor.
- Entrega uma torre e recebe um cavalo e um peão: $3+1-5=-1$, contra você.
`
