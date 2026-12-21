/** Nó da árvore binária de busca numérica. */
export class BSTNode {
  left: BSTNode | null = null;
  right: BSTNode | null = null;

  constructor(readonly value: number) {}
}
