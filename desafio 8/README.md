# Portal Acadêmico — protótipo TypeScript

Protótipo didático que consolida pilha, fila, repositório, cache, árvore binária de busca e grafo em um portal acadêmico com regras verificáveis, erros de domínio e uma interface web simples.

> **Dados fictícios.** Todos os estudantes e conexões são didáticos. O grafo **não** representa o mapa real do campus.

## Comandos

Requisitos: Node.js 20 ou superior (testado com Node 22).

| Comando | O que faz |
|---|---|
| `npm install` | Instala as dependências (TypeScript, Vitest, Vite) |
| `npm run typecheck` | Verifica `src/` e `tests/` com `strict: true` sem gerar arquivos |
| `npm test` | Executa todos os testes uma vez (Vitest) |
| `npm run test:watch` | Testes em modo observação |
| `npm run check` | `typecheck` seguido de `test` |
| `npm run build` | Compila `src/` para `public/js/` (o `index.html` carrega `./js/ui/portal.js`) |
| `npm start` | `build` seguido de um servidor estático em <http://localhost:5173> |

Durante o desenvolvimento da interface, use `npm run build:watch` em um terminal e `npm run serve` em outro.

Não há bundler: `tsc` gera módulos ES que o navegador carrega diretamente. O Vite serve apenas os arquivos estáticos e o Vitest executa os testes.

## Organização

```
src/
├── collections/        Stack<T> (array) e Queue<T> (Map + índices, sem shift)
├── repositories/       StudentRepository (contrato) e InMemoryStudentRepository (Map)
├── cache/              QueryCache<K, V>
├── trees/              BSTNode e NumericBST (não balanceada, percursos iterativos)
├── graphs/             UndirectedGraph (Map<string, Set<string>>, BFS) e campusGraph
├── domain/
│   ├── errors/         DomainError e subclasses
│   ├── models/         Student, StudentInput, Ticket
│   └── validators/     matrícula, texto/curso, setor
├── services/           StudentService, NameHistoryService, TicketService,
│                       RouteService e createPortal (raiz de composição)
└── ui/                 presenters.ts (mensagens puras, sem DOM) e portal.ts (DOM)
public/
├── index.html          HTML sugerido pelo professor (sem alterações)
├── styles.css          CSS sugerido, com duas regras extras para .result[data-kind]
└── js/                 gerado por `npm run build` (ignorado no git)
tests/
├── unit/               um arquivo por componente
└── integration/        acceptance.test.ts: etapas 1 a 15 do enunciado
```

Camadas: a **UI** lê campos e apresenta mensagens. Os **serviços** aplicam as regras acadêmicas e coordenam os efeitos. As **estruturas** (pilha, fila, cache, BST, grafo, repositório) não conhecem as regras. Os serviços não dependem de DOM, por isso são testados em Node.

## Contratos principais

| Componente | Contrato |
|---|---|
| `normalizeEnrollment` | `trim()` e exatamente 7 dígitos `[0-9]`; caso contrário lança `InvalidEnrollmentError` |
| `requireText` / `normalizeCourse` | Texto vazio após `trim()` lança `InvalidFieldError`. A chave de curso é `trim().toUpperCase()` |
| `normalizeSector` | `trim().toUpperCase()` **sem remover acentos** (`PÁTIO` ≠ `PATIO`). Código vazio lança `InvalidFieldError` |
| `Stack.pop/peek` | `undefined` quando vazia |
| `Queue.dequeue/front` | `undefined` quando vazia. Todas as operações são O(1), sem `shift()`. Os índices são reiniciados ao esvaziar |
| `StudentRepository.save` | **Upsert**: insere ou atualiza a chave existente sem aumentar o tamanho |
| `StudentService.register` | **Rejeita** duplicidade com `DuplicateEnrollmentError` (a matrícula vem normalizada) |
| `StudentService.findByEnrollment` | Ausência devolve `undefined`. Formato inválido lança erro |
| `StudentService.countByCourse` | Usa o cache e testa a presença com `has`, não com a veracidade de `get`. Zero é armazenado |
| `NameHistoryService.undo` | Restaura o nome direto no repositório (não passa por `rename`), portanto não empilha. Sem histórico, devolve `undefined` |
| `NumericBST.insert` | Duplicata devolve `false`. `inOrder()` devolve os valores em ordem. Altura em arestas: vazia `-1`, folha `0` |
| `UndirectedGraph.shortestUnweightedPath` | BFS com `Queue` e `Set` de visitados. Devolve `null` se não há rota **ou** se um vértice não existe, e `[origem]` se origem = destino |
| `RouteService.findRoute` | Verifica a existência antes da busca e lança `SectorNotFoundError`. Aqui, `null` significa apenas "existem, mas estão desconectados" |

