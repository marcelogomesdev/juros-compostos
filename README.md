<p align="center">
  <img src="images/banner.png" alt="Banner Juros Compostos" width="100%">
</p>

<h1 align="center">💰 Juros Compostos</h1>

<p align="center">
  Simulador financeiro interativo para visualizar o crescimento de investimentos ao longo do tempo por meio de <strong>juros compostos, aportes mensais e diferentes taxas de rentabilidade</strong>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-HTML-orange?style=for-the-badge&logo=html5&logoColor=white">
  <img src="https://img.shields.io/badge/CSS3-CSS-blue?style=for-the-badge&logo=css3&logoColor=white">
  <img src="https://img.shields.io/badge/JavaScript-JS-yellow?style=for-the-badge&logo=javascript&logoColor=black">
  <img src="https://img.shields.io/badge/Chart.js-Gráficos-ff6384?style=for-the-badge&logo=chartdotjs&logoColor=white">
</p>

---

## 📌 Sobre o projeto

O **Juros Compostos** é uma aplicação web desenvolvida para facilitar a simulação e compreensão da evolução de investimentos.

A ferramenta permite informar um **valor inicial**, definir **aportes mensais**, escolher uma **taxa de juros mensal ou anual** e determinar o período da aplicação.

A partir desses dados, o sistema calcula automaticamente o patrimônio projetado e apresenta os resultados por meio de **indicadores financeiros, gráfico de evolução e tabela mensal detalhada**.

O projeto também conta com histórico de simulações, persistência local, exportação em PDF e suporte aos modos claro e escuro.

---

## 🖥️ Demonstração

<p align="center">
  <img src="images/dashboard-dark.png" alt="Dashboard do simulador de juros compostos em modo escuro" width="100%">
</p>

O dashboard concentra os principais parâmetros da simulação e apresenta de forma objetiva:

* **Total investido**
* **Juros acumulados**
* **Montante final**
* Evolução do patrimônio ao longo do período

---

## 📈 Evolução do investimento

<p align="center">
  <img src="images/grafico-evolucao.png" alt="Gráfico de evolução do investimento" width="100%">
</p>

O gráfico permite acompanhar visualmente o crescimento do patrimônio ao longo do tempo, facilitando a comparação entre o **capital efetivamente investido** e o resultado obtido através dos **juros compostos**.

---

## 📋 Detalhamento mensal

<p align="center">
  <img src="images/tabela-mensal.png" alt="Tabela mensal da simulação de juros compostos" width="100%">
</p>

Cada simulação gera um detalhamento mês a mês, permitindo acompanhar a evolução do investimento durante todo o período selecionado.

A tabela facilita a análise dos aportes, juros acumulados e crescimento progressivo do patrimônio.

---

## 💾 Simulações salvas

<p align="center">
  <img src="images/simulacoes.png" alt="Histórico de simulações salvas" width="100%">
</p>

As simulações podem ser armazenadas diretamente no navegador através do **LocalStorage**.

O usuário pode salvar diferentes cenários, recuperar simulações anteriores e excluir registros que não deseja mais manter.

---

## ☀️ Modo claro

<p align="center">
  <img src="images/dashboard-light.png" alt="Simulador de juros compostos em modo claro" width="100%">
</p>

A interface possui suporte aos modos **claro e escuro**, com preferência persistente para proporcionar uma experiência confortável em diferentes ambientes.

---

## ✨ Funcionalidades

* 🧮 Cálculo de juros compostos mês a mês
* 💵 Definição do valor inicial
* ➕ Configuração de aportes mensais
* 📊 Taxa de juros mensal ou anual
* 🔄 Conversão equivalente da taxa anual
* 📅 Período configurável em meses ou anos
* 💰 Cálculo do total investido
* 📈 Cálculo dos juros acumulados
* 🎯 Projeção do montante final
* 📉 Gráfico interativo de evolução patrimonial
* 📋 Tabela mensal detalhada
* 🔎 Busca e navegação pelos períodos
* 🇧🇷 Formatação monetária em real brasileiro
* ✅ Validação dos campos
* 💾 Salvamento automático do formulário
* 🗂️ Histórico de até 20 simulações
* 🔁 Recuperação de simulações salvas
* 🗑️ Exclusão de simulações
* 📄 Exportação de relatório em PDF
* 🌙 Modo claro e escuro persistente
* 📱 Interface totalmente responsiva

