//Seleciona os elementos do formulário
const form = document.querySelector('form');
const amount = document.getElementById('amount');
const expense = document.getElementById('expense');
const category = document.getElementById('category');

//Seleciona a lista de despesas do HTML
const expenseList = document.querySelector('ul');

//Seleciona elementos
const expensesQuantity = document.querySelector('aside header p span');
const expensesTotal = document.querySelector('aside header h2');

//Adiciona um evento de input para formatar o valor em tempo real
amount.oninput = () => {
    let value = amount.value.replace(/\D/g, ''); //Remove tudo que não for número

    value = Number(value) / 100; //Divide o valor por 100 para obter o valor real em centavos (ex: 1234 se torna 12.34 que é equivalente a 12,34)

    amount.value = formatCurrencyBRL(value); //Formata o valor para o formato de moeda brasileira
}

function formatCurrencyBRL(value) {
    //Formata o valor para o formato de moeda brasileira usando o método toLocaleString com as opções apropriadas
    value = value.toLocaleString('pt-BR', { 
        style: 'currency', 
        currency: 'BRL' 
    }); 

    return value; //Retorna o valor formatado
}

//Adiciona um evento de submit ao formulário para capturar os dados da nova despesa
form.onsubmit = (event) => {
    event.preventDefault(); //Previne o comportamento padrão do formulário (recarregar a página)

    //Cria um objeto com os dados da nova despesa
    const newExpense = {
        id: new Date().getTime(), //Gera um ID único usando o timestamp atual
        expense: expense.value, //Obtém o valor do campo de despesa
        category_id: category.value, //Obtém o valor do campo de categoria
        category_name: category.options[category.selectedIndex].text, //Obtém o texto da opção selecionada no campo de categoria
        amount: amount.value, //Obtém o valor do campo de valor
        created_at: new Date() //Adiciona a data de criação da despesa
    }

    expenseAdd(newExpense); //Chama a função para adicionar a nova despesa à lista
}

//Função para adicionar uma nova despesa à lista de despesas
function expenseAdd(newExpense) {
    try {
        /**Cria um novo elemento li para representar a despesa dentro da lista ul*/
        const expenseItem = document.createElement('li');
        expenseItem.classList.add('expense'); //Adiciona a classe de estilo 'expense' ao elemento li

        /**Cria um elemento img para exibir o ícone da categoria da despesa*/
        const expenseIcon = document.createElement('img');
        expenseIcon.setAttribute('src', `img/${newExpense.category_id}.svg`); //Define o caminho da imagem com base no ID da categoria
        expenseIcon.setAttribute('alt', newExpense.category_name); //Define o texto alternativo da imagem com o nome da categoria

        /**Cria um elemento div para conter as informações da despesa (nome e categoria)*/
        const expenseInfo = document.createElement('div');
        expenseInfo.classList.add('expense-info'); //Adiciona a classe de estilo 'expense-info' ao elemento div
        //Cria um elemento strong para exibir o nome da despesa
        const expenseName = document.createElement('strong');
        expenseName.textContent = newExpense.expense; //Define o texto do strong com o nome da despesa
        //Cria um elemento span para exibir a categoria da despesa
        const expenseCategory = document.createElement('span');
        expenseCategory.textContent = newExpense.category_name; //Define o texto do span com o nome da categoria

        /**Cria um elemento span para conter o valor da despesa*/
        const expenseAmount = document.createElement('span');
        expenseAmount.classList.add('expense-amount');
        expenseAmount.innerHTML = `<small>R$</small> ${newExpense.amount
            .toString()
            .toUpperCase()
            .replace('R$', '')
        }`; //Define o conteúdo HTML do span com o valor da despesa formatado 

        /**Cria o ícone de remover*/
        const removeIcon = document.createElement('img');
        removeIcon.classList.add('remove-icon');
        removeIcon.setAttribute('src', 'img/remove.svg');
        removeIcon.setAttribute('alt', 'remover');
        

        //Adiciona categoria e nome na div
        expenseInfo.append(expenseName, expenseCategory);
        //Adiciona informações do item
        expenseItem.append(expenseIcon, expenseInfo, expenseAmount, removeIcon);
        //Adiciona o item a lista de despesas
        expenseList.append(expenseItem);

        updateTotals(); //Chama a função para atualizar os totais das despesas
        clearForm(); //Limpa os campos do formulário após adicionar a despesa

    } catch (error) {
        console.error('Erro ao adicionar despesa:', error);
    }
}

//Função para atualizar os totais das despesas
function updateTotals() {
    try {
        const itens = expenseList.children; //Obtém os itens da lista (ul) de despesas
        expensesQuantity.textContent = `${itens.length} ${
            itens.length > 1 ? 'despesas' : 'despesa'
        }`; //Atualiza o texto do elemento que exibe a quantidade total de despesas com o número de itens na lista

        let total = 0; //Inicializa a variável total para acumular o valor total das despesas

        //Itera sobre os itens da lista de despesas para calcular o valor total
        for (let item = 0; item < itens.length; item++) {
            const itemAmount = itens[item].querySelector('.expense-amount'); //Seleciona o elemento que contém o valor da despesa

            let value = itemAmount.textContent.replace(/[^\d,]/g, '').replace(',', '.'); //Remove tudo que não for número e substitui a vírgula por ponto para obter o valor numérico

            value = parseFloat(value); //Converte o valor para um número de ponto flutuante

            if(isNaN(value)) { //Verifica se o valor é um número válido
                return alert('Valor inválido encontrado. Por favor, informe um valor válido.');
            }

            total += Number(value); //Acumula o valor da despesa no total
        }

        const symbolBRL = document.createElement('small'); //Cria um elemento small para exibir o símbolo de moeda
        symbolBRL.textContent = 'R$';
        total = formatCurrencyBRL(total).toUpperCase().replace('R$', ''); //Formata o valor total para o formato de moeda brasileira e remove o símbolo de moeda

        expensesTotal.innerHTML = ""; //Limpa o conteúdo do elemento que exibe o total das despesas
        expensesTotal.append(symbolBRL, total); //Adiciona o símbolo de moeda e o valor total formatado ao elemento que exibe o total das despesas

    } catch (error) {
        console.error('Erro ao atualizar totais:', error);
        alert('Ocorreu um erro ao atualizar os totais. Por favor, tente novamente.');   
    }
}

// Evento que captura os cliques na lista de despesas para remover um item
expenseList.addEventListener('click', (event) => {
    if(event.target.classList.contains('remove-icon')) { //Verifica se o elemento clicado é o ícone de remover
        const expenseItem = event.target.closest('.expense'); //Seleciona o li pai mais próximo do ícone de remover, que representa a despesa a ser removida
        if(expenseItem) { //Verifica se o item de despesa existe
            expenseItem.remove(); //Remove o item de despesa da lista
            updateTotals(); //Atualiza os totais das despesas após a remoção
        }
    }
});

function clearForm() {
    expense.value = ''; //Limpa o campo de despesa
    category.value = ''; //Limpa o campo de categoria
    amount.value = ''; //Limpa o campo de valor
    
    expense.focus(); //Define o foco de volta para o campo de despesa após limpar o formulário
}