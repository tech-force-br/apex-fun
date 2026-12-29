-- Loaded the curriculum that was in the repo at the time. The app reads these tables.

insert into public.modules (id, name_en, name_pt_br, sort_order, status)
values
('variables', 'Variables', 'Variáveis', 0, 'open'),
('operators', 'Operators', 'Operadores', 1, 'coming_later'),
('if-and-else', 'If and else', 'If e else', 2, 'coming_later'),
('lists', 'Lists', 'Listas', 3, 'coming_later'),
('sets', 'Sets', 'Conjuntos', 4, 'coming_later'),
('loops', 'Loops', 'Laços', 5, 'coming_later'),
('sobjects', 'sObjects', 'sObjects', 6, 'coming_later'),
('maps', 'Maps', 'Mapas', 7, 'coming_later'),
('soql', 'SOQL', 'SOQL', 8, 'coming_later'),
('dml', 'DML', 'DML', 9, 'coming_later'),
('methods', 'Methods', 'Métodos', 10, 'coming_later'),
('classes', 'Classes', 'Classes', 11, 'coming_later');

insert into public.topics (id, module_id, name_en, name_pt_br, sort_order)
values
('what-a-variable-is', 'variables', 'What a variable is', 'O que é uma variável', 0),
('naming-rules', 'variables', 'Naming rules', 'Regras de nomes', 1),
('declaring', 'variables', 'Declaring', 'Declaração', 2),
('assigning', 'variables', 'Assigning', 'Atribuição', 3),
('system-debug', 'variables', 'System.debug', 'System.debug', 4),
('integer', 'variables', 'Integer', 'Integer', 5),
('string', 'variables', 'String', 'String', 6),
('boolean', 'variables', 'Boolean', 'Boolean', 7),
('decimal', 'variables', 'Decimal', 'Decimal', 8),
('date', 'variables', 'Date', 'Date', 9),
('concatenation', 'variables', 'Concatenation', 'Concatenação', 10),
('mixed-review', 'variables', 'Mixed review', 'Revisão mista', 11);

insert into public.cards (id, topic_id, card_type, sort_order)
values
('what-a-variable-is-one-value', 'what-a-variable-is', 'theory', 0),
('what-a-variable-is-one-type', 'what-a-variable-is', 'theory', 1),
('naming-rules-letters', 'naming-rules', 'theory', 0),
('naming-rules-same-name', 'naming-rules', 'theory', 1),
('naming-rules-text-case', 'naming-rules', 'theory', 2),
('naming-rules-taken-words', 'naming-rules', 'theory', 3),
('declaring-type-name', 'declaring', 'theory', 0),
('declaring-same-shape', 'declaring', 'theory', 1),
('declaring-top-to-bottom', 'declaring', 'theory', 2),
('declaring-starts-null', 'declaring', 'theory', 3),
('assigning-store', 'assigning', 'theory', 0),
('assigning-one-line', 'assigning', 'theory', 1),
('assigning-replace', 'assigning', 'theory', 2),
('system-debug-log', 'system-debug', 'theory', 0),
('system-debug-text', 'system-debug', 'theory', 1),
('system-debug-after-store', 'system-debug', 'theory', 2),
('integer-whole', 'integer', 'theory', 0),
('integer-zero-negative', 'integer', 'theory', 1),
('integer-null', 'integer', 'theory', 2),
('integer-replace', 'integer', 'theory', 3),
('integer-seat-count', 'integer', 'exercise', 4),
('integer-capacity', 'integer', 'exercise', 5),
('integer-empty-seats', 'integer', 'exercise', 6),
('integer-temperature', 'integer', 'exercise', 7),
('integer-headcount', 'integer', 'exercise', 8),
('integer-missing', 'integer', 'exercise', 9),
('integer-open-seats', 'integer', 'exercise', 10),
('integer-guest-count', 'integer', 'exercise', 11),
('integer-floor', 'integer', 'exercise', 12),
('integer-rows', 'integer', 'exercise', 13),
('string-quotes', 'string', 'theory', 0),
('string-letter-case', 'string', 'theory', 1),
('string-empty-null', 'string', 'theory', 2),
('string-backslash', 'string', 'theory', 3),
('string-account-name', 'string', 'exercise', 4),
('string-city', 'string', 'exercise', 5),
('string-note', 'string', 'exercise', 6),
('string-capitals', 'string', 'exercise', 7),
('string-blank', 'string', 'exercise', 8),
('string-missing', 'string', 'exercise', 9),
('string-apostrophe', 'string', 'exercise', 10),
('string-nickname', 'string', 'exercise', 11),
('string-status', 'string', 'exercise', 12),
('string-names', 'string', 'exercise', 13),
('boolean-true-false', 'boolean', 'theory', 0),
('boolean-not-text', 'boolean', 'theory', 1),
('boolean-null', 'boolean', 'theory', 2),
('boolean-is-active', 'boolean', 'exercise', 3),
('boolean-has-discount', 'boolean', 'exercise', 4),
('boolean-can-edit', 'boolean', 'exercise', 5),
('boolean-is-converted', 'boolean', 'exercise', 6),
('boolean-is-ready', 'boolean', 'exercise', 7),
('boolean-is-won', 'boolean', 'exercise', 8),
('boolean-is-open', 'boolean', 'exercise', 9),
('boolean-is-customer', 'boolean', 'exercise', 10),
('boolean-phone-email', 'boolean', 'exercise', 11),
('boolean-is-blocked', 'boolean', 'exercise', 12),
('decimal-fraction', 'decimal', 'theory', 0),
('decimal-negative', 'decimal', 'theory', 1),
('decimal-null', 'decimal', 'theory', 2),
('decimal-amount', 'decimal', 'exercise', 3),
('decimal-discount', 'decimal', 'exercise', 4),
('decimal-tax-rate', 'decimal', 'exercise', 5),
('decimal-adjustment', 'decimal', 'exercise', 6),
('decimal-zero', 'decimal', 'exercise', 7),
('decimal-missing', 'decimal', 'exercise', 8),
('decimal-price', 'decimal', 'exercise', 9),
('decimal-fee', 'decimal', 'exercise', 10),
('decimal-balance', 'decimal', 'exercise', 11),
('decimal-unit-shipping', 'decimal', 'exercise', 12),
('date-calendar-day', 'date', 'theory', 0),
('date-new-instance', 'date', 'theory', 1),
('date-today-call', 'date', 'theory', 2),
('date-null', 'date', 'theory', 3),
('date-close-date', 'date', 'exercise', 4),
('date-start', 'date', 'exercise', 5),
('date-holiday', 'date', 'exercise', 6),
('date-end', 'date', 'exercise', 7),
('date-fiscal-start', 'date', 'exercise', 8),
('date-due', 'date', 'exercise', 9),
('date-today', 'date', 'exercise', 10),
('date-launch', 'date', 'exercise', 11),
('date-review', 'date', 'exercise', 12),
('date-window', 'date', 'exercise', 13),
('concatenation-join-text', 'concatenation', 'theory', 0),
('concatenation-text-first', 'concatenation', 'theory', 1),
('concatenation-other-types', 'concatenation', 'theory', 2),
('concatenation-stored-value', 'concatenation', 'theory', 3),
('concatenation-greeting', 'concatenation', 'exercise', 4),
('concatenation-welcome', 'concatenation', 'exercise', 5),
('concatenation-stuck', 'concatenation', 'exercise', 6),
('concatenation-account-line', 'concatenation', 'exercise', 7),
('concatenation-guests', 'concatenation', 'exercise', 8),
('concatenation-active', 'concatenation', 'exercise', 9),
('concatenation-discount', 'concatenation', 'exercise', 10),
('concatenation-total', 'concatenation', 'exercise', 11),
('concatenation-close', 'concatenation', 'exercise', 12),
('concatenation-full-name', 'concatenation', 'exercise', 13),
('mixed-seat-label', 'mixed-review', 'exercise', 0),
('mixed-ticket-count', 'mixed-review', 'exercise', 1),
('mixed-subject', 'mixed-review', 'exercise', 2),
('mixed-is-paid', 'mixed-review', 'exercise', 3),
('mixed-price', 'mixed-review', 'exercise', 4),
('mixed-meeting', 'mixed-review', 'exercise', 5),
('mixed-place', 'mixed-review', 'exercise', 6),
('mixed-queue', 'mixed-review', 'exercise', 7),
('mixed-code-text', 'mixed-review', 'exercise', 8),
('mixed-is-closed', 'mixed-review', 'exercise', 9),
('mixed-portion', 'mixed-review', 'exercise', 10),
('mixed-holiday', 'mixed-review', 'exercise', 11),
('mixed-badge', 'mixed-review', 'exercise', 12),
('mixed-floor', 'mixed-review', 'exercise', 13),
('mixed-yes-code', 'mixed-review', 'exercise', 14),
('mixed-can-view', 'mixed-review', 'exercise', 15),
('mixed-offset', 'mixed-review', 'exercise', 16),
('mixed-run-date', 'mixed-review', 'exercise', 17),
('mixed-rooms', 'mixed-review', 'exercise', 18),
('mixed-attendees', 'mixed-review', 'exercise', 19),
('mixed-tag', 'mixed-review', 'exercise', 20),
('mixed-is-synced', 'mixed-review', 'exercise', 21),
('mixed-balance-due', 'mixed-review', 'exercise', 22),
('mixed-hold', 'mixed-review', 'exercise', 23),
('mixed-paid-line', 'mixed-review', 'exercise', 24),
('mixed-spare', 'mixed-review', 'exercise', 25),
('mixed-reminder', 'mixed-review', 'exercise', 26),
('mixed-is-approved', 'mixed-review', 'exercise', 27),
('mixed-credit', 'mixed-review', 'exercise', 28),
('mixed-ship', 'mixed-review', 'exercise', 29),
('mixed-price-line', 'mixed-review', 'exercise', 30),
('mixed-attempts', 'mixed-review', 'exercise', 31),
('mixed-city', 'mixed-review', 'exercise', 32),
('mixed-is-draft', 'mixed-review', 'exercise', 33),
('mixed-cost', 'mixed-review', 'exercise', 34),
('mixed-event', 'mixed-review', 'exercise', 35),
('mixed-starts', 'mixed-review', 'exercise', 36),
('mixed-room', 'mixed-review', 'exercise', 37),
('mixed-owner', 'mixed-review', 'exercise', 38),
('mixed-is-member', 'mixed-review', 'exercise', 39),
('mixed-list-price', 'mixed-review', 'exercise', 40),
('mixed-year-end', 'mixed-review', 'exercise', 41),
('mixed-leo', 'mixed-review', 'exercise', 42),
('mixed-party', 'mixed-review', 'exercise', 43),
('mixed-stage', 'mixed-review', 'exercise', 44),
('mixed-address', 'mixed-review', 'exercise', 45),
('mixed-tax-tip', 'mixed-review', 'exercise', 46),
('mixed-window', 'mixed-review', 'exercise', 47),
('mixed-rush', 'mixed-review', 'exercise', 48),
('mixed-summary', 'mixed-review', 'exercise', 49);