Nenhum desempate é imposto entre caminhos mínimos alternativos. O teste de PORTARIA → LABORATÓRIOS aceita a rota via DIATINF ou via BIBLIOTECA e verifica o comprimento, as extremidades e a continuidade do caminho.

## Erros

```
Error
└── DomainError
    ├── InvalidEnrollmentError   (receivedValue)
    ├── DuplicateEnrollmentError (enrollment — normalizada)
    ├── SectorNotFoundError      (sector — normalizado)
    ├── StudentNotFoundError     (enrollment)   ← extra: renomear inexistente
    └── InvalidFieldError        (field)        ← extra: nome/curso/setor/chamado vazio ou inválido
```

**Política de registro e propagação:**

1. **O domínio valida e lança.** Os serviços nunca devolvem um código de erro no lugar do resultado.
2. **Erros esperados** (`instanceof DomainError`) são capturados pelo controlador (`ui/portal.ts`, função `run`). Ele exibe uma mensagem com `data-kind="error"` e **não** executa o bloco de sucesso: não limpa o formulário nem re-renderiza tabelas.
3. **Erros inesperados** (qualquer outro) recebem um aviso genérico de falha na tela, são registrados com `console.error` e **relançados**, para chegar ao tratador global do navegador. Eles nunca são convertidos em resultado válido.
4. Erros de programação nas estruturas usam `RangeError` (por exemplo, `NaN` na BST ou laço no grafo), pois não são regras acadêmicas.
5. A cada ação, o aviso global `#status-portal` é limpo, para que um sucesso anterior não pareça resultado da ação atual.

## Coordenação de efeitos e limitações

- **Validar antes de alterar.** `register` valida matrícula, nome e curso e checa a duplicidade **antes** de qualquer gravação. Depois executa, nesta ordem: `repository.save`, `index.insert` e `cache.invalidate(curso)`. Uma tentativa rejeitada não cria estudante, entrada no índice nem histórico, e não invalida o cache. Os testes comprovam isso com espiões em `save` e `insert`.
- **Sem transações.** Se uma etapa posterior à gravação falhasse de forma inesperada, as anteriores não seriam desfeitas. Neste protótipo isso não ocorre com entradas validadas, mas um sistema real precisaria de transação ou compensação.
- **Índice numérico experimental.** A matrícula em **string** é a identidade oficial. A BST guarda `Number(matrícula)`, que **perde zeros à esquerda** (`"0012345"` vira `12345`). Como toda matrícula válida tem exatamente 7 dígitos, matrículas distintas não colidem, mas o número não deve ser exibido nem usado como chave do repositório.
- **BST não balanceada.** Matrículas sequenciais degeneram a árvore em uma lista (altura n − 1, busca O(n)). Por isso os percursos são iterativos: o teste insere 20 000 valores sem estourar a pilha de chamadas.
- **Persistência em memória.** Os dados se perdem ao recarregar a página.
- O cache de contagem só é invalidado pelo cadastro. Renomear não altera o curso, então não precisa invalidar. Não há exclusão de estudante pelo serviço.

## Testes

Resultado atual: **14 arquivos, 90 casos, todos passando**.

**Como os casos foram contados:** cada `it(...)` conta como 1 caso, e cada linha de uma tabela `it.each([...])` conta como 1 caso independente, com sua própria expectativa explícita. É a mesma contagem que o Vitest exibe em `Tests N passed`.

