# 📝 Gerador de currículo

Formulário com prévia ao vivo, que salva o currículo em PDF pelo próprio navegador.

**[Testar online](https://victorsa.com.br/projetos/gerador-de-curriculo/)**

![Formulário preenchido ao lado da prévia do currículo](tela.png)

## Decisões

- **O PDF sai da impressão do navegador.** O CSS de impressão esconde o formulário e deixa só a folha, em A4, sem biblioteca externa.
- **O texto digitado é escapado** antes de entrar na prévia, para um `<` não quebrar a página nem executar código.
- **Pensado para o primeiro emprego:** experiência é opcional, e há exemplos prontos nos campos.
- **Nada é enviado nem guardado.** Os dados ficam só na página aberta.

## Como rodar

Baixe o repositório e abra o `index.html` no navegador. Não há dependências nem etapa de build.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `curriculo.js` | Formulário, blocos dinâmicos e prévia |
| `style.css` | Tela e regras de impressão |

## Limitações

- Fechar a página apaga o que foi digitado.
- Há um só modelo de currículo.
- Ainda não tem testes automatizados.

Feito com apoio de IA na programação.
