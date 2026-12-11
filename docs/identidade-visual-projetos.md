# Identidade visual dos projetos

Cada projeto do portfólio tem uma logo em `public/assets/logos/<slug>.svg`, referenciada por `logo` e `accent` em `src/data/portfolioData.js`. A logo é a capa do projeto na seção Projetos (destaques) e o ícone da lista de "Outros projetos". As capturas de tela aparecem em "Ver detalhes".

## Regras comuns

- SVG com `viewBox` quadrado, fundo transparente, uma cor por marca (a de `accent`).
- Usadas via `<img alt="">`: o nome do projeto já aparece ao lado, e o `<img>` mantém a marca íntegra na transição entre seções.
- Tamanho mínimo: 24 px. Capa: 76 a 104 px. Lista: 44 px. Detalhes: 48 a 72 px.
- Sobre fundo escuro; a capa usa um brilho suave da própria cor, definido por `--brand` no CSS.
- Não girar, esticar nem trocar as cores.

## Marcas

| Projeto | Arquivo | Cor | Origem e conceito |
|---|---|---|---|
| Perito | `perito.svg` | `#ffb000` | Nova. "P" cuja haste é a timeline; o quadrado cheio é o marcador de evidência do console |
| Hookshade | `hookshade.svg` | `#9b8cff` | Símbolo original do projeto (gancho em negativo), sem alteração |
| KQL Detection as Code | `kql-detection-as-code.svg` | `#38bdf8` | Nova. A barra `\|` do KQL entre o teste positivo (cheio) e o benigno (vazado) |
| Terraform GitHub Seguro | `terraform-github-seguro.svg` | `#ff7f6a` | Nova. Chaves de código com um ramo de repositório. Não usa as marcas da HashiCorp nem do GitHub |
| NetShield SOC | `netshield-soc.svg` | `#22c55e` | Nova. Três zonas de rede e uma isolada, no verde da capa do repositório |
| Deception Loop | `deception-loop.svg` | `#6ddcea` | Escudo do favicon do projeto, sem a placa de fundo |
| Statecraft Cyber | `statecraft.svg` | `#ee1c25` | Radar do ícone do site, simplificado (sem o mapa pontilhado) |
| IOC Enricher | `ioc-enricher.svg` | gradiente `#1a66ff` → `#00e1f5` | Símbolo do logo do projeto (mira, órbita, escudo), redesenhado sem o nome |
| SecIdentity AI | `secidentity-ai.svg` | `#00ff88` | Nova. Fechadura em duas metades: a custódia dupla |
| Digital Divide Observatory | `digital-divide-observatory.svg` | `#5b8cff` + `#f08a45` | Cópia de `docs/brand/logo-dark.svg` do projeto, a versão oficial para fundo escuro |

## Como adicionar um projeto

1. Criar `public/assets/logos/<slug>.svg`.
2. Preencher `logo` e `accent` no projeto. O teste em `tests/projectNavigation.test.js` falha se faltar um deles, se o arquivo não existir ou se duas logos forem iguais.
3. Capturas de tela ou GIFs entram em `projectCaptures` ou `media`.