| Arquivo | Casos | Observação |
|---|---:|---|
| `unit/collections/Stack.test.ts` | 4 | nova vazia; LIFO; peek sem remover; pop vazio |
| `unit/collections/Queue.test.ts` | 6 | nova vazia; FIFO; front sem remover; dequeue vazio; intercaladas + reutilização; não usa `shift` |
| `unit/repositories/InMemoryStudentRepository.test.ts` | 4 | salvar/consultar; atualizar sem aumentar; chave ausente; excluir presente e depois ausente |
| `unit/cache/QueryCache.test.ts` | 3 | armazenar/recuperar; invalidar; zero com chave presente |
| `unit/trees/NumericBST.test.ts` | 7 | altura −1 e 0; inOrder; duplicata; degeneração; contains; NaN |
| `unit/graphs/UndirectedGraph.test.ts` | 7 | aresta duplicada; grafo inicial 7/7; rota mínima; [origem]; desconectado; inexistente; laço |
| `unit/domain/validators.test.ts` | 15 | **9 parametrizados** (3 matrículas aceitas + 6 rejeitadas) + 6 simples |
| `unit/domain/errors.test.ts` | 4 | **3 parametrizados** (um por erro específico) + 1 |
| `unit/services/StudentService.test.ts` | 8 | **3 parametrizados** (entradas inválidas sem efeitos) + 5: cadastro normalizado; duplicidade com espaços e preservação; invalidação; cache com zero; consulta ausente |
| `unit/services/NameHistoryService.test.ts` | 4 | desfazer; undo vazio; renomear inexistente; cadastro não cria histórico |
| `unit/services/TicketService.test.ts` | 2 | FIFO + quarta tentativa `undefined`; id inválido |
| `unit/services/RouteService.test.ts` | 6 | destino/origem inexistente; desconectado → null; acentos; [origem]; código vazio |
| `unit/ui/presenters.test.ts` | 5 | as mensagens distinguem ausência, sem rota, setor não cadastrado e duplicidade |
| `integration/acceptance.test.ts` | 15 | uma etapa do enunciado por caso |
| **Total** | **90** | 15 deles vêm de linhas parametrizadas |

**Independência:** cada caso cria suas próprias instâncias (`createPortal()` ou `new ...`). Não há estado compartilhado entre casos nem `beforeAll`. Na sequência de aceitação, cada etapa cria um portal novo e **reexecuta as ações das etapas anteriores** (`replayUntil(n)`). Assim, qualquer etapa roda isolada, por exemplo:

```bash
npx vitest run -t "Etapa 6"
```

**Reaproveitamento do cache** (etapas 3 e 7) é comprovado com uma dependência controlada: `vi.spyOn(repository, "findAll")`. No acerto de cache, o repositório não é consultado. Nenhum teste acessa atributos privados: os campos internos usam `#privado`, e as verificações usam apenas a API pública.

### Mapeamento das etapas obrigatórias

| Etapa | Verificação |
|---|---|
| 1 | Cadastro aceito, `repository.size === 1`, `isIndexed("2026001")` |
| 2 | `countByCourse("tads") === 1`, `cache.has("TADS")` |
| 3 | Retorna 1 e `findAll` não é chamado |
| 4 | `DuplicateEnrollmentError`, `.enrollment === "2026001"`, Ana inalterada, tamanho 1 |
| 5 | Cadastro aceito e `cache.has("TADS") === false` |
| 6 | Retorna 2 com uma chamada a `findAll` (recomputação) |
| 7 | Retorna e armazena 0; a segunda consulta não chama `findAll` |
| 8 | `InvalidEnrollmentError`; `save` e `insert` não são chamados |
| 9 | `undefined`; a mensagem da UI informa ausência e não é de sucesso |
| 10 | O nome volta a "Ana Souza"; o histórico diminui em 1 |
| 11 | Atendidos 101, 102, 103; a quarta tentativa devolve `undefined` |
| 12 | Rota de 4 vértices via DIATINF ou via BIBLIOTECA |
| 13 | `null`; a mensagem da UI diz "não há rota" |
| 14 | `SectorNotFoundError`; a mensagem da UI diz "Setor não cadastrado: INEXISTENTE" |
| 15 | `indexedEnrollments()` devolve `[2026001, 2026002]` |

![Interface após a sequência](docs/screenshot.png)