---

## 🧠 Como funciona o cálculo

Os juros compostos são calculados sobre o saldo acumulado da aplicação.

De forma simplificada:

```text
Montante = Capital × (1 + taxa) ^ período
```

Quando existem **aportes mensais**, cada novo aporte passa a integrar o saldo utilizado nos cálculos dos períodos seguintes.

Para taxas anuais, o sistema realiza a conversão para uma **taxa mensal equivalente**, permitindo que toda a evolução seja calculada mês a mês.

Isso possibilita uma projeção mais detalhada da evolução do patrimônio.

---

## 🛠️ Tecnologias utilizadas

| Tecnologia          | Aplicação                                  |
| ------------------- | ------------------------------------------ |
| **HTML5**           | Estrutura e semântica da aplicação         |
| **CSS3**            | Interface, responsividade e temas          |
| **JavaScript ES6+** | Cálculos, validações e interatividade      |
| **Chart.js**        | Visualização gráfica da evolução           |
| **jsPDF**           | Geração do relatório em PDF                |
| **jsPDF AutoTable** | Construção da tabela no relatório          |
| **LocalStorage**    | Persistência das simulações e preferências |

O projeto foi desenvolvido utilizando **JavaScript puro**, sem frameworks front-end pesados.

---

## 📂 Estrutura do projeto

```text
projeto-08-juros-compostos/
│
├── assets/
│   └── favicon.svg
│
├── images/
│   ├── banner.png
│   ├── dashboard-dark.png
│   ├── dashboard-light.png
│   ├── grafico-evolucao.png
│   ├── simulacoes.png
│   └── tabela-mensal.png
│
├── app.js
├── index.html
├── styles.css
└── README.md
```

---

## 🚀 Como executar

### 1. Clone o repositório

```bash
git clone URL-DO-SEU-REPOSITORIO
```

### 2. Entre na pasta

```bash
cd projeto-08-juros-compostos
```

### 3. Execute a aplicação

Abra o arquivo:

```text
index.html
```

diretamente no navegador.

Outra opção é utilizar a extensão **Live Server** no Visual Studio Code.

> A conexão com a internet é necessária para carregar as bibliotecas externas disponibilizadas através de CDN.

---

## 🌐 GitHub Pages

O projeto é totalmente compatível com hospedagem estática através do **GitHub Pages**.

Para publicar:

1. Acesse **Settings** no repositório.
2. Entre em **Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**.
4. Selecione a branch `main`.
5. Escolha `/root`.
6. Clique em **Save**.
7. Aguarde o GitHub concluir a publicação.

---

## 🎯 Objetivo do projeto

Este projeto faz parte do meu portfólio de **Desenvolvimento Web** e foi desenvolvido para aplicar na prática conceitos como:

* manipulação do DOM;
* cálculos financeiros com JavaScript;
* tratamento e validação de formulários;
* persistência de dados no navegador;
* integração com bibliotecas JavaScript;
* geração de gráficos;
* geração de documentos PDF;
* design responsivo;
* experiência do usuário;
* organização de código front-end.

---

## ⚠️ Aviso

As projeções apresentadas pelo simulador são **estimativas matemáticas baseadas nos parâmetros informados pelo usuário**.

Os resultados não representam garantia de rentabilidade e não constituem recomendação financeira ou de investimento.

---

## 👨‍💻 Autor

**Marcelo Gomes dev**

Desenvolvedor Front-end e estudante de Análise e Desenvolvimento de Sistemas.

🌐 [GitHub](https://github.com/marcelogomesdev)
💼 [LinkedIn](https://www.linkedin.com/in/marcelogomesdev/)

---

<p align="center">
  Desenvolvido por <strong>Marcelo Gomes dev</strong>
</p>
