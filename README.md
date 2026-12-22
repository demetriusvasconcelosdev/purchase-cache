# Purchase Cache

Offline purchase history with atomic file replacement, validated snapshots and a strict 72-hour freshness policy in TypeScript.

## Run locally

Requires Node.js 26 and npm.

```sh
npm ci
npm test
npm start
```

Run `npm start -- --offline` after the first run. Supply `HISTORY_URL` to replace the sample with an HTTP endpoint returning an array of `{id, cents}` objects. Use a separate path per customer.

## Design

The domain accepts nonnegative integer cents. The application owns the clock and store ports. A cache miss returns an empty list on local reads. Refresh distinguishes an empty history from an unavailable one. A successful fetch replaces the previous file by rename. Storage failures propagate to the caller.

The synchronous file adapter targets small, single-writer CLI workloads. Tests use a temporary directory and a controlled clock.

<!-- fluxo -->
## Regras de atualização do histórico

Cada compra precisa de ID textual preenchido e valor em centavos inteiro, seguro e não negativo. A [validação da cópia local](src/domain/history.ts) recusa datas futuras e idades iguais ou superiores a 72 horas.

| Situação | Resultado de `refresh` |
| --- | --- |
| A fonte responde com uma lista válida, inclusive vazia | Substitui a cópia anterior e retorna a lista recebida. |
| A fonte falha e existe cópia válida | Retorna os itens da cópia, preservando sua data original. |
| A fonte falha e não existe cópia válida | Lança `Offline history unavailable`. |
| A fonte responde, mas a validação ou a gravação falha | Propaga o erro para o chamador. |

## Exemplo de execução

A primeira execução grava a compra de exemplo. A segunda simula indisponibilidade da fonte e recupera a mesma compra do arquivo. A validade do histórico é de 72 horas e uma cópia inválida é descartada.

![Comparação da consulta inicial com a consulta offline](docs/fluxo/1.png)
<!-- /fluxo -->