insert into public.theory_cards (card_id, body_en, body_pt_br, sample_apex)
values
('what-a-variable-is-one-value', 'A variable is a name for one value in your code.

Picture a label on a box. The label is the name. What is inside is the value. The box holds one thing. When the code finishes, the box is gone.

A variable is not a field on a Salesforce record. It is not saved. It exists only while the code runs.', 'Uma variável é um nome para um valor no seu código.

Imagine uma etiqueta numa caixa. A etiqueta é o nome. O que está dentro é o valor. A caixa guarda uma coisa só. Quando o código termina, a caixa some.

Uma variável não é um campo de um registro no Salesforce. Ela não é salva. Ela existe só enquanto o código roda.', ''),
('what-a-variable-is-one-type', 'Each variable has one type.

The type is the kind of value the name can hold: a whole number, text, yes or no, a number with a fraction, or a calendar day. You choose the type when you create the variable. That choice stays.

You will practice each type in its own topic.', 'Cada variável tem um tipo.

O tipo é a espécie de valor que o nome pode guardar: um número inteiro, um texto, sim ou não, um número com fração, ou um dia do calendário. Você escolhe o tipo ao criar a variável. Essa escolha fica.

Você vai praticar cada tipo no tópico dele.', ''),
('naming-rules-letters', 'A name starts with a letter.

After that letter you can use letters, digits, and underscores. A name cannot contain a space. accountName can be a name. 2ndPlace cannot, because it starts with a digit.

Start with a lowercase letter and capitalize each new word: accountName, closeDate, isActive. In the sample, the first word is the type and the second word is the name.', 'Um nome começa com uma letra.

Depois dessa letra você pode usar letras, números e sublinhados. Um nome não pode ter espaço. accountName pode ser um nome. 2ndPlace não pode, porque começa com um número.

Comece com letra minúscula e use maiúscula em cada palavra nova: accountName, closeDate, isActive. Na amostra, a primeira palavra é o tipo e a segunda é o nome.', 'String accountName;
Integer seatCount;'),
('naming-rules-same-name', 'Capital letters do not make a new variable.

age and Age are the same name in Apex. You have one variable, not two. The second line stores 30 in that same variable.', 'Maiúsculas não criam outra variável.

age e Age são o mesmo nome no Apex. Você tem uma variável, não duas. A segunda linha guarda 30 nessa mesma variável.', 'Integer age;
Age = 30;'),
('naming-rules-text-case', 'Text cares about capital letters.

The name of a variable ignores capitals. The text inside quotes does not. Hi and hi are different text. The String topic explains the quotes. For now, notice the two values in the sample.', 'No texto, maiúscula muda o valor.

O nome da variável ignora maiúsculas. O texto entre aspas não ignora. Hi e hi são textos diferentes. O tópico String explica as aspas. Por agora, repare nos dois valores da amostra.', 'String loud = ''Hi'';
String quiet = ''hi'';'),
('naming-rules-taken-words', 'Some words are already instructions.

Do not use them as names. Some of those words are if, else, class, return, new, true, false, and null. Pick a name that says what the value is, such as accountName or seatCount.', 'Algumas palavras já são instruções.

Não use essas palavras como nomes. Algumas delas são if, else, class, return, new, true, false e null. Escolha um nome que diga o que o valor é, como accountName ou seatCount.', 'String accountName;
Integer seatCount;'),
('declaring-type-name', 'Declaring creates the variable.

Write the type, then the name, then a semicolon. The semicolon ends the step. Without it, the line is not valid Apex, and the code does not run.

Integer means a whole number. This line creates one variable, named seatCount.', 'Declarar cria a variável.

Escreva o tipo, depois o nome, e então um ponto e vírgula. O ponto e vírgula termina o passo. Sem ele, a linha não é Apex válido, e o código não roda.

Integer significa um número inteiro. Essa linha cria uma variável, chamada seatCount.', 'Integer seatCount;'),
('declaring-same-shape', 'Other types use the same shape.

The type comes first, then the name, then a semicolon. String is text. Boolean is yes or no. Decimal is a number that can have a fraction. Date is a calendar day. Each one has its own topic later. The shape of the line stays the same.', 'Os outros tipos usam a mesma forma.

O tipo vem primeiro, depois o nome, e então um ponto e vírgula. String é texto. Boolean é sim ou não. Decimal é um número que pode ter fração. Date é um dia do calendário. Cada um tem seu próprio tópico mais à frente. A forma da linha continua a mesma.', 'String accountName;
Boolean isActive;
Decimal amount;
Date closeDate;'),
('declaring-top-to-bottom', 'Apex runs from the top line to the bottom.

Each line is one step. The first line finishes before the next line starts. When a later line uses a variable, it sees what the earlier lines already did.', 'O Apex executa de cima para baixo.

Cada linha é um passo. A primeira linha termina antes de a próxima começar. Quando uma linha de baixo usa uma variável, ela vê o que as linhas de cima já fizeram.', 'Integer seatCount;
String accountName;'),
('declaring-starts-null', 'A new variable starts with no value.

No value is written null. null is not zero, and it is not empty text. It means the variable has nothing yet.

seatCount is null after this line. The next topic shows how to store a number in it.', 'Uma variável nova começa sem valor.

A falta de valor se escreve null. null não é zero e não é um texto vazio. Significa que a variável ainda não tem nada.

seatCount fica null depois dessa linha. O próximo tópico mostra como guardar um número nela.', 'Integer seatCount;'),
('assigning-store', 'The = sign stores a value.

Read age = 30 as "put 30 into age". It puts a value in. It does not ask a question.

The variable must already exist. The first line creates age. The second line stores 30.', 'O sinal = guarda um valor.

Leia age = 30 como "coloque 30 em age". Ele coloca um valor. Ele não faz uma pergunta.

A variável já precisa existir. A primeira linha cria age. A segunda linha guarda 30.', 'Integer age;
age = 30;'),
('assigning-one-line', 'You can create and store on one line.

This creates age and puts 30 in it. The result is the same as creating age on one line and storing 30 on the next. The value matches the type: an Integer holds a whole number such as 30.', 'Dá para criar e guardar na mesma linha.

Isso cria age e coloca 30 nela. O resultado é o mesmo de criar age numa linha e guardar 30 na seguinte. O valor combina com o tipo: um Integer guarda um número inteiro, como 30.', 'Integer age = 30;'),
('assigning-replace', 'Storing again replaces the old value.

A variable holds one value. After the second line, age is 31. The 30 is gone. The name and the type stay the same.', 'Guardar de novo substitui o valor antigo.

Uma variável guarda um valor. Depois da segunda linha, age é 31. O 30 não está mais lá. O nome e o tipo continuam os mesmos.', 'Integer age = 30;
age = 31;'),
('system-debug-log', 'System.debug shows a value in the log.

Put the value inside the parentheses. The log sits under the editor. It lets you look. It does not decide whether the code is right, and it does not change the variable.

This prints 30 because age holds 30.', 'System.debug mostra um valor no log.

Coloque o valor dentro dos parênteses. O log fica embaixo do editor. Ele serve para você olhar. Ele não decide se o código está certo e não muda a variável.

Isso mostra 30 porque age guarda 30.', 'Integer age = 30;
System.debug(age);'),
('system-debug-text', 'You can print text.

Put the text in single quotes. System, debug, and the parentheses stay in English.', 'Dá para imprimir um texto.

Coloque o texto entre aspas simples. System, debug e os parênteses ficam em inglês.', 'System.debug(''Saved'');'),
('system-debug-after-store', 'Print after you store the value.

Apex runs from top to bottom. System.debug reads the value as it is on that line. The first print shows null. The second print shows Acme.', 'Imprima depois de guardar o valor.

O Apex executa de cima para baixo. System.debug lê o valor como ele está naquela linha. A primeira impressão mostra null. A segunda mostra Acme.', 'String accountName;
System.debug(accountName);
accountName = ''Acme'';
System.debug(accountName);'),
('integer-whole', 'An Integer is a whole number.

Write digits only, with no comma and no decimal point. 0, 3, 1500, and -2 can be Integers. 3.5 is not an Integer. ''3'' is text, not an Integer.

Write the number you want to store. Adding numbers is a later module.', 'Um Integer é um número inteiro.

Escreva só os dígitos, sem ponto de milhar e sem vírgula. 0, 3, 1500 e -2 podem ser Integers. 3.5 não é um Integer. ''3'' é texto, não um Integer.

Escreva o número que você quer guardar. Somar números fica para um módulo mais à frente.', 'Integer seatCount = 3;'),
('integer-zero-negative', 'Zero and negative numbers are Integers.

0 is a real number. A negative number has a minus sign in front, with no space.', 'Zero e números negativos são Integers.

0 é um número de verdade. Um número negativo tem um sinal de menos na frente, sem espaço.', 'Integer temperature = -2;
Integer emptySeats = 0;'),
('integer-null', 'An Integer with no number is null.

Leaving the value off means null. Writing = null means the same thing. 0 is a number. null means there is no number.', 'Um Integer sem número é null.

Deixar o valor de fora significa null. Escrever = null significa a mesma coisa. 0 é um número. null significa que não há número.', 'Integer missing;
Integer alsoMissing = null;'),
('integer-replace', 'To change an Integer, store a new number.

The second line replaces 3 with 4. You write the new whole number yourself.', 'Para mudar um Integer, guarde outro número.

A segunda linha troca 3 por 4. Você mesmo escreve o novo número inteiro.', 'Integer seatCount = 3;
seatCount = 4;'),
('string-quotes', 'A String is text in single quotes.

The quotes mark the text. They are not part of the stored value. The value here is Acme. Apex writes text with single quotes.', 'Uma String é texto entre aspas simples.

As aspas marcam o texto. Elas não fazem parte do valor guardado. O valor aqui é Acme. O Apex escreve texto com aspas simples.', 'String accountName = ''Acme'';'),
('string-letter-case', 'Capital letters change the text.

Hi and hi are different Strings. loud and quiet are two variables. loud and Loud would be the same name.', 'Maiúscula muda o texto.

Hi e hi são Strings diferentes. loud e quiet são duas variáveis. loud e Loud seriam o mesmo nome.', 'String loud = ''Hi'';
String quiet = ''hi'';'),
('string-empty-null', 'Empty text is not null.

'''' is a String with no characters. It is still text. null means there is no String yet. A blank nickname and a missing nickname are different.', 'Texto vazio não é null.

'''' é uma String sem nenhum caractere. Ainda é texto. null significa que ainda não há String. Um apelido em branco e um apelido ausente são coisas diferentes.', 'String blank = '''';
String missing = null;'),
('string-backslash', 'A quote inside the text needs a backslash.

The backslash tells Apex that the quote is part of the text, not the end of it. The value stored is O''Brien, without the backslash.', 'Aspas dentro do texto pedem uma barra invertida.

A barra invertida avisa ao Apex que a aspa faz parte do texto, e não é o fim dele. O valor guardado é O''Brien, sem a barra.', 'String contactName = ''O\''Brien'';'),
('boolean-true-false', 'A Boolean is true or false.

Those are the two values. Neither has quotes. true means yes. false means no. Write them in lowercase. A name such as isActive or hasDiscount reads as a question.', 'Um Boolean é true ou false.

São esses dois valores. Nenhum leva aspas. true significa sim. false significa não. Escreva os dois em minúsculas. Um nome como isActive ou hasDiscount soa como uma pergunta.', 'Boolean isActive = true;
Boolean hasDiscount = false;'),
('boolean-not-text', 'true without quotes is a Boolean.

The word true inside quotes would be text, a String. When you want yes or no, leave the quotes off.', 'true sem aspas é um Boolean.

A palavra true entre aspas seria texto, uma String. Quando você quer sim ou não, deixe as aspas de fora.', 'Boolean isActive = true;'),
('boolean-null', 'A Boolean can be null.

false is an answer: no. null means yes or no has not been stored. Leaving the value off is also null.', 'Um Boolean pode ser null.

false é uma resposta: não. null significa que sim ou não ainda não foi guardado. Deixar o valor de fora também é null.', 'Boolean isActive;
Boolean isClosed = null;'),
('decimal-fraction', 'A Decimal can include a fraction.

Write a dot before the fraction, as in 19.99 or 0.5. Do not write a comma. Salesforce uses Decimal for amounts of money. A number with no dot, such as 19, is a whole number, an Integer.', 'Um Decimal pode ter fração.

Escreva um ponto antes da fração, como em 19.99 ou 0.5. Não escreva vírgula. O Salesforce usa Decimal para valores em dinheiro. Um número sem ponto, como 19, é um número inteiro, um Integer.', 'Decimal amount = 19.99;'),
('decimal-negative', 'A Decimal can be negative.

Put the minus sign in front, with no space. 0.5 is a real Decimal.', 'Um Decimal pode ser negativo.

Coloque o sinal de menos na frente, sem espaço. 0.5 é um Decimal de verdade.', 'Decimal discount = 0.5;
Decimal adjustment = -3.25;'),
('decimal-null', 'A Decimal with no number is null.

null means no amount. Zero is an amount, so write it with a dot: 0.0. That dot makes it a Decimal. You do not have to add extra zeros to other amounts. 0.5 and 19.99 are complete.', 'Um Decimal sem número é null.

null significa que não há valor. Zero é um valor, então escreva com ponto: 0.0. Esse ponto faz dele um Decimal. Você não precisa acrescentar zeros extras em outros valores. 0.5 e 19.99 já estão completos.', 'Decimal missing = null;
Decimal zero = 0.0;'),
('date-calendar-day', 'A Date is a calendar day.

It stores a year, a month, and a day. It does not store a time of day. In this topic you create a date and store it.', 'Uma Date é um dia do calendário.

Ela guarda um ano, um mês e um dia. Ela não guarda um horário. Neste tópico você cria uma data e a guarda numa variável.', ''),
('date-new-instance', 'Date.newInstance builds a date.

The numbers are year, month, then day. The month is a number from 1 to 12. January is 1. March is 3. December is 12. Use a day that exists. April 31 is not a day.

This line stores 15 March 2026.', 'Date.newInstance monta uma data.

Os números são ano, mês e depois dia. O mês é um número de 1 a 12. Janeiro é 1. Março é 3. Dezembro é 12. Use um dia que existe. 31 de abril não é um dia.

Essa linha guarda 15 de março de 2026. A ordem é ano, mês e dia.', 'Date closeDate = Date.newInstance(2026, 3, 15);'),
('date-today-call', 'Date.today gives the day the code runs.

Leave the parentheses empty. Each run uses the day of that run.', 'Date.today devolve o dia em que o código roda.

Deixe os parênteses vazios. Cada execução usa o dia daquela execução.', 'Date today = Date.today();'),
('date-null', 'A Date can be null.

null means no day is stored. It is not today. Declare the variable, or store null, when you have no date yet.', 'Uma Date pode ser null.

null significa que nenhum dia foi guardado. Não é o dia de hoje. Declare a variável, ou guarde null, quando você ainda não tem uma data.', 'Date closeDate;
Date startDate = null;'),
('concatenation-join-text', 'A + between Strings joins text.

It sticks the next text onto the end of the first. Without a space, Hello and Ana become HelloAna. The sample puts that space in its own quotes. Adding numbers is a later module. Here + joins.', 'Um + entre Strings junta texto.

Ele cola o texto seguinte no fim do primeiro. Sem espaço, Hello e Ana ficam HelloAna. A amostra coloca esse espaço entre aspas. Somar números fica para um módulo mais à frente. Aqui o + junta.', 'String greeting = ''Hello'' + '' '' + ''Ana'';'),
('concatenation-text-first', 'Start with text when you join a number.

The String comes first. Then + attaches the Integer. The result is text, Seats: 3. The number is now part of that text.', 'Comece pelo texto ao juntar um número.

A String vem primeiro. Depois o + cola o Integer. O resultado é texto, Seats: 3. O número passa a fazer parte desse texto.', 'Integer seatCount = 3;
String label = ''Seats: '' + seatCount;'),
('concatenation-other-types', 'A Date, a Boolean, or a Decimal joins the same way.

Start with the text, then + the value. A Boolean becomes the word true or false. A Decimal becomes digits with a dot. A Date becomes text for that day. You do not choose a format in this topic.', 'Date, Boolean e Decimal também juntam.

Comece pelo texto e depois use + com o valor. Um Boolean vira a palavra true ou false. Um Decimal vira dígitos com ponto. Uma Date vira texto daquele dia. Neste tópico você não escolhe um formato.', 'Boolean isActive = true;
String statusLine = ''Active: '' + isActive;
Decimal amount = 19.99;
String totalLine = ''Total: '' + amount;
Date closeDate = Date.newInstance(2026, 3, 15);
String closeLine = ''Closes: '' + closeDate;'),
('concatenation-stored-value', 'Join a value that is already stored.

Use text, a number, true or false, or a Date that holds a real day. Store that value first, as the sample does, and then join it.', 'Junte um valor que já está guardado.

Use texto, um número, true ou false, ou uma Date que tenha um dia de verdade. Guarde esse valor antes, como na amostra, e depois junte.', 'String accountName = ''Acme'';
String line = ''Account: '' + accountName;');

insert into public.exercises (card_id, prompt_en, prompt_pt_br)
values
('integer-seat-count', '<p>Declare an <strong>Integer</strong> named <em>seatCount</em> and store <u>3</u>.</p>', '<p>Declare um <strong>Integer</strong> chamado <em>seatCount</em> e guarde <u>3</u>.</p>'),
('integer-capacity', '<p>Declare an <strong>Integer</strong> named <em>capacity</em> and store <u>100</u>.</p>', '<p>Declare um <strong>Integer</strong> chamado <em>capacity</em> e guarde <u>100</u>.</p>'),
('integer-empty-seats', '<p>Declare a variable named <em>emptySeats</em> and store <u>0</u>.</p>', '<p>Declare uma variável chamada <em>emptySeats</em> e guarde <u>0</u>.</p>'),
('integer-temperature', '<p>Declare a variable named <em>temperature</em> and store <u>-2</u>.</p>', '<p>Declare uma variável chamada <em>temperature</em> e guarde <u>-2</u>.</p>'),
('integer-headcount', '<p>Declare a variable named <em>headcount</em> and store <u>1500</u>.</p>', '<p>Declare uma variável chamada <em>headcount</em> e guarde <u>1500</u>.</p>'),
('integer-missing', '<p>Declare a variable named <em>missing</em> and leave the value off.</p>', '<p>Declare uma variável chamada <em>missing</em> e deixe o valor de fora.</p>'),
('integer-open-seats', '<p>Declare a variable named <em>openSeats</em>.<br>On the next line, store <u>12</u> in <em>openSeats</em>.</p>', '<p>Declare uma variável chamada <em>openSeats</em>.<br>Na linha seguinte, guarde <u>12</u> em <em>openSeats</em>.</p>'),
('integer-guest-count', '<p>Declare a variable named <em>guestCount</em> and store <u>3</u>.<br>On the next line, store <u>4</u> in <em>guestCount</em>.</p>', '<p>Declare uma variável chamada <em>guestCount</em> e guarde <u>3</u>.<br>Na linha seguinte, guarde <u>4</u> em <em>guestCount</em>.</p>'),
('integer-floor', '<p>Declare a variable named <em>floor</em> and store <u>-1</u>.<br>On the next line, store <u>2</u> in <em>floor</em>.</p>', '<p>Declare uma variável chamada <em>floor</em> e guarde <u>-1</u>.<br>Na linha seguinte, guarde <u>2</u> em <em>floor</em>.</p>'),
('integer-rows', '<p>Declare a variable named <em>rowCount</em> and store <u>10</u>.<br>Declare a variable named <em>columnCount</em> and store <u>4</u>.</p>', '<p>Declare uma variável chamada <em>rowCount</em> e guarde <u>10</u>.<br>Declare uma variável chamada <em>columnCount</em> e guarde <u>4</u>.</p>'),
('string-account-name', '<p>Declare a <strong>String</strong> named <em>accountName</em> and store <u>Acme</u>.</p>', '<p>Declare uma <strong>String</strong> chamada <em>accountName</em> e guarde <u>Acme</u>.</p>'),
('string-city', '<p>Declare a <strong>String</strong> named <em>city</em> and store <u>Austin</u>.</p>', '<p>Declare uma <strong>String</strong> chamada <em>city</em> e guarde <u>Austin</u>.</p>'),
('string-note', '<p>Declare a variable named <em>note</em> and store <u>Call tomorrow</u>.</p>', '<p>Declare uma variável chamada <em>note</em> e guarde <u>Call tomorrow</u>.</p>'),
('string-capitals', '<p>Declare a variable named <em>loud</em> and store <u>Hi</u>.<br>Declare a variable named <em>quiet</em> and store <u>hi</u>.</p>', '<p>Declare uma variável chamada <em>loud</em> e guarde <u>Hi</u>.<br>Declare uma variável chamada <em>quiet</em> e guarde <u>hi</u>.</p>'),
('string-blank', '<p>Declare a variable named <em>blank</em> and store <u>empty text</u>.</p>', '<p>Declare uma variável chamada <em>blank</em> e guarde <u>um texto vazio</u>.</p>'),
('string-missing', '<p>Declare a variable named <em>missing</em> and leave the value off.</p>', '<p>Declare uma variável chamada <em>missing</em> e deixe o valor de fora.</p>'),
('string-apostrophe', '<p>Declare a variable named <em>contactName</em> and store <u>O''Brien</u>.</p>', '<p>Declare uma variável chamada <em>contactName</em> e guarde <u>O''Brien</u>.</p>'),
('string-nickname', '<p>Declare a variable named <em>nickname</em>.<br>On the next line, store <u>Ace</u> in <em>nickname</em>.</p>', '<p>Declare uma variável chamada <em>nickname</em>.<br>Na linha seguinte, guarde <u>Ace</u> em <em>nickname</em>.</p>'),
('string-status', '<p>Declare a variable named <em>status</em> and store <u>Open</u>.<br>On the next line, store <u>Closed</u> in <em>status</em>.</p>', '<p>Declare uma variável chamada <em>status</em> e guarde <u>Open</u>.<br>Na linha seguinte, guarde <u>Closed</u> em <em>status</em>.</p>'),
('string-names', '<p>Declare a variable named <em>firstName</em> and store <u>Ana</u>.<br>Declare a variable named <em>lastName</em> and store <u>Silva</u>.</p>', '<p>Declare uma variável chamada <em>firstName</em> e guarde <u>Ana</u>.<br>Declare uma variável chamada <em>lastName</em> e guarde <u>Silva</u>.</p>'),
('boolean-is-active', '<p>Declare a <strong>Boolean</strong> named <em>isActive</em> and store <u>true</u>.</p>', '<p>Declare um <strong>Boolean</strong> chamado <em>isActive</em> e guarde <u>true</u>.</p>'),
('boolean-has-discount', '<p>Declare a <strong>Boolean</strong> named <em>hasDiscount</em> and store <u>false</u>.</p>', '<p>Declare um <strong>Boolean</strong> chamado <em>hasDiscount</em> e guarde <u>false</u>.</p>'),
('boolean-can-edit', '<p>Declare a variable named <em>canEdit</em> and store <u>true</u>.</p>', '<p>Declare uma variável chamada <em>canEdit</em> e guarde <u>true</u>.</p>'),
('boolean-is-converted', '<p>Declare a variable named <em>isConverted</em> and store <u>false</u>.</p>', '<p>Declare uma variável chamada <em>isConverted</em> e guarde <u>false</u>.</p>'),
('boolean-is-ready', '<p>Declare a variable named <em>isReady</em> and leave the value off.</p>', '<p>Declare uma variável chamada <em>isReady</em> e deixe o valor de fora.</p>'),
('boolean-is-won', '<p>Declare a variable named <em>isWon</em>.<br>On the next line, store <u>true</u> in <em>isWon</em>.</p>', '<p>Declare uma variável chamada <em>isWon</em>.<br>Na linha seguinte, guarde <u>true</u> em <em>isWon</em>.</p>'),
('boolean-is-open', '<p>Declare a variable named <em>isOpen</em> and store <u>true</u>.<br>On the next line, store <u>false</u> in <em>isOpen</em>.</p>', '<p>Declare uma variável chamada <em>isOpen</em> e guarde <u>true</u>.<br>Na linha seguinte, guarde <u>false</u> em <em>isOpen</em>.</p>'),
('boolean-is-customer', '<p>Declare a variable named <em>isCustomer</em> and store <u>false</u>.<br>On the next line, store <u>true</u> in <em>isCustomer</em>.</p>', '<p>Declare uma variável chamada <em>isCustomer</em> e guarde <u>false</u>.<br>Na linha seguinte, guarde <u>true</u> em <em>isCustomer</em>.</p>'),
('boolean-phone-email', '<p>Declare a variable named <em>hasPhone</em> and store <u>true</u>.<br>Declare a variable named <em>hasEmail</em> and store <u>false</u>.</p>', '<p>Declare uma variável chamada <em>hasPhone</em> e guarde <u>true</u>.<br>Declare uma variável chamada <em>hasEmail</em> e guarde <u>false</u>.</p>'),
('boolean-is-blocked', '<p>Declare a variable named <em>isBlocked</em>.<br>On the next line, store <u>false</u> in <em>isBlocked</em>.</p>', '<p>Declare uma variável chamada <em>isBlocked</em>.<br>Na linha seguinte, guarde <u>false</u> em <em>isBlocked</em>.</p>'),
('decimal-amount', '<p>Declare a <strong>Decimal</strong> named <em>amount</em> and store <u>19.99</u>.</p>', '<p>Declare um <strong>Decimal</strong> chamado <em>amount</em> e guarde <u>19.99</u>.</p>'),
('decimal-discount', '<p>Declare a <strong>Decimal</strong> named <em>discount</em> and store <u>0.5</u>.</p>', '<p>Declare um <strong>Decimal</strong> chamado <em>discount</em> e guarde <u>0.5</u>.</p>'),
('decimal-tax-rate', '<p>Declare a variable named <em>taxRate</em> and store <u>0.08</u>.</p>', '<p>Declare uma variável chamada <em>taxRate</em> e guarde <u>0.08</u>.</p>'),
('decimal-adjustment', '<p>Declare a variable named <em>adjustment</em> and store <u>-3.25</u>.</p>', '<p>Declare uma variável chamada <em>adjustment</em> e guarde <u>-3.25</u>.</p>'),
('decimal-zero', '<p>Declare a variable named <em>zero</em> and store <u>0.0</u>.</p>', '<p>Declare uma variável chamada <em>zero</em> e guarde <u>0.0</u>.</p>'),
('decimal-missing', '<p>Declare a variable named <em>missing</em> and leave the value off.</p>', '<p>Declare uma variável chamada <em>missing</em> e deixe o valor de fora.</p>'),
('decimal-price', '<p>Declare a variable named <em>price</em>.<br>On the next line, store <u>12.5</u> in <em>price</em>.</p>', '<p>Declare uma variável chamada <em>price</em>.<br>Na linha seguinte, guarde <u>12.5</u> em <em>price</em>.</p>'),
('decimal-fee', '<p>Declare a variable named <em>fee</em> and store <u>10.5</u>.<br>On the next line, store <u>8.75</u> in <em>fee</em>.</p>', '<p>Declare uma variável chamada <em>fee</em> e guarde <u>10.5</u>.<br>Na linha seguinte, guarde <u>8.75</u> em <em>fee</em>.</p>'),
('decimal-balance', '<p>Declare a variable named <em>balance</em> and store <u>-15.5</u>.<br>On the next line, store <u>0.0</u> in <em>balance</em>.</p>', '<p>Declare uma variável chamada <em>balance</em> e guarde <u>-15.5</u>.<br>Na linha seguinte, guarde <u>0.0</u> em <em>balance</em>.</p>'),
('decimal-unit-shipping', '<p>Declare a variable named <em>unitPrice</em> and store <u>10.0</u>.<br>Declare a variable named <em>shipping</em> and store <u>4.5</u>.</p>', '<p>Declare uma variável chamada <em>unitPrice</em> e guarde <u>10.0</u>.<br>Declare uma variável chamada <em>shipping</em> e guarde <u>4.5</u>.</p>'),
('date-close-date', '<p>Declare a <strong>Date</strong> named <em>closeDate</em> and store <u>15 March 2026</u>.</p>', '<p>Declare uma <strong>Date</strong> chamada <em>closeDate</em> e guarde <u>15 de março de 2026</u>.</p>'),
('date-start', '<p>Declare a <strong>Date</strong> named <em>startDate</em> and store <u>1 January 2026</u>.</p>', '<p>Declare uma <strong>Date</strong> chamada <em>startDate</em> e guarde <u>1 de janeiro de 2026</u>.</p>'),
('date-holiday', '<p>Declare a variable named <em>holiday</em> and store <u>4 July 2026</u>.</p>', '<p>Declare uma variável chamada <em>holiday</em> e guarde <u>4 de julho de 2026</u>.</p>'),
('date-end', '<p>Declare a variable named <em>endDate</em> and store <u>31 December 2026</u>.</p>', '<p>Declare uma variável chamada <em>endDate</em> e guarde <u>31 de dezembro de 2026</u>.</p>'),
('date-fiscal-start', '<p>Declare a variable named <em>fiscalStart</em> and store <u>28 February 2026</u>.</p>', '<p>Declare uma variável chamada <em>fiscalStart</em> e guarde <u>28 de fevereiro de 2026</u>.</p>'),
('date-due', '<p>Declare a variable named <em>dueDate</em> and leave the value off.</p>', '<p>Declare uma variável chamada <em>dueDate</em> e deixe o valor de fora.</p>'),
('date-today', '<p>Declare a variable named <em>today</em> and store <u>the day this code runs</u>.</p>', '<p>Declare uma variável chamada <em>today</em> e guarde <u>o dia em que este código roda</u>.</p>'),
('date-launch', '<p>Declare a variable named <em>launchDate</em>.<br>On the next line, store <u>1 June 2026</u> in <em>launchDate</em>.</p>', '<p>Declare uma variável chamada <em>launchDate</em>.<br>Na linha seguinte, guarde <u>1 de junho de 2026</u> em <em>launchDate</em>.</p>'),
('date-review', '<p>Declare a variable named <em>reviewDate</em> and store <u>15 March 2026</u>.<br>On the next line, store <u>16 March 2026</u> in <em>reviewDate</em>.</p>', '<p>Declare uma variável chamada <em>reviewDate</em> e guarde <u>15 de março de 2026</u>.<br>Na linha seguinte, guarde <u>16 de março de 2026</u> em <em>reviewDate</em>.</p>'),
('date-window', '<p>Declare a variable named <em>kickoff</em> and store <u>1 April 2026</u>.<br>Declare a variable named <em>deadline</em> and store <u>30 April 2026</u>.</p>', '<p>Declare uma variável chamada <em>kickoff</em> e guarde <u>1 de abril de 2026</u>.<br>Declare uma variável chamada <em>deadline</em> e guarde <u>30 de abril de 2026</u>.</p>'),
('concatenation-greeting', '<p>Declare a <strong>String</strong> named <em>hello</em> and store <u>Hello</u>.<br>Declare a <strong>String</strong> named <em>name</em> and store <u>Ana</u>.<br>Then declare a <strong>String</strong> named <em>greeting</em> and store <u>Hello Ana</u> by joining <em>hello</em>, <u>a space</u>, and <em>name</em>.</p>', '<p>Declare uma <strong>String</strong> chamada <em>hello</em> e guarde <u>Hello</u>.<br>Declare uma <strong>String</strong> chamada <em>name</em> e guarde <u>Ana</u>.<br>Depois declare uma <strong>String</strong> chamada <em>greeting</em> e guarde <u>Hello Ana</u>, juntando <em>hello</em>, <u>um espaço</u> e <em>name</em>.</p>'),
('concatenation-welcome', '<p>Declare a <strong>String</strong> named <em>welcome</em> and store <u>Hello Ana</u> by joining the text <u>Hello</u>, <u>a space</u>, and the text <u>Ana</u>.</p>', '<p>Declare uma <strong>String</strong> chamada <em>welcome</em> e guarde <u>Hello Ana</u>, juntando o texto <u>Hello</u>, <u>um espaço</u> e o texto <u>Ana</u>.</p>'),
('concatenation-stuck', '<p>Declare a variable named <em>stuck</em> and store <u>HelloAna</u> by joining the text <u>Hello</u> and the text <u>Ana</u>, with no space.</p>', '<p>Declare uma variável chamada <em>stuck</em> e guarde <u>HelloAna</u>, juntando o texto <u>Hello</u> e o texto <u>Ana</u>, sem espaço.</p>'),
('concatenation-account-line', '<p>Declare a variable named <em>accountName</em> and store <u>Acme</u>.<br>Then declare a variable named <em>line</em> and store <u>Account: Acme</u> by joining <u>Account:</u> with <em>accountName</em>.</p>', '<p>Declare uma variável chamada <em>accountName</em> e guarde <u>Acme</u>.<br>Depois declare uma variável chamada <em>line</em> e guarde <u>Account: Acme</u>, juntando <u>Account:</u> com <em>accountName</em>.</p>'),
('concatenation-guests', '<p>Declare a variable named <em>guestCount</em> and store <u>6</u>.<br>Then declare a variable named <em>label</em> and store <u>Guests: 6</u> by joining <u>Guests:</u> with <em>guestCount</em>.</p>', '<p>Declare uma variável chamada <em>guestCount</em> e guarde <u>6</u>.<br>Depois declare uma variável chamada <em>label</em> e guarde <u>Guests: 6</u>, juntando <u>Guests:</u> com <em>guestCount</em>.</p>'),
('concatenation-active', '<p>Declare a variable named <em>isActive</em> and store <u>true</u>.<br>Then declare a variable named <em>statusLine</em> and store <u>Active: true</u> by joining <u>Active:</u> with <em>isActive</em>.</p>', '<p>Declare uma variável chamada <em>isActive</em> e guarde <u>true</u>.<br>Depois declare uma variável chamada <em>statusLine</em> e guarde <u>Active: true</u>, juntando <u>Active:</u> com <em>isActive</em>.</p>'),
('concatenation-discount', '<p>Declare a variable named <em>hasDiscount</em> and store <u>false</u>.<br>Then declare a variable named <em>discountLine</em> and store <u>Discount: false</u> by joining <u>Discount:</u> with <em>hasDiscount</em>.</p>', '<p>Declare uma variável chamada <em>hasDiscount</em> e guarde <u>false</u>.<br>Depois declare uma variável chamada <em>discountLine</em> e guarde <u>Discount: false</u>, juntando <u>Discount:</u> com <em>hasDiscount</em>.</p>'),
('concatenation-total', '<p>Declare a variable named <em>amount</em> and store <u>19.99</u>.<br>Then declare a variable named <em>totalLine</em> and store <u>Total: 19.99</u> by joining <u>Total:</u> with <em>amount</em>.</p>', '<p>Declare uma variável chamada <em>amount</em> e guarde <u>19.99</u>.<br>Depois declare uma variável chamada <em>totalLine</em> e guarde <u>Total: 19.99</u>, juntando <u>Total:</u> com <em>amount</em>.</p>'),
('concatenation-close', '<p>Declare a variable named <em>closeDate</em> and store <u>15 March 2026</u>.<br>Then declare a variable named <em>closeLine</em> and store the text for that day by joining <u>Closes:</u> with <em>closeDate</em>.</p>', '<p>Declare uma variável chamada <em>closeDate</em> e guarde <u>15 de março de 2026</u>.<br>Depois declare uma variável chamada <em>closeLine</em> e guarde o texto desse dia, juntando <u>Closes:</u> com <em>closeDate</em>.</p>'),
('concatenation-full-name', '<p>Declare a variable named <em>firstName</em> and store <u>Ana</u>.<br>Declare a variable named <em>lastName</em> and store <u>Silva</u>.<br>Then declare a variable named <em>fullName</em> and store <u>Ana Silva</u> by joining <em>firstName</em>, <u>a space</u>, and <em>lastName</em>.</p>', '<p>Declare uma variável chamada <em>firstName</em> e guarde <u>Ana</u>.<br>Declare uma variável chamada <em>lastName</em> e guarde <u>Silva</u>.<br>Depois declare uma variável chamada <em>fullName</em> e guarde <u>Ana Silva</u>, juntando <em>firstName</em>, <u>um espaço</u> e <em>lastName</em>.</p>'),
('mixed-seat-label', '<p>Declare an <strong>Integer</strong> named <em>seatCount</em> and store <u>3</u>.<br>Then declare a <strong>String</strong> named <em>label</em> and store <u>Seats: 3</u> by joining <u>Seats:</u> with <em>seatCount</em>.</p>', '<p>Declare um <strong>Integer</strong> chamado <em>seatCount</em> e guarde <u>3</u>.<br>Depois declare uma <strong>String</strong> chamada <em>label</em> e guarde <u>Seats: 3</u>, juntando <u>Seats:</u> com <em>seatCount</em>.</p>'),
('mixed-ticket-count', '<p>Declare an <strong>Integer</strong> named <em>ticketCount</em> and store <u>8</u>.</p>', '<p>Declare um <strong>Integer</strong> chamado <em>ticketCount</em> e guarde <u>8</u>.</p>'),
('mixed-subject', '<p>Declare a <strong>String</strong> named <em>subject</em> and store <u>Follow up</u>.</p>', '<p>Declare uma <strong>String</strong> chamada <em>subject</em> e guarde <u>Follow up</u>.</p>'),
('mixed-is-paid', '<p>Declare a <strong>Boolean</strong> named <em>isPaid</em> and store <u>true</u>.</p>', '<p>Declare um <strong>Boolean</strong> chamado <em>isPaid</em> e guarde <u>true</u>.</p>'),
('mixed-price', '<p>Declare a <strong>Decimal</strong> named <em>price</em> and store <u>24.5</u>.</p>', '<p>Declare um <strong>Decimal</strong> chamado <em>price</em> e guarde <u>24.5</u>.</p>'),
('mixed-meeting', '<p>Declare a <strong>Date</strong> named <em>meetingDate</em> and store <u>2 May 2026</u>.</p>', '<p>Declare uma <strong>Date</strong> chamada <em>meetingDate</em> e guarde <u>2 de maio de 2026</u>.</p>'),
('mixed-place', '<p>Declare a <strong>String</strong> named <em>city</em> and store <u>Austin</u>.<br>Declare a <strong>String</strong> named <em>region</em> and store <u>TX</u>.<br>Then declare a <strong>String</strong> named <em>place</em> and store <u>Austin TX</u> by joining <em>city</em>, <u>a space</u>, and <em>region</em>.</p>', '<p>Declare uma <strong>String</strong> chamada <em>city</em> e guarde <u>Austin</u>.<br>Declare uma <strong>String</strong> chamada <em>region</em> e guarde <u>TX</u>.<br>Depois declare uma <strong>String</strong> chamada <em>place</em> e guarde <u>Austin TX</u>, juntando <em>city</em>, <u>um espaço</u> e <em>region</em>.</p>'),
('mixed-queue', '<p>Declare an <strong>Integer</strong> named <em>queueSize</em> and store <u>0</u>.</p>', '<p>Declare um <strong>Integer</strong> chamado <em>queueSize</em> e guarde <u>0</u>.</p>'),
('mixed-code-text', '<p>Declare a <strong>String</strong> named <em>codeText</em> and store the text <u>42</u>.</p>', '<p>Declare uma <strong>String</strong> chamada <em>codeText</em> e guarde o texto <u>42</u>.</p>'),
('mixed-is-closed', '<p>Declare a <strong>Boolean</strong> named <em>isClosed</em> and store <u>false</u>.</p>', '<p>Declare um <strong>Boolean</strong> chamado <em>isClosed</em> e guarde <u>false</u>.</p>'),
('mixed-portion', '<p>Declare a variable named <em>portion</em> and store <u>0.25</u>.</p>', '<p>Declare uma variável chamada <em>portion</em> e guarde <u>0.25</u>.</p>'),
('mixed-holiday', '<p>Declare a variable named <em>holidayDate</em> and store <u>9 September 2026</u>.</p>', '<p>Declare uma variável chamada <em>holidayDate</em> e guarde <u>9 de setembro de 2026</u>.</p>'),
('mixed-badge', '<p>Declare a variable named <em>prefix</em> and store <u>SF</u>.<br>Declare a variable named <em>code</em> and store the text <u>100</u>.<br>Then declare a variable named <em>badge</em> and store <u>SF100</u> by joining <em>prefix</em> and <em>code</em>, with no space.</p>', '<p>Declare uma variável chamada <em>prefix</em> e guarde <u>SF</u>.<br>Declare uma variável chamada <em>code</em> e guarde o texto <u>100</u>.<br>Depois declare uma variável chamada <em>badge</em> e guarde <u>SF100</u>, juntando <em>prefix</em> e <em>code</em>, sem espaço.</p>'),
('mixed-floor', '<p>Declare a variable named <em>floorNumber</em> and store <u>-3</u>.</p>', '<p>Declare uma variável chamada <em>floorNumber</em> e guarde <u>-3</u>.</p>'),
('mixed-yes-code', '<p>Declare a variable named <em>answer</em> and store <u>Yes</u>.<br>Declare a variable named <em>code</em> and store <u>yes</u>.</p>', '<p>Declare uma variável chamada <em>answer</em> e guarde <u>Yes</u>.<br>Declare uma variável chamada <em>code</em> e guarde <u>yes</u>.</p>'),
('mixed-can-view', '<p>Declare a variable named <em>canView</em> and store <u>true</u>, not the text <u>true</u>.</p>', '<p>Declare uma variável chamada <em>canView</em> e guarde <u>true</u>, não o texto <u>true</u>.</p>'),
('mixed-offset', '<p>Declare a variable named <em>offset</em> and store <u>-1.5</u>.</p>', '<p>Declare uma variável chamada <em>offset</em> e guarde <u>-1.5</u>.</p>'),
('mixed-run-date', '<p>Declare a variable named <em>runDate</em> and store <u>the day this code runs</u>.</p>', '<p>Declare uma variável chamada <em>runDate</em> e guarde <u>o dia em que este código roda</u>.</p>'),
('mixed-rooms', '<p>Declare a variable named <em>roomCount</em> and store <u>12</u>.<br>Then declare a variable named <em>line</em> and store <u>Rooms: 12</u> by joining <u>Rooms:</u> with <em>roomCount</em>.</p>', '<p>Declare uma variável chamada <em>roomCount</em> e guarde <u>12</u>.<br>Depois declare uma variável chamada <em>line</em> e guarde <u>Rooms: 12</u>, juntando <u>Rooms:</u> com <em>roomCount</em>.</p>'),
('mixed-attendees', '<p>Declare a variable named <em>attendeeCount</em> and store <u>2400</u>.</p>', '<p>Declare uma variável chamada <em>attendeeCount</em> e guarde <u>2400</u>.</p>'),
('mixed-tag', '<p>Declare a variable named <em>tag</em> and store <u>empty text</u>.</p>', '<p>Declare uma variável chamada <em>tag</em> e guarde <u>um texto vazio</u>.</p>'),
('mixed-is-synced', '<p>Declare a variable named <em>isSynced</em> and leave the value off.</p>', '<p>Declare uma variável chamada <em>isSynced</em> e deixe o valor de fora.</p>'),
('mixed-balance-due', '<p>Declare a variable named <em>balanceDue</em> and store <u>0.0</u>.</p>', '<p>Declare uma variável chamada <em>balanceDue</em> e guarde <u>0.0</u>.</p>'),
('mixed-hold', '<p>Declare a variable named <em>holdDate</em> and leave the value off.</p>', '<p>Declare uma variável chamada <em>holdDate</em> e deixe o valor de fora.</p>'),
('mixed-paid-line', '<p>Declare a variable named <em>paidFlag</em> and store <u>false</u>.<br>Then declare a variable named <em>paidLine</em> and store <u>Paid: false</u> by joining <u>Paid:</u> with <em>paidFlag</em>.</p>', '<p>Declare uma variável chamada <em>paidFlag</em> e guarde <u>false</u>.<br>Depois declare uma variável chamada <em>paidLine</em> e guarde <u>Paid: false</u>, juntando <u>Paid:</u> com <em>paidFlag</em>.</p>'),
('mixed-spare', '<p>Declare a variable named <em>spare</em> and leave the value off.</p>', '<p>Declare uma variável chamada <em>spare</em> e deixe o valor de fora.</p>'),
('mixed-reminder', '<p>Declare a variable named <em>reminder</em> and leave the value off.</p>', '<p>Declare uma variável chamada <em>reminder</em> e deixe o valor de fora.</p>'),
('mixed-is-approved', '<p>Declare a variable named <em>isApproved</em>.<br>On the next line, store <u>true</u> in <em>isApproved</em>.</p>', '<p>Declare uma variável chamada <em>isApproved</em>.<br>Na linha seguinte, guarde <u>true</u> em <em>isApproved</em>.</p>'),
('mixed-credit', '<p>Declare a variable named <em>credit</em> and leave the value off.</p>', '<p>Declare uma variável chamada <em>credit</em> e deixe o valor de fora.</p>'),
('mixed-ship', '<p>Declare a variable named <em>shipDate</em>.<br>On the next line, store <u>20 August 2026</u> in <em>shipDate</em>.</p>', '<p>Declare uma variável chamada <em>shipDate</em>.<br>Na linha seguinte, guarde <u>20 de agosto de 2026</u> em <em>shipDate</em>.</p>'),
('mixed-price-line', '<p>Declare a variable named <em>unitPrice</em> and store <u>8.5</u>.<br>Then declare a variable named <em>priceLine</em> and store <u>Price: 8.5</u> by joining <u>Price:</u> with <em>unitPrice</em>.</p>', '<p>Declare uma variável chamada <em>unitPrice</em> e guarde <u>8.5</u>.<br>Depois declare uma variável chamada <em>priceLine</em> e guarde <u>Price: 8.5</u>, juntando <u>Price:</u> com <em>unitPrice</em>.</p>'),
('mixed-attempts', '<p>Declare a variable named <em>attempts</em> and store <u>1</u>.<br>On the next line, store <u>5</u> in <em>attempts</em>.</p>', '<p>Declare uma variável chamada <em>attempts</em> e guarde <u>1</u>.<br>Na linha seguinte, guarde <u>5</u> em <em>attempts</em>.</p>'),
('mixed-city', '<p>Declare a variable named <em>city</em>.<br>On the next line, store <u>Denver</u> in <em>city</em>.</p>', '<p>Declare uma variável chamada <em>city</em>.<br>Na linha seguinte, guarde <u>Denver</u> em <em>city</em>.</p>'),
('mixed-is-draft', '<p>Declare a variable named <em>isDraft</em> and store <u>true</u>.<br>On the next line, store <u>false</u> in <em>isDraft</em>.</p>', '<p>Declare uma variável chamada <em>isDraft</em> e guarde <u>true</u>.<br>Na linha seguinte, guarde <u>false</u> em <em>isDraft</em>.</p>'),
('mixed-cost', '<p>Declare a variable named <em>cost</em>.<br>On the next line, store <u>7.25</u> in <em>cost</em>.</p>', '<p>Declare uma variável chamada <em>cost</em>.<br>Na linha seguinte, guarde <u>7.25</u> em <em>cost</em>.</p>'),
('mixed-event', '<p>Declare a variable named <em>eventDate</em> and store <u>1 May 2026</u>.<br>On the next line, store <u>2 May 2026</u> in <em>eventDate</em>.</p>', '<p>Declare uma variável chamada <em>eventDate</em> e guarde <u>1 de maio de 2026</u>.<br>Na linha seguinte, guarde <u>2 de maio de 2026</u> em <em>eventDate</em>.</p>'),
('mixed-starts', '<p>Declare a variable named <em>startDate</em> and store <u>1 June 2026</u>.<br>Then declare a variable named <em>startLine</em> and store the text for that day by joining <u>Starts:</u> with <em>startDate</em>.</p>', '<p>Declare uma variável chamada <em>startDate</em> e guarde <u>1 de junho de 2026</u>.<br>Depois declare uma variável chamada <em>startLine</em> e guarde o texto desse dia, juntando <u>Starts:</u> com <em>startDate</em>.</p>'),
('mixed-room', '<p>Declare a variable named <em>roomNumber</em>.<br>On the next line, store <u>14</u> in <em>roomNumber</em>.</p>', '<p>Declare uma variável chamada <em>roomNumber</em>.<br>Na linha seguinte, guarde <u>14</u> em <em>roomNumber</em>.</p>'),
('mixed-owner', '<p>Declare a variable named <em>ownerName</em> and store <u>O''Neil</u>.</p>', '<p>Declare uma variável chamada <em>ownerName</em> e guarde <u>O''Neil</u>.</p>'),
('mixed-is-member', '<p>Declare a variable named <em>isMember</em> and store <u>false</u>.<br>On the next line, store <u>true</u> in <em>isMember</em>.</p>', '<p>Declare uma variável chamada <em>isMember</em> e guarde <u>false</u>.<br>Na linha seguinte, guarde <u>true</u> em <em>isMember</em>.</p>'),
('mixed-list-price', '<p>Declare a variable named <em>listPrice</em> and store <u>9.99</u>.<br>On the next line, store <u>7.5</u> in <em>listPrice</em>.</p>', '<p>Declare uma variável chamada <em>listPrice</em> e guarde <u>9.99</u>.<br>Na linha seguinte, guarde <u>7.5</u> em <em>listPrice</em>.</p>'),
('mixed-year-end', '<p>Declare a variable named <em>yearEnd</em> and store <u>31 December 2027</u>.</p>', '<p>Declare uma variável chamada <em>yearEnd</em> e guarde <u>31 de dezembro de 2027</u>.</p>'),
('mixed-leo', '<p>Declare a variable named <em>firstName</em> and store <u>Leo</u>.<br>Declare a variable named <em>lastName</em> and store <u>Costa</u>.<br>Then declare a variable named <em>fullName</em> and store <u>Leo Costa</u> by joining <em>firstName</em>, <u>a space</u>, and <em>lastName</em>.</p>', '<p>Declare uma variável chamada <em>firstName</em> e guarde <u>Leo</u>.<br>Declare uma variável chamada <em>lastName</em> e guarde <u>Costa</u>.<br>Depois declare uma variável chamada <em>fullName</em> e guarde <u>Leo Costa</u>, juntando <em>firstName</em>, <u>um espaço</u> e <em>lastName</em>.</p>'),
('mixed-party', '<p>Declare a variable named <em>adultCount</em> and store <u>2</u>.<br>Declare a variable named <em>childCount</em> and store <u>1</u>.</p>', '<p>Declare uma variável chamada <em>adultCount</em> e guarde <u>2</u>.<br>Declare uma variável chamada <em>childCount</em> e guarde <u>1</u>.</p>'),
('mixed-stage', '<p>Declare a variable named <em>stage</em> and store <u>New</u>.<br>On the next line, store <u>Working</u> in <em>stage</em>.</p>', '<p>Declare uma variável chamada <em>stage</em> e guarde <u>New</u>.<br>Na linha seguinte, guarde <u>Working</u> em <em>stage</em>.</p>'),
('mixed-address', '<p>Declare a variable named <em>hasStreet</em> and store <u>true</u>.<br>Declare a variable named <em>hasZip</em> and store <u>false</u>.</p>', '<p>Declare uma variável chamada <em>hasStreet</em> e guarde <u>true</u>.<br>Declare uma variável chamada <em>hasZip</em> e guarde <u>false</u>.</p>'),
('mixed-tax-tip', '<p>Declare a variable named <em>tax</em> and store <u>1.5</u>.<br>Declare a variable named <em>tip</em> and store <u>2.0</u>.</p>', '<p>Declare uma variável chamada <em>tax</em> e guarde <u>1.5</u>.<br>Declare uma variável chamada <em>tip</em> e guarde <u>2.0</u>.</p>'),
('mixed-window', '<p>Declare a variable named <em>openDate</em> and store <u>1 March 2026</u>.<br>Declare a variable named <em>closeOut</em> and store <u>31 March 2026</u>.</p>', '<p>Declare uma variável chamada <em>openDate</em> e guarde <u>1 de março de 2026</u>.<br>Declare uma variável chamada <em>closeOut</em> e guarde <u>31 de março de 2026</u>.</p>'),
('mixed-rush', '<p>Declare a variable named <em>quantity</em> and store the number <u>10</u>, not the text <u>10</u>.<br>Declare a variable named <em>isTaxable</em> and store <u>true</u>.<br>Declare a variable named <em>note</em> and store <u>Rush</u>.</p>', '<p>Declare uma variável chamada <em>quantity</em> e guarde o número <u>10</u>, não o texto <u>10</u>.<br>Declare uma variável chamada <em>isTaxable</em> e guarde <u>true</u>.<br>Declare uma variável chamada <em>note</em> e guarde <u>Rush</u>.</p>'),
('mixed-summary', '<p>Declare a variable named <em>guestCount</em> and store <u>4</u>.<br>Declare a variable named <em>fee</em> and store <u>12.5</u>.<br>Then declare a variable named <em>summary</em> and store <u>Guests: 4 Fee: 12.5</u> by joining the text <u>Guests: </u>, <em>guestCount</em>, the text <u>Fee: </u>, and <em>fee</em>.</p>', '<p>Declare uma variável chamada <em>guestCount</em> e guarde <u>4</u>.<br>Declare uma variável chamada <em>fee</em> e guarde <u>12.5</u>.<br>Depois declare uma variável chamada <em>summary</em> e guarde <u>Guests: 4 Fee: 12.5</u>, juntando o texto <u>Guests: </u>, <em>guestCount</em>, o texto <u>Fee: </u> e <em>fee</em>.</p>');

insert into public.hidden_tests (id, exercise_id, sort_order, check_apex, message_en, message_pt_br, preview_code)
values
('integer-seat-count-check', 'integer-seat-count', 0, 'if (seatCount != 3) {
    System.assert(false);
}', 'seatCount needs to be an Integer with the value 3.', 'seatCount precisa ser um Integer com o valor 3.', 'Integer seatCount = 3;'),
('integer-capacity-check', 'integer-capacity', 0, 'if (capacity != 100) {
    System.assert(false);
}', 'capacity needs to be an Integer with the value 100.', 'capacity precisa ser um Integer com o valor 100.', 'Integer capacity = 100;'),
('integer-empty-seats-check', 'integer-empty-seats', 0, 'if (emptySeats != 0) {
    System.assert(false);
}', 'emptySeats needs to be an Integer with the value 0.', 'emptySeats precisa ser um Integer com o valor 0.', 'Integer emptySeats = 0;'),
('integer-temperature-check', 'integer-temperature', 0, 'if (temperature != -2) {
    System.assert(false);
}', 'temperature needs to be an Integer with the value -2.', 'temperature precisa ser um Integer com o valor -2.', 'Integer temperature = -2;'),
('integer-headcount-check', 'integer-headcount', 0, 'if (headcount != 1500) {
    System.assert(false);
}', 'headcount needs to be an Integer with the value 1500.', 'headcount precisa ser um Integer com o valor 1500.', 'Integer headcount = 1500;'),
('integer-missing-check', 'integer-missing', 0, 'if (missing != null) {
    System.assert(false);
}', 'missing needs to be an Integer with no value stored.', 'missing precisa ser um Integer sem valor guardado.', 'Integer missing;'),
('integer-open-seats-check', 'integer-open-seats', 0, 'if (openSeats != 12) {
    System.assert(false);
}', 'openSeats needs to be an Integer with the value 12.', 'openSeats precisa ser um Integer com o valor 12.', 'Integer openSeats;
openSeats = 12;'),
('integer-guest-count-check', 'integer-guest-count', 0, 'if (guestCount != 4) {
    System.assert(false);
}', 'guestCount needs to be an Integer with the value 4.', 'guestCount precisa ser um Integer com o valor 4.', 'Integer guestCount = 3;
guestCount = 4;'),
('integer-floor-check', 'integer-floor', 0, 'if (floor != 2) {
    System.assert(false);
}', 'floor needs to be an Integer with the value 2.', 'floor precisa ser um Integer com o valor 2.', 'Integer floor = -1;
floor = 2;'),
('integer-rows-row-count', 'integer-rows', 0, 'if (rowCount != 10) {
    System.assert(false);
}', 'rowCount needs to be an Integer with the value 10.', 'rowCount precisa ser um Integer com o valor 10.', 'Integer rowCount = 10;
Integer columnCount = 4;'),
('integer-rows-column-count', 'integer-rows', 1, 'if (columnCount != 4) {
    System.assert(false);
}', 'columnCount needs to be an Integer with the value 4.', 'columnCount precisa ser um Integer com o valor 4.', 'Integer rowCount = 10;
Integer columnCount = 4;'),
('string-account-name-check', 'string-account-name', 0, 'if (accountName != ''Acme'') {
    System.assert(false);
}', 'accountName needs to be a String with the value Acme.', 'accountName precisa ser uma String com o valor Acme.', 'String accountName = ''Acme'';'),
('string-city-check', 'string-city', 0, 'if (city != ''Austin'') {
    System.assert(false);
}', 'city needs to be a String with the value Austin.', 'city precisa ser uma String com o valor Austin.', 'String city = ''Austin'';'),
('string-note-check', 'string-note', 0, 'if (note != ''Call tomorrow'') {
    System.assert(false);
}', 'note needs to be a String with the value Call tomorrow.', 'note precisa ser uma String com o valor Call tomorrow.', 'String note = ''Call tomorrow'';'),
('string-capitals-loud', 'string-capitals', 0, 'if (loud != ''Hi'') {
    System.assert(false);
}', 'loud needs to be a String with the value Hi.', 'loud precisa ser uma String com o valor Hi.', 'String loud = ''Hi'';
String quiet = ''hi'';'),
('string-capitals-quiet', 'string-capitals', 1, 'if (quiet != ''hi'') {
    System.assert(false);
}', 'quiet needs to be a String with the value hi.', 'quiet precisa ser uma String com o valor hi.', 'String loud = ''Hi'';
String quiet = ''hi'';'),
('string-blank-check', 'string-blank', 0, 'if (blank != '''') {
    System.assert(false);
}', 'blank needs to be a String with no characters.', 'blank precisa ser uma String sem nenhum caractere.', 'String blank = '''';'),
('string-missing-check', 'string-missing', 0, 'if (missing != null) {
    System.assert(false);
}', 'missing needs to be a String with no value stored.', 'missing precisa ser uma String sem valor guardado.', 'String missing;'),
('string-apostrophe-check', 'string-apostrophe', 0, 'if (contactName != ''O\''Brien'') {
    System.assert(false);
}', 'contactName needs to be a String with the value O''Brien.', 'contactName precisa ser uma String com o valor O''Brien.', 'String contactName = ''O\''Brien'';'),
('string-nickname-check', 'string-nickname', 0, 'if (nickname != ''Ace'') {
    System.assert(false);
}', 'nickname needs to be a String with the value Ace.', 'nickname precisa ser uma String com o valor Ace.', 'String nickname;
nickname = ''Ace'';'),
('string-status-check', 'string-status', 0, 'if (status != ''Closed'') {
    System.assert(false);
}', 'status needs to be a String with the value Closed.', 'status precisa ser uma String com o valor Closed.', 'String status = ''Open'';
status = ''Closed'';'),
('string-names-first', 'string-names', 0, 'if (firstName != ''Ana'') {
    System.assert(false);
}', 'firstName needs to be a String with the value Ana.', 'firstName precisa ser uma String com o valor Ana.', 'String firstName = ''Ana'';
String lastName = ''Silva'';'),
('string-names-last', 'string-names', 1, 'if (lastName != ''Silva'') {
    System.assert(false);
}', 'lastName needs to be a String with the value Silva.', 'lastName precisa ser uma String com o valor Silva.', 'String firstName = ''Ana'';
String lastName = ''Silva'';'),
('boolean-is-active-check', 'boolean-is-active', 0, 'if (isActive != true) {
    System.assert(false);
}', 'isActive needs to be a Boolean with the value true.', 'isActive precisa ser um Boolean com o valor true.', 'Boolean isActive = true;'),
('boolean-has-discount-check', 'boolean-has-discount', 0, 'if (hasDiscount != false) {
    System.assert(false);
}', 'hasDiscount needs to be a Boolean with the value false.', 'hasDiscount precisa ser um Boolean com o valor false.', 'Boolean hasDiscount = false;'),
('boolean-can-edit-check', 'boolean-can-edit', 0, 'if (canEdit != true) {
    System.assert(false);
}', 'canEdit needs to be a Boolean with the value true.', 'canEdit precisa ser um Boolean com o valor true.', 'Boolean canEdit = true;'),
('boolean-is-converted-check', 'boolean-is-converted', 0, 'if (isConverted != false) {
    System.assert(false);
}', 'isConverted needs to be a Boolean with the value false.', 'isConverted precisa ser um Boolean com o valor false.', 'Boolean isConverted = false;'),
('boolean-is-ready-check', 'boolean-is-ready', 0, 'if (isReady != null) {
    System.assert(false);
}', 'isReady needs to be a Boolean with no value stored.', 'isReady precisa ser um Boolean sem valor guardado.', 'Boolean isReady;'),
('boolean-is-won-check', 'boolean-is-won', 0, 'if (isWon != true) {
    System.assert(false);
}', 'isWon needs to be a Boolean with the value true.', 'isWon precisa ser um Boolean com o valor true.', 'Boolean isWon;
isWon = true;'),
('boolean-is-open-check', 'boolean-is-open', 0, 'if (isOpen != false) {
    System.assert(false);
}', 'isOpen needs to be a Boolean with the value false.', 'isOpen precisa ser um Boolean com o valor false.', 'Boolean isOpen = true;
isOpen = false;'),
('boolean-is-customer-check', 'boolean-is-customer', 0, 'if (isCustomer != true) {
    System.assert(false);
}', 'isCustomer needs to be a Boolean with the value true.', 'isCustomer precisa ser um Boolean com o valor true.', 'Boolean isCustomer = false;
isCustomer = true;'),
('boolean-phone-email-phone', 'boolean-phone-email', 0, 'if (hasPhone != true) {
    System.assert(false);
}', 'hasPhone needs to be a Boolean with the value true.', 'hasPhone precisa ser um Boolean com o valor true.', 'Boolean hasPhone = true;
Boolean hasEmail = false;'),
('boolean-phone-email-email', 'boolean-phone-email', 1, 'if (hasEmail != false) {
    System.assert(false);
}', 'hasEmail needs to be a Boolean with the value false.', 'hasEmail precisa ser um Boolean com o valor false.', 'Boolean hasPhone = true;
Boolean hasEmail = false;'),
('boolean-is-blocked-check', 'boolean-is-blocked', 0, 'if (isBlocked != false) {
    System.assert(false);
}', 'isBlocked needs to be a Boolean with the value false.', 'isBlocked precisa ser um Boolean com o valor false.', 'Boolean isBlocked;
isBlocked = false;'),
('decimal-amount-check', 'decimal-amount', 0, 'if (amount != 19.99) {
    System.assert(false);
}
amount.scale();', 'amount needs to be a Decimal with the value 19.99.', 'amount precisa ser um Decimal com o valor 19.99.', 'Decimal amount = 19.99;'),
('decimal-discount-check', 'decimal-discount', 0, 'if (discount != 0.5) {
    System.assert(false);
}
discount.scale();', 'discount needs to be a Decimal with the value 0.5.', 'discount precisa ser um Decimal com o valor 0.5.', 'Decimal discount = 0.5;'),
('decimal-tax-rate-check', 'decimal-tax-rate', 0, 'if (taxRate != 0.08) {
    System.assert(false);
}
taxRate.scale();', 'taxRate needs to be a Decimal with the value 0.08.', 'taxRate precisa ser um Decimal com o valor 0.08.', 'Decimal taxRate = 0.08;'),
('decimal-adjustment-check', 'decimal-adjustment', 0, 'if (adjustment != -3.25) {
    System.assert(false);
}
adjustment.scale();', 'adjustment needs to be a Decimal with the value -3.25.', 'adjustment precisa ser um Decimal com o valor -3.25.', 'Decimal adjustment = -3.25;'),
('decimal-zero-check', 'decimal-zero', 0, 'if (zero != 0.0) {
    System.assert(false);
}
zero.scale();', 'zero needs to be a Decimal with the value 0.0.', 'zero precisa ser um Decimal com o valor 0.0.', 'Decimal zero = 0.0;'),
('decimal-missing-check', 'decimal-missing', 0, 'if (missing != null) {
    System.assert(false);
}', 'missing needs to be a Decimal with no value stored.', 'missing precisa ser um Decimal sem valor guardado.', 'Decimal missing;'),
('decimal-price-check', 'decimal-price', 0, 'if (price != 12.5) {
    System.assert(false);
}
price.scale();', 'price needs to be a Decimal with the value 12.5.', 'price precisa ser um Decimal com o valor 12.5.', 'Decimal price;
price = 12.5;'),
('decimal-fee-check', 'decimal-fee', 0, 'if (fee != 8.75) {
    System.assert(false);
}
fee.scale();', 'fee needs to be a Decimal with the value 8.75.', 'fee precisa ser um Decimal com o valor 8.75.', 'Decimal fee = 10.5;
fee = 8.75;'),
('decimal-balance-check', 'decimal-balance', 0, 'if (balance != 0.0) {
    System.assert(false);
}
balance.scale();', 'balance needs to be a Decimal with the value 0.0.', 'balance precisa ser um Decimal com o valor 0.0.', 'Decimal balance = -15.5;
balance = 0.0;'),
('decimal-unit-shipping-unit', 'decimal-unit-shipping', 0, 'if (unitPrice != 10.0) {
    System.assert(false);
}
unitPrice.scale();', 'unitPrice needs to be a Decimal with the value 10.0.', 'unitPrice precisa ser um Decimal com o valor 10.0.', 'Decimal unitPrice = 10.0;
Decimal shipping = 4.5;'),
('decimal-unit-shipping-shipping', 'decimal-unit-shipping', 1, 'if (shipping != 4.5) {
    System.assert(false);
}
shipping.scale();', 'shipping needs to be a Decimal with the value 4.5.', 'shipping precisa ser um Decimal com o valor 4.5.', 'Decimal unitPrice = 10.0;
Decimal shipping = 4.5;'),
('date-close-date-check', 'date-close-date', 0, 'if (closeDate != Date.newInstance(2026, 3, 15)) {
    System.assert(false);
}', 'closeDate needs to be a Date for 15 March 2026.', 'closeDate precisa ser uma Date de 15 de março de 2026.', 'Date closeDate = Date.newInstance(2026, 3, 15);'),
('date-start-check', 'date-start', 0, 'if (startDate != Date.newInstance(2026, 1, 1)) {
    System.assert(false);
}', 'startDate needs to be a Date for 1 January 2026.', 'startDate precisa ser uma Date de 1 de janeiro de 2026.', 'Date startDate = Date.newInstance(2026, 1, 1);'),
('date-holiday-check', 'date-holiday', 0, 'if (holiday != Date.newInstance(2026, 7, 4)) {
    System.assert(false);
}', 'holiday needs to be a Date for 4 July 2026.', 'holiday precisa ser uma Date de 4 de julho de 2026.', 'Date holiday = Date.newInstance(2026, 7, 4);'),
('date-end-check', 'date-end', 0, 'if (endDate != Date.newInstance(2026, 12, 31)) {
    System.assert(false);
}', 'endDate needs to be a Date for 31 December 2026.', 'endDate precisa ser uma Date de 31 de dezembro de 2026.', 'Date endDate = Date.newInstance(2026, 12, 31);'),
('date-fiscal-start-check', 'date-fiscal-start', 0, 'if (fiscalStart != Date.newInstance(2026, 2, 28)) {
    System.assert(false);
}', 'fiscalStart needs to be a Date for 28 February 2026.', 'fiscalStart precisa ser uma Date de 28 de fevereiro de 2026.', 'Date fiscalStart = Date.newInstance(2026, 2, 28);'),
('date-due-check', 'date-due', 0, 'if (dueDate != null) {
    System.assert(false);
}', 'dueDate needs to be a Date with no value stored.', 'dueDate precisa ser uma Date sem valor guardado.', 'Date dueDate;'),
('date-today-check', 'date-today', 0, 'if (today != Date.today()) {
    System.assert(false);
}', 'today needs to be a Date for the day this code runs.', 'today precisa ser uma Date do dia em que este código roda.', 'Date today = Date.today();'),
('date-launch-check', 'date-launch', 0, 'if (launchDate != Date.newInstance(2026, 6, 1)) {
    System.assert(false);
}', 'launchDate needs to be a Date for 1 June 2026.', 'launchDate precisa ser uma Date de 1 de junho de 2026.', 'Date launchDate;
launchDate = Date.newInstance(2026, 6, 1);'),
('date-review-check', 'date-review', 0, 'if (reviewDate != Date.newInstance(2026, 3, 16)) {
    System.assert(false);
}', 'reviewDate needs to be a Date for 16 March 2026.', 'reviewDate precisa ser uma Date de 16 de março de 2026.', 'Date reviewDate = Date.newInstance(2026, 3, 15);
reviewDate = Date.newInstance(2026, 3, 16);'),
('date-window-kickoff', 'date-window', 0, 'if (kickoff != Date.newInstance(2026, 4, 1)) {
    System.assert(false);
}', 'kickoff needs to be a Date for 1 April 2026.', 'kickoff precisa ser uma Date de 1 de abril de 2026.', 'Date kickoff = Date.newInstance(2026, 4, 1);
Date deadline = Date.newInstance(2026, 4, 30);'),
('date-window-deadline', 'date-window', 1, 'if (deadline != Date.newInstance(2026, 4, 30)) {
    System.assert(false);
}', 'deadline needs to be a Date for 30 April 2026.', 'deadline precisa ser uma Date de 30 de abril de 2026.', 'Date kickoff = Date.newInstance(2026, 4, 1);
Date deadline = Date.newInstance(2026, 4, 30);'),
('concatenation-hello-is-hello', 'concatenation-greeting', 0, 'if (hello != ''Hello'') {
    System.assert(false);
}', 'hello needs to be a String with the value Hello.', 'hello precisa ser uma String com o valor Hello.', 'String hello = ''Hello'';
String name = ''Ana'';
String greeting = hello + '' '' + name;'),
('concatenation-name-is-ana', 'concatenation-greeting', 1, 'if (name != ''Ana'') {
    System.assert(false);
}', 'name needs to be a String with the value Ana.', 'name precisa ser uma String com o valor Ana.', 'String hello = ''Hello'';
String name = ''Ana'';
String greeting = hello + '' '' + name;'),
('concatenation-greeting-is-hello-ana', 'concatenation-greeting', 2, 'if (greeting != ''Hello Ana'') {
    System.assert(false);
}', 'greeting needs to be a String with the value Hello Ana.', 'greeting precisa ser uma String com o valor Hello Ana.', 'String hello = ''Hello'';
String name = ''Ana'';
String greeting = hello + '' '' + name;'),
('concatenation-welcome-check', 'concatenation-welcome', 0, 'if (welcome != ''Hello Ana'') {
    System.assert(false);
}', 'welcome needs to be a String with the value Hello Ana.', 'welcome precisa ser uma String com o valor Hello Ana.', 'String welcome = ''Hello'' + '' '' + ''Ana'';'),
('concatenation-stuck-check', 'concatenation-stuck', 0, 'if (stuck != ''HelloAna'') {
    System.assert(false);
}', 'stuck needs to be a String with the value HelloAna.', 'stuck precisa ser uma String com o valor HelloAna.', 'String stuck = ''Hello'' + ''Ana'';'),
('concatenation-account-line-name', 'concatenation-account-line', 0, 'if (accountName != ''Acme'') {
    System.assert(false);
}', 'accountName needs to be a String with the value Acme.', 'accountName precisa ser uma String com o valor Acme.', 'String accountName = ''Acme'';
String line = ''Account: '' + accountName;'),
('concatenation-account-line-line', 'concatenation-account-line', 1, 'if (line != ''Account: Acme'') {
    System.assert(false);
}', 'line needs to be a String with the value Account: Acme.', 'line precisa ser uma String com o valor Account: Acme.', 'String accountName = ''Acme'';
String line = ''Account: '' + accountName;'),
('concatenation-guests-count', 'concatenation-guests', 0, 'if (guestCount != 6) {
    System.assert(false);
}', 'guestCount needs to be an Integer with the value 6.', 'guestCount precisa ser um Integer com o valor 6.', 'Integer guestCount = 6;
String label = ''Guests: '' + guestCount;'),
('concatenation-guests-label', 'concatenation-guests', 1, 'if (label != ''Guests: 6'') {
    System.assert(false);
}', 'label needs to be a String with the value Guests: 6.', 'label precisa ser uma String com o valor Guests: 6.', 'Integer guestCount = 6;
String label = ''Guests: '' + guestCount;'),
('concatenation-active-flag', 'concatenation-active', 0, 'if (isActive != true) {
    System.assert(false);
}', 'isActive needs to be a Boolean with the value true.', 'isActive precisa ser um Boolean com o valor true.', 'Boolean isActive = true;
String statusLine = ''Active: '' + isActive;'),
('concatenation-active-line', 'concatenation-active', 1, 'if (statusLine != ''Active: true'') {
    System.assert(false);
}', 'statusLine needs to be a String with the value Active: true.', 'statusLine precisa ser uma String com o valor Active: true.', 'Boolean isActive = true;
String statusLine = ''Active: '' + isActive;'),
('concatenation-discount-flag', 'concatenation-discount', 0, 'if (hasDiscount != false) {
    System.assert(false);
}', 'hasDiscount needs to be a Boolean with the value false.', 'hasDiscount precisa ser um Boolean com o valor false.', 'Boolean hasDiscount = false;
String discountLine = ''Discount: '' + hasDiscount;'),
('concatenation-discount-line', 'concatenation-discount', 1, 'if (discountLine != ''Discount: false'') {
    System.assert(false);
}', 'discountLine needs to be a String with the value Discount: false.', 'discountLine precisa ser uma String com o valor Discount: false.', 'Boolean hasDiscount = false;
String discountLine = ''Discount: '' + hasDiscount;'),
('concatenation-total-amount', 'concatenation-total', 0, 'if (amount != 19.99) {
    System.assert(false);
}
amount.scale();', 'amount needs to be a Decimal with the value 19.99.', 'amount precisa ser um Decimal com o valor 19.99.', 'Decimal amount = 19.99;
String totalLine = ''Total: '' + amount;'),
('concatenation-total-line', 'concatenation-total', 1, 'if (totalLine != ''Total: 19.99'') {
    System.assert(false);
}', 'totalLine needs to be a String with the value Total: 19.99.', 'totalLine precisa ser uma String com o valor Total: 19.99.', 'Decimal amount = 19.99;
String totalLine = ''Total: '' + amount;'),
('concatenation-close-date', 'concatenation-close', 0, 'if (closeDate != Date.newInstance(2026, 3, 15)) {
    System.assert(false);
}', 'closeDate needs to be a Date for 15 March 2026.', 'closeDate precisa ser uma Date de 15 de março de 2026.', 'Date closeDate = Date.newInstance(2026, 3, 15);
String closeLine = ''Closes: '' + closeDate;'),
('concatenation-close-line', 'concatenation-close', 1, 'if (closeLine == null || !closeLine.startsWith(''Closes: 2026-03-15'')) {
    System.assert(false);
}', 'closeLine needs to be a String that starts with Closes: 2026-03-15.', 'closeLine precisa ser uma String que comece com Closes: 2026-03-15.', 'Date closeDate = Date.newInstance(2026, 3, 15);
String closeLine = ''Closes: '' + closeDate;'),
('concatenation-full-name-first', 'concatenation-full-name', 0, 'if (firstName != ''Ana'') {
    System.assert(false);
}', 'firstName needs to be a String with the value Ana.', 'firstName precisa ser uma String com o valor Ana.', 'String firstName = ''Ana'';
String lastName = ''Silva'';
String fullName = firstName + '' '' + lastName;'),
('concatenation-full-name-last', 'concatenation-full-name', 1, 'if (lastName != ''Silva'') {
    System.assert(false);
}', 'lastName needs to be a String with the value Silva.', 'lastName precisa ser uma String com o valor Silva.', 'String firstName = ''Ana'';
String lastName = ''Silva'';
String fullName = firstName + '' '' + lastName;'),
('concatenation-full-name-full', 'concatenation-full-name', 2, 'if (fullName != ''Ana Silva'') {
    System.assert(false);
}', 'fullName needs to be a String with the value Ana Silva.', 'fullName precisa ser uma String com o valor Ana Silva.', 'String firstName = ''Ana'';
String lastName = ''Silva'';
String fullName = firstName + '' '' + lastName;'),
('mixed-seat-count-is-3', 'mixed-seat-label', 0, 'if (seatCount != 3) {
    System.assert(false);
}', 'seatCount needs to be an Integer with the value 3.', 'seatCount precisa ser um Integer com o valor 3.', 'Integer seatCount = 3;
String label = ''Seats: '' + seatCount;'),
('mixed-label-is-seats-3', 'mixed-seat-label', 1, 'if (label != ''Seats: 3'') {
    System.assert(false);
}', 'label needs to be a String with the value Seats: 3.', 'label precisa ser uma String com o valor Seats: 3.', 'Integer seatCount = 3;
String label = ''Seats: '' + seatCount;'),
('mixed-ticket-count-check', 'mixed-ticket-count', 0, 'if (ticketCount != 8) {
    System.assert(false);
}', 'ticketCount needs to be an Integer with the value 8.', 'ticketCount precisa ser um Integer com o valor 8.', 'Integer ticketCount = 8;'),
('mixed-subject-check', 'mixed-subject', 0, 'if (subject != ''Follow up'') {
    System.assert(false);
}', 'subject needs to be a String with the value Follow up.', 'subject precisa ser uma String com o valor Follow up.', 'String subject = ''Follow up'';'),
('mixed-is-paid-check', 'mixed-is-paid', 0, 'if (isPaid != true) {
    System.assert(false);
}', 'isPaid needs to be a Boolean with the value true.', 'isPaid precisa ser um Boolean com o valor true.', 'Boolean isPaid = true;'),
('mixed-price-check', 'mixed-price', 0, 'if (price != 24.5) {
    System.assert(false);
}
price.scale();', 'price needs to be a Decimal with the value 24.5.', 'price precisa ser um Decimal com o valor 24.5.', 'Decimal price = 24.5;'),
('mixed-meeting-check', 'mixed-meeting', 0, 'if (meetingDate != Date.newInstance(2026, 5, 2)) {
    System.assert(false);
}', 'meetingDate needs to be a Date for 2 May 2026.', 'meetingDate precisa ser uma Date de 2 de maio de 2026.', 'Date meetingDate = Date.newInstance(2026, 5, 2);'),
('mixed-place-city', 'mixed-place', 0, 'if (city != ''Austin'') {
    System.assert(false);
}', 'city needs to be a String with the value Austin.', 'city precisa ser uma String com o valor Austin.', 'String city = ''Austin'';
String region = ''TX'';
String place = city + '' '' + region;'),
('mixed-place-region', 'mixed-place', 1, 'if (region != ''TX'') {
    System.assert(false);
}', 'region needs to be a String with the value TX.', 'region precisa ser uma String com o valor TX.', 'String city = ''Austin'';
String region = ''TX'';
String place = city + '' '' + region;'),
('mixed-place-place', 'mixed-place', 2, 'if (place != ''Austin TX'') {
    System.assert(false);
}', 'place needs to be a String with the value Austin TX.', 'place precisa ser uma String com o valor Austin TX.', 'String city = ''Austin'';
String region = ''TX'';
String place = city + '' '' + region;'),
('mixed-queue-check', 'mixed-queue', 0, 'if (queueSize != 0) {
    System.assert(false);
}', 'queueSize needs to be an Integer with the value 0.', 'queueSize precisa ser um Integer com o valor 0.', 'Integer queueSize = 0;'),
('mixed-code-text-check', 'mixed-code-text', 0, 'if (codeText != ''42'') {
    System.assert(false);
}', 'codeText needs to be a String with the value 42.', 'codeText precisa ser uma String com o valor 42.', 'String codeText = ''42'';'),
('mixed-is-closed-check', 'mixed-is-closed', 0, 'if (isClosed != false) {
    System.assert(false);
}', 'isClosed needs to be a Boolean with the value false.', 'isClosed precisa ser um Boolean com o valor false.', 'Boolean isClosed = false;'),
('mixed-portion-check', 'mixed-portion', 0, 'if (portion != 0.25) {
    System.assert(false);
}
portion.scale();', 'portion needs to be a Decimal with the value 0.25.', 'portion precisa ser um Decimal com o valor 0.25.', 'Decimal portion = 0.25;'),
('mixed-holiday-check', 'mixed-holiday', 0, 'if (holidayDate != Date.newInstance(2026, 9, 9)) {
    System.assert(false);
}', 'holidayDate needs to be a Date for 9 September 2026.', 'holidayDate precisa ser uma Date de 9 de setembro de 2026.', 'Date holidayDate = Date.newInstance(2026, 9, 9);'),
('mixed-badge-prefix', 'mixed-badge', 0, 'if (prefix != ''SF'') {
    System.assert(false);
}', 'prefix needs to be a String with the value SF.', 'prefix precisa ser uma String com o valor SF.', 'String prefix = ''SF'';
String code = ''100'';
String badge = prefix + code;'),
('mixed-badge-code', 'mixed-badge', 1, 'if (code != ''100'') {
    System.assert(false);
}', 'code needs to be a String with the value 100.', 'code precisa ser uma String com o valor 100.', 'String prefix = ''SF'';
String code = ''100'';
String badge = prefix + code;'),
('mixed-badge-badge', 'mixed-badge', 2, 'if (badge != ''SF100'') {
    System.assert(false);
}', 'badge needs to be a String with the value SF100.', 'badge precisa ser uma String com o valor SF100.', 'String prefix = ''SF'';
String code = ''100'';
String badge = prefix + code;'),
('mixed-floor-check', 'mixed-floor', 0, 'if (floorNumber != -3) {
    System.assert(false);
}', 'floorNumber needs to be an Integer with the value -3.', 'floorNumber precisa ser um Integer com o valor -3.', 'Integer floorNumber = -3;'),
('mixed-yes-code-answer', 'mixed-yes-code', 0, 'if (answer != ''Yes'') {
    System.assert(false);
}', 'answer needs to be a String with the value Yes.', 'answer precisa ser uma String com o valor Yes.', 'String answer = ''Yes'';
String code = ''yes'';'),
('mixed-yes-code-code', 'mixed-yes-code', 1, 'if (code != ''yes'') {
    System.assert(false);
}', 'code needs to be a String with the value yes.', 'code precisa ser uma String com o valor yes.', 'String answer = ''Yes'';
String code = ''yes'';'),
('mixed-can-view-check', 'mixed-can-view', 0, 'if (canView != true) {
    System.assert(false);
}', 'canView needs to be a Boolean with the value true.', 'canView precisa ser um Boolean com o valor true.', 'Boolean canView = true;'),
('mixed-offset-check', 'mixed-offset', 0, 'if (offset != -1.5) {
    System.assert(false);
}
offset.scale();', 'offset needs to be a Decimal with the value -1.5.', 'offset precisa ser um Decimal com o valor -1.5.', 'Decimal offset = -1.5;'),
('mixed-run-date-check', 'mixed-run-date', 0, 'if (runDate != Date.today()) {
    System.assert(false);
}', 'runDate needs to be a Date for the day this code runs.', 'runDate precisa ser uma Date do dia em que este código roda.', 'Date runDate = Date.today();'),
('mixed-rooms-count', 'mixed-rooms', 0, 'if (roomCount != 12) {
    System.assert(false);
}', 'roomCount needs to be an Integer with the value 12.', 'roomCount precisa ser um Integer com o valor 12.', 'Integer roomCount = 12;
String line = ''Rooms: '' + roomCount;'),
('mixed-rooms-line', 'mixed-rooms', 1, 'if (line != ''Rooms: 12'') {
    System.assert(false);
}', 'line needs to be a String with the value Rooms: 12.', 'line precisa ser uma String com o valor Rooms: 12.', 'Integer roomCount = 12;
String line = ''Rooms: '' + roomCount;'),
('mixed-attendees-check', 'mixed-attendees', 0, 'if (attendeeCount != 2400) {
    System.assert(false);
}', 'attendeeCount needs to be an Integer with the value 2400.', 'attendeeCount precisa ser um Integer com o valor 2400.', 'Integer attendeeCount = 2400;'),
('mixed-tag-check', 'mixed-tag', 0, 'if (tag != '''') {
    System.assert(false);
}', 'tag needs to be a String with no characters.', 'tag precisa ser uma String sem nenhum caractere.', 'String tag = '''';'),
('mixed-is-synced-check', 'mixed-is-synced', 0, 'if (isSynced != null) {
    System.assert(false);
}', 'isSynced needs to be a Boolean with no value stored.', 'isSynced precisa ser um Boolean sem valor guardado.', 'Boolean isSynced;'),
('mixed-balance-due-check', 'mixed-balance-due', 0, 'if (balanceDue != 0.0) {
    System.assert(false);
}
balanceDue.scale();', 'balanceDue needs to be a Decimal with the value 0.0.', 'balanceDue precisa ser um Decimal com o valor 0.0.', 'Decimal balanceDue = 0.0;'),
('mixed-hold-check', 'mixed-hold', 0, 'if (holdDate != null) {
    System.assert(false);
}', 'holdDate needs to be a Date with no value stored.', 'holdDate precisa ser uma Date sem valor guardado.', 'Date holdDate;'),
('mixed-paid-line-flag', 'mixed-paid-line', 0, 'if (paidFlag != false) {
    System.assert(false);
}', 'paidFlag needs to be a Boolean with the value false.', 'paidFlag precisa ser um Boolean com o valor false.', 'Boolean paidFlag = false;
String paidLine = ''Paid: '' + paidFlag;'),
('mixed-paid-line-line', 'mixed-paid-line', 1, 'if (paidLine != ''Paid: false'') {
    System.assert(false);
}', 'paidLine needs to be a String with the value Paid: false.', 'paidLine precisa ser uma String com o valor Paid: false.', 'Boolean paidFlag = false;
String paidLine = ''Paid: '' + paidFlag;'),
('mixed-spare-check', 'mixed-spare', 0, 'if (spare != null) {
    System.assert(false);
}', 'spare needs to be an Integer with no value stored.', 'spare precisa ser um Integer sem valor guardado.', 'Integer spare;'),
('mixed-reminder-check', 'mixed-reminder', 0, 'if (reminder != null) {
    System.assert(false);
}', 'reminder needs to be a String with no value stored.', 'reminder precisa ser uma String sem valor guardado.', 'String reminder;'),
('mixed-is-approved-check', 'mixed-is-approved', 0, 'if (isApproved != true) {
    System.assert(false);
}', 'isApproved needs to be a Boolean with the value true.', 'isApproved precisa ser um Boolean com o valor true.', 'Boolean isApproved;
isApproved = true;'),
('mixed-credit-check', 'mixed-credit', 0, 'if (credit != null) {
    System.assert(false);
}', 'credit needs to be a Decimal with no value stored.', 'credit precisa ser um Decimal sem valor guardado.', 'Decimal credit;'),
('mixed-ship-check', 'mixed-ship', 0, 'if (shipDate != Date.newInstance(2026, 8, 20)) {
    System.assert(false);
}', 'shipDate needs to be a Date for 20 August 2026.', 'shipDate precisa ser uma Date de 20 de agosto de 2026.', 'Date shipDate;
shipDate = Date.newInstance(2026, 8, 20);'),
('mixed-price-line-price', 'mixed-price-line', 0, 'if (unitPrice != 8.5) {
    System.assert(false);
}
unitPrice.scale();', 'unitPrice needs to be a Decimal with the value 8.5.', 'unitPrice precisa ser um Decimal com o valor 8.5.', 'Decimal unitPrice = 8.5;
String priceLine = ''Price: '' + unitPrice;'),
('mixed-price-line-line', 'mixed-price-line', 1, 'if (priceLine != ''Price: 8.5'') {
    System.assert(false);
}', 'priceLine needs to be a String with the value Price: 8.5.', 'priceLine precisa ser uma String com o valor Price: 8.5.', 'Decimal unitPrice = 8.5;
String priceLine = ''Price: '' + unitPrice;'),
('mixed-attempts-check', 'mixed-attempts', 0, 'if (attempts != 5) {
    System.assert(false);
}', 'attempts needs to be an Integer with the value 5.', 'attempts precisa ser um Integer com o valor 5.', 'Integer attempts = 1;
attempts = 5;'),
('mixed-city-check', 'mixed-city', 0, 'if (city != ''Denver'') {
    System.assert(false);
}', 'city needs to be a String with the value Denver.', 'city precisa ser uma String com o valor Denver.', 'String city;
city = ''Denver'';'),
('mixed-is-draft-check', 'mixed-is-draft', 0, 'if (isDraft != false) {
    System.assert(false);
}', 'isDraft needs to be a Boolean with the value false.', 'isDraft precisa ser um Boolean com o valor false.', 'Boolean isDraft = true;
isDraft = false;'),
('mixed-cost-check', 'mixed-cost', 0, 'if (cost != 7.25) {
    System.assert(false);
}
cost.scale();', 'cost needs to be a Decimal with the value 7.25.', 'cost precisa ser um Decimal com o valor 7.25.', 'Decimal cost;
cost = 7.25;'),
('mixed-event-check', 'mixed-event', 0, 'if (eventDate != Date.newInstance(2026, 5, 2)) {
    System.assert(false);
}', 'eventDate needs to be a Date for 2 May 2026.', 'eventDate precisa ser uma Date de 2 de maio de 2026.', 'Date eventDate = Date.newInstance(2026, 5, 1);
eventDate = Date.newInstance(2026, 5, 2);'),
('mixed-starts-date', 'mixed-starts', 0, 'if (startDate != Date.newInstance(2026, 6, 1)) {
    System.assert(false);
}', 'startDate needs to be a Date for 1 June 2026.', 'startDate precisa ser uma Date de 1 de junho de 2026.', 'Date startDate = Date.newInstance(2026, 6, 1);
String startLine = ''Starts: '' + startDate;'),
('mixed-starts-line', 'mixed-starts', 1, 'if (startLine == null || !startLine.startsWith(''Starts: 2026-06-01'')) {
    System.assert(false);
}', 'startLine needs to be a String that starts with Starts: 2026-06-01.', 'startLine precisa ser uma String que comece com Starts: 2026-06-01.', 'Date startDate = Date.newInstance(2026, 6, 1);
String startLine = ''Starts: '' + startDate;'),
('mixed-room-check', 'mixed-room', 0, 'if (roomNumber != 14) {
    System.assert(false);
}', 'roomNumber needs to be an Integer with the value 14.', 'roomNumber precisa ser um Integer com o valor 14.', 'Integer roomNumber;
roomNumber = 14;'),
('mixed-owner-check', 'mixed-owner', 0, 'if (ownerName != ''O\''Neil'') {
    System.assert(false);
}', 'ownerName needs to be a String with the value O''Neil.', 'ownerName precisa ser uma String com o valor O''Neil.', 'String ownerName = ''O\''Neil'';'),
('mixed-is-member-check', 'mixed-is-member', 0, 'if (isMember != true) {
    System.assert(false);
}', 'isMember needs to be a Boolean with the value true.', 'isMember precisa ser um Boolean com o valor true.', 'Boolean isMember = false;
isMember = true;'),
('mixed-list-price-check', 'mixed-list-price', 0, 'if (listPrice != 7.5) {
    System.assert(false);
}
listPrice.scale();', 'listPrice needs to be a Decimal with the value 7.5.', 'listPrice precisa ser um Decimal com o valor 7.5.', 'Decimal listPrice = 9.99;
listPrice = 7.5;'),
('mixed-year-end-check', 'mixed-year-end', 0, 'if (yearEnd != Date.newInstance(2027, 12, 31)) {
    System.assert(false);
}', 'yearEnd needs to be a Date for 31 December 2027.', 'yearEnd precisa ser uma Date de 31 de dezembro de 2027.', 'Date yearEnd = Date.newInstance(2027, 12, 31);'),
('mixed-leo-first', 'mixed-leo', 0, 'if (firstName != ''Leo'') {
    System.assert(false);
}', 'firstName needs to be a String with the value Leo.', 'firstName precisa ser uma String com o valor Leo.', 'String firstName = ''Leo'';
String lastName = ''Costa'';
String fullName = firstName + '' '' + lastName;'),
('mixed-leo-last', 'mixed-leo', 1, 'if (lastName != ''Costa'') {
    System.assert(false);
}', 'lastName needs to be a String with the value Costa.', 'lastName precisa ser uma String com o valor Costa.', 'String firstName = ''Leo'';
String lastName = ''Costa'';
String fullName = firstName + '' '' + lastName;'),
('mixed-leo-full', 'mixed-leo', 2, 'if (fullName != ''Leo Costa'') {
    System.assert(false);
}', 'fullName needs to be a String with the value Leo Costa.', 'fullName precisa ser uma String com o valor Leo Costa.', 'String firstName = ''Leo'';
String lastName = ''Costa'';
String fullName = firstName + '' '' + lastName;'),
('mixed-party-adults', 'mixed-party', 0, 'if (adultCount != 2) {
    System.assert(false);
}', 'adultCount needs to be an Integer with the value 2.', 'adultCount precisa ser um Integer com o valor 2.', 'Integer adultCount = 2;
Integer childCount = 1;'),
('mixed-party-children', 'mixed-party', 1, 'if (childCount != 1) {
    System.assert(false);
}', 'childCount needs to be an Integer with the value 1.', 'childCount precisa ser um Integer com o valor 1.', 'Integer adultCount = 2;
Integer childCount = 1;'),
('mixed-stage-check', 'mixed-stage', 0, 'if (stage != ''Working'') {
    System.assert(false);
}', 'stage needs to be a String with the value Working.', 'stage precisa ser uma String com o valor Working.', 'String stage = ''New'';
stage = ''Working'';'),
('mixed-address-street', 'mixed-address', 0, 'if (hasStreet != true) {
    System.assert(false);
}', 'hasStreet needs to be a Boolean with the value true.', 'hasStreet precisa ser um Boolean com o valor true.', 'Boolean hasStreet = true;
Boolean hasZip = false;'),
('mixed-address-zip', 'mixed-address', 1, 'if (hasZip != false) {
    System.assert(false);
}', 'hasZip needs to be a Boolean with the value false.', 'hasZip precisa ser um Boolean com o valor false.', 'Boolean hasStreet = true;
Boolean hasZip = false;'),
('mixed-tax-tip-tax', 'mixed-tax-tip', 0, 'if (tax != 1.5) {
    System.assert(false);
}
tax.scale();', 'tax needs to be a Decimal with the value 1.5.', 'tax precisa ser um Decimal com o valor 1.5.', 'Decimal tax = 1.5;
Decimal tip = 2.0;'),
('mixed-tax-tip-tip', 'mixed-tax-tip', 1, 'if (tip != 2.0) {
    System.assert(false);
}
tip.scale();', 'tip needs to be a Decimal with the value 2.0.', 'tip precisa ser um Decimal com o valor 2.0.', 'Decimal tax = 1.5;
Decimal tip = 2.0;'),
('mixed-window-open', 'mixed-window', 0, 'if (openDate != Date.newInstance(2026, 3, 1)) {
    System.assert(false);
}', 'openDate needs to be a Date for 1 March 2026.', 'openDate precisa ser uma Date de 1 de março de 2026.', 'Date openDate = Date.newInstance(2026, 3, 1);
Date closeOut = Date.newInstance(2026, 3, 31);'),
('mixed-window-close', 'mixed-window', 1, 'if (closeOut != Date.newInstance(2026, 3, 31)) {
    System.assert(false);
}', 'closeOut needs to be a Date for 31 March 2026.', 'closeOut precisa ser uma Date de 31 de março de 2026.', 'Date openDate = Date.newInstance(2026, 3, 1);
Date closeOut = Date.newInstance(2026, 3, 31);'),
('mixed-rush-quantity', 'mixed-rush', 0, 'if (quantity != 10) {
    System.assert(false);
}', 'quantity needs to be an Integer with the value 10.', 'quantity precisa ser um Integer com o valor 10.', 'Integer quantity = 10;
Boolean isTaxable = true;
String note = ''Rush'';'),
('mixed-rush-taxable', 'mixed-rush', 1, 'if (isTaxable != true) {
    System.assert(false);
}', 'isTaxable needs to be a Boolean with the value true.', 'isTaxable precisa ser um Boolean com o valor true.', 'Integer quantity = 10;
Boolean isTaxable = true;
String note = ''Rush'';'),
('mixed-rush-note', 'mixed-rush', 2, 'if (note != ''Rush'') {
    System.assert(false);
}', 'note needs to be a String with the value Rush.', 'note precisa ser uma String com o valor Rush.', 'Integer quantity = 10;
Boolean isTaxable = true;
String note = ''Rush'';'),
('mixed-summary-count', 'mixed-summary', 0, 'if (guestCount != 4) {
    System.assert(false);
}', 'guestCount needs to be an Integer with the value 4.', 'guestCount precisa ser um Integer com o valor 4.', 'Integer guestCount = 4;
Decimal fee = 12.5;
String summary = ''Guests: '' + guestCount + '' Fee: '' + fee;'),
('mixed-summary-fee', 'mixed-summary', 1, 'if (fee != 12.5) {
    System.assert(false);
}
fee.scale();', 'fee needs to be a Decimal with the value 12.5.', 'fee precisa ser um Decimal com o valor 12.5.', 'Integer guestCount = 4;
Decimal fee = 12.5;
String summary = ''Guests: '' + guestCount + '' Fee: '' + fee;'),
('mixed-summary-line', 'mixed-summary', 2, 'if (summary != ''Guests: 4 Fee: 12.5'') {
    System.assert(false);
}', 'summary needs to be a String with the value Guests: 4 Fee: 12.5.', 'summary precisa ser uma String com o valor Guests: 4 Fee: 12.5.', 'Integer guestCount = 4;
Decimal fee = 12.5;
String summary = ''Guests: '' + guestCount + '' Fee: '' + fee;');

insert into public.compile_fail_tests (id, sort_order, preview_code, match_text, message_en, message_pt_br)
values
('1b773269-5f1b-43c8-a419-42939ce11356', 0, 'Integer seatCount = 3', 'missing '';''', 'There is a semicolon (;) missing somewhere.', 'Tem um ponto e vírgula (;) faltando em algum lugar.'),
('1bcbed60-a5fb-48b3-809a-8e6a4934a682', 1, 'String name = "Carl";', 'token recognition error at: ''"''', 'Use single quotes instead of double quotes.', 'Use aspas simples em vez de aspas duplas.'),
('497385ff-d902-46d1-9432-f09b50d926ee', 2, 'Integer i;
Integer i;', 'Duplicate variable', 'Variables with the same name cannot be declared more than once.', 'Variáveis com o mesmo nome não podem ser declaradas mais de uma vez.');
