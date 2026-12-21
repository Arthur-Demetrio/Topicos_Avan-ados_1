import { Queue } from "../collections/Queue.js";
import { Stack } from "../collections/Stack.js";
import { BSTNode } from "./BSTNode.js";

/**
 * Árvore binária de busca NÃO balanceada para números.
 *
 * Inserções em ordem crescente (comum em matrículas sequenciais) degeneram a
 * árvore em uma lista, com altura n - 1. Por isso os percursos são iterativos
 * (pilha/fila próprias), evitando estouro da pilha de chamadas.
 *
 * Altura medida em ARESTAS: árvore vazia = -1, folha = 0.
 */
export class NumericBST {
  #root: BSTNode | null = null;
  #size = 0;

  /**
   * Insere o valor. Devolve `false` se ele já existia (nada é alterado).
   * @throws RangeError para valores não finitos (NaN quebraria a ordenação).
   */
  insert(value: number): boolean {
    if (!Number.isFinite(value)) {
      throw new RangeError(`Valor não indexável na BST: ${value}`);
    }
    const node = new BSTNode(value);
    if (this.#root === null) {
      this.#root = node;
      this.#size = 1;
      return true;
    }
    let current = this.#root;
    for (;;) {
      if (value === current.value) {
        return false;
      }
      if (value < current.value) {
        if (current.left === null) {
          current.left = node;
          break;
        }
        current = current.left;
      } else {
        if (current.right === null) {
          current.right = node;
          break;
        }
        current = current.right;
      }
    }
    this.#size += 1;
    return true;
  }

  contains(value: number): boolean {
    let current = this.#root;
    while (current !== null) {
      if (value === current.value) {
        return true;
      }
      current = value < current.value ? current.left : current.right;
    }
    return false;
  }

  /** Percurso em ordem: valores em ordem crescente. */
  inOrder(): number[] {
    const result: number[] = [];
    const pending = new Stack<BSTNode>();
    let current = this.#root;
    while (current !== null || !pending.isEmpty()) {
      while (current !== null) {
        pending.push(current);
        current = current.left;
      }
      const node = pending.pop() as BSTNode;
      result.push(node.value);
      current = node.right;
    }
    return result;
  }

  /** Altura em arestas (vazia: -1; só a raiz: 0), calculada nível a nível. */
  height(): number {
    if (this.#root === null) {
      return -1;
    }
    let levels = 0;
    let level = new Queue<BSTNode>();
    level.enqueue(this.#root);
    while (!level.isEmpty()) {
      levels += 1;
      const next = new Queue<BSTNode>();
      for (let node = level.dequeue(); node !== undefined; node = level.dequeue()) {
        if (node.left !== null) next.enqueue(node.left);
        if (node.right !== null) next.enqueue(node.right);
      }
      level = next;
    }
    return levels - 1;
  }

  get size(): number {
    return this.#size;
  }

  isEmpty(): boolean {
    return this.#size === 0;
  }
}
